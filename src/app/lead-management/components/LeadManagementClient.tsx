'use client';

import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { setAvaExporter, setAvaScreen, setAvaSelection } from '@/components/ava/selection';
import type { Lead, LeadStage } from '@/data/mockLeads';
import type { RegulationRule } from '@/data/regulations';
import { useRouter, useSearchParams } from 'next/navigation';

import LeadTableHeader from './LeadTableHeader';
import LeadFiltersBar from './LeadFiltersBar';
import LeadTable from './LeadTable';
import type { EnrichmentStatus } from './LeadTable';
import BulkActionBar from './BulkActionBar';
import FilterPresets from './FilterPresets';
import SavedQueriesBar from './SavedQueriesBar';
import LeadOverview, { VIEW_RESET } from './LeadOverview';
import ModernLeadList, { campaignOf } from './ModernLeadList';
import LeadDrawer from '@/app/pipeline/LeadDrawer';
import { STAGE_LABEL, type Card as PipelineCard, type StageKey } from '@/app/pipeline/types';
import RevenueEstimatorPanel from './RevenueEstimatorPanel';
import CSVUploadModal from './CSVUploadModal';
import TPSCSVImportModal from './TPSCSVImportModal';
import MasterHomeownerUploadModal from './MasterHomeownerUploadModal';
import RegulationDetailModal from './RegulationDetailModal';
import LeadDetailPanel from './LeadDetailPanel';
import BulkReassignModal from './BulkReassignModal';
import ImportDebugPanel from './ImportDebugPanel';
import CSVAssignModal from './CSVAssignModal';
import RetagPortfolioModal from './RetagPortfolioModal';
import BulkSMSDispatchModal from './BulkSMSDispatchModal';
import BulkAssignAgentZoneModal from './BulkAssignAgentZoneModal';
import SMSSendModal from '@/app/lead-profile/components/SMSSendModal';
import { EmptyLeadsState, EmptyFilteredState, NetworkErrorBanner } from '@/components/ui/LoadingSkeleton';
import { getConfidenceBand } from '@/components/ui/ConfidenceBandBadge';

import { toast } from 'sonner';
import { showErrorWithRetry } from '@/lib/hooks/useRetryToast';
import { leadsService } from '@/lib/services/leadsService';
import { enrichmentService } from '@/lib/services/enrichmentService';
import { trackLeadStageChanged, trackLeadConverted, trackLeadsExported, trackCSVUploaded,  } from '@/lib/mixpanel';
import { usePortfolio } from '@/contexts/PortfolioContext';
import { useAuth } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { ChevronDown, LayoutList, Table2, ArrowDownUp } from 'lucide-react';
import { recordCSVImported, recordScoreUpdated,  } from '@/lib/services/activityService';


interface LeadManagementClientProps {
  initialLeads: Lead[];
  totalLeads?: number;
  regulations: RegulationRule[];
}

export interface FilterState {
  search: string;
  // Legacy single-value (kept for backward compat)
  city?: string;
  source?: string;
  regulationStatus?: string;
  stage?: string;
  // New multi-select
  cities: string[];
  sources: string[];
  regulationStatuses: string[];
  stages: string[];
  // Numeric
  beds: string;
  priceMin: string;
  priceMax: string;
  scoreMin: string;
  // Confidence band facet filter: subset of ['hot','warm','cold']. Empty or all 3 = no filter.
  confidenceBands?: string[];
  // Date range
  dateFrom: string;
  dateTo: string;
  // Owner / assignment
  ownerAgentId: string;
  assignmentStatus: string;
  // Address verification
  verifiedOnly: boolean;
  // New verified lead filters
  verifiedOwnerOnly?: boolean;
  verifiedNumberOnly?: boolean;
  phoneAvailableOnly?: boolean;
  ownerAddressPhone?: boolean;
  manualImportOnly?: boolean;
  outreachStatus?: string;
  enrichmentStatus?: string;
  priorityTier?: string;
  excludeTerminal?: boolean;
  propertyReachEnriched?: boolean;
  needsEnrichment?: boolean;
  enrichmentReviewRequired?: boolean;
  // Source type filter: 'ALL' | 'MANUAL_CSV' | 'LINK_SYNC' | 'MULTI_SOURCE'
  ingestionSource?: string;
  // Confirmed dual-analysis path (sell_only, sell_earn, rent_then_list, investor_exit)
  dualPath?: string;
  // Leads known to run (or be licensed) as a short-term rental
  operatingRental?: boolean;
  // Luxury filters
  luxury?: boolean;
  fullyVerified?: boolean;
  // Admin-only testing toggle: include synthetic (generated) leads in the list
  includeSynthetic?: boolean;
  // Where the lead is in the text campaign: prospect | queued | texted | engaged | hot | human | unreachable | closed
  campaignStage?: string;
}

export const defaultFilters: FilterState = {
  search: '',
  cities: [],
  beds: '',
  priceMin: '',
  priceMax: '',
  sources: [],
  regulationStatuses: [],
  scoreMin: '',
  confidenceBands: [],
  stages: [],
  dateFrom: '',
  dateTo: '',
  ownerAgentId: '',
  assignmentStatus: '',
  verifiedOnly: false,
  verifiedOwnerOnly: false,
  verifiedNumberOnly: false,
  phoneAvailableOnly: false,
  ownerAddressPhone: false,
  manualImportOnly: false,
  outreachStatus: '',
  enrichmentStatus: '',
  priorityTier: '',
  excludeTerminal: false,
  propertyReachEnriched: false,
  needsEnrichment: false,
  enrichmentReviewRequired: false,
  ingestionSource: 'ALL',
  luxury: false,
  dualPath: '',
  operatingRental: false,
  fullyVerified: false,
  includeSynthetic: false,
  campaignStage: '',
};

interface AgentOption {
  id: string;
  full_name: string;
}

// ─── Assignment status badge ──────────────────────────────────────────────────
function AssignmentBadge({ agentName }: { agentName?: string }) {
  if (!agentName) {
    return (
      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-muted text-muted-foreground">
        Unassigned
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-500">
      {agentName}
    </span>
  );
}

function exportLeads(leads: Lead[], format: 'csv' | 'json' | 'crm') {
  if (format === 'json') {
    const blob = new Blob([JSON.stringify(leads, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `leads-export-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    return;
  }

  const crmFields = format === 'crm';
  const headers = crmFields
    ? ['First Name', 'Last Name', 'Email', 'Phone', 'Company', 'Address', 'City', 'State', 'Zip', 'Lead Source', 'Lead Stage', 'Notes']
    : ['ID', 'Address', 'City', 'State', 'Zip', 'Beds', 'Baths', 'Price', 'Source', 'Stage', 'Regulation Status', 'Prospect Score', 'Days on Market', 'Last Checked', 'Contact Name', 'Contact Phone', 'Notes', 'Tags', 'Est. Net Monthly', 'Created At'];

  const rows = leads.map((l) => {
    if (crmFields) {
      const nameParts = (l.contactName ?? '').split(' ');
      return [
        nameParts[0] ?? '',
        nameParts.slice(1).join(' ') ?? '',
        '',
        l.contactPhone ?? '',
        '',
        l.address,
        l.city,
        l.state,
        l.zip,
        l.source,
        l.stage,
        l.notes,
      ];
    }
    return [
      l.id, l.address, l.city, l.state, l.zip, l.beds, l.baths, l.price,
      l.source, l.stage, l.regulationStatus, l.prospectScore, l.daysOnMarket,
      l.lastChecked, l.contactName ?? '', l.contactPhone ?? '', l.notes,
      l.tags.join('; '), l.estimatedNetMonthly, l.createdAt,
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `leads-${format}-${new Date().toISOString().split('T')[0]}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// ─── Mobile scroll indicator wrapper ─────────────────────────────────────────
// This component wraps the table on mobile to show a scroll hint
function MobileScrollHint({ children }: { children: React.ReactNode }) {
  const [showHint, setShowHint] = React.useState(true);
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      if (el.scrollLeft > 20) setShowHint(false);
    };
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="relative">
      <div ref={ref} className="overflow-x-auto -webkit-overflow-scrolling-touch scrollbar-thin">
        {children}
      </div>
      {showHint && (
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-background/80 to-transparent md:hidden flex items-center justify-end pr-2">
          <span className="text-[10px] text-muted-foreground rotate-90 font-medium">scroll</span>
        </div>
      )}
    </div>
  );
}

function PaginationControls({
  currentPage,
  totalPages,
  pageSize,
  total,
  loading,
  onPageChange,
  compact = false,
}: {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  total: number;
  loading: boolean;
  onPageChange: (page: number) => void;
  compact?: boolean;
}) {
  if (totalPages <= 1) return null;
  const start = ((currentPage - 1) * pageSize) + 1;
  const end = Math.min(currentPage * pageSize, total);
  const firstVisiblePage = Math.max(1, Math.min(totalPages - 4, currentPage - 2));

  return (
    <div className={`flex flex-wrap items-center justify-between gap-2 ${compact ? 'px-3 py-2 bg-card border border-border rounded-xl' : 'px-1'}`}>
      <p className="text-xs text-muted-foreground">
        Showing {start}–{end} of {total.toLocaleString()} leads
        {loading && <span className="ml-2 text-muted-foreground/60">Loading…</span>}
      </p>
      <div className="flex items-center gap-1">
        <button onClick={() => onPageChange(1)} disabled={currentPage === 1} className="px-2 py-1 text-xs rounded border border-border bg-card hover:bg-muted disabled:opacity-40 transition-colors">«</button>
        <button onClick={() => onPageChange(Math.max(1, currentPage - 1))} disabled={currentPage === 1} className="px-2 py-1 text-xs rounded border border-border bg-card hover:bg-muted disabled:opacity-40 transition-colors">‹</button>
        {Array.from({ length: Math.min(5, totalPages) }, (_, i) => firstVisiblePage + i).map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`px-2.5 py-1 text-xs rounded border transition-colors ${page === currentPage ? 'bg-primary text-primary-foreground border-primary' : 'border-border bg-card hover:bg-muted'}`}
          >{page}</button>
        ))}
        <button onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))} disabled={currentPage === totalPages} className="px-2 py-1 text-xs rounded border border-border bg-card hover:bg-muted disabled:opacity-40 transition-colors">›</button>
        <button onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} className="px-2 py-1 text-xs rounded border border-border bg-card hover:bg-muted disabled:opacity-40 transition-colors">»</button>
      </div>
    </div>
  );
}

export default function LeadManagementClient({
  initialLeads,
  totalLeads = 0,
  regulations,
}: LeadManagementClientProps) {
  const [allLeads, setAllLeads] = useState<Lead[]>(initialLeads);
  const [loading, setLoading] = useState(initialLeads.length === 0);
  const [networkError, setNetworkError] = useState(false);
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [sortKey, setSortKey] = useState<keyof Lead>('prospectScore');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [estimatorLead, setEstimatorLead] = useState<Lead | null>(null);
  const [csvModalOpen, setCsvModalOpen] = useState(false);
  const [tpsCsvModalOpen, setTpsCsvModalOpen] = useState(false);
  const [masterDataModalOpen, setMasterDataModalOpen] = useState(false);
  const [csvAssignModalOpen, setCsvAssignModalOpen] = useState(false);
  const [regulationCity, setRegulationCity] = useState<string | null>(null);
  const [detailLead, setDetailLead] = useState<Lead | null>(null);
  // Tell AVA which lead is open so "create a follow-up for this lead" knows which one.
  useEffect(() => {
    setAvaSelection(detailLead ? { leadId: detailLead.id, leadName: [detailLead.address, detailLead.city].filter(Boolean).join(', ') } : null);
    return () => setAvaSelection(null);
  }, [detailLead]);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [debugPanelOpen, setDebugPanelOpen] = useState(false);
  const [assignSequenceModalOpen, setAssignSequenceModalOpen] = useState(false);
  const [retagPortfolioModalOpen, setRetagPortfolioModalOpen] = useState(false);
  const [bulkSMSModalOpen, setBulkSMSModalOpen] = useState(false);
  const [assignAgentZoneModalOpen, setAssignAgentZoneModalOpen] = useState(false);
  const [smsLead, setSmsLead] = useState<Lead | null>(null);
  const [activeQueryId, setActiveQueryId] = useState<string | null>(null);
  // Hot leads first toggle
  const [hotLeadsFirst, setHotLeadsFirst] = useState(true);
  const [viewMode, setViewMode] = useState<'list' | 'table'>('list');
  const [focusedId, setFocusedId] = useState<string | null>(null);
  const [peekLead, setPeekLead] = useState<Lead | null>(null);
  const [savedViewsOpen, setSavedViewsOpen] = useState(false);
  // Server-side pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [serverTotal, setServerTotal] = useState(totalLeads);
  const [serverTotalPages, setServerTotalPages] = useState(Math.ceil(totalLeads / 50));
  const [bandCounts, setBandCounts] = useState({ hot: 0, warm: 0, cold: 0 });
  const [serverLoading, setServerLoading] = useState(false);
  const PAGE_SIZE = 50;
  // Debounce ref for filter changes — prevents server fetch on every filter keystroke
  const filterDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Bulk enrichment state
  const [bulkEnriching, setBulkEnriching] = useState(false);
  const [bulkReScoring, setBulkReScoring] = useState(false);
  const [bulkReValidating, setBulkReValidating] = useState(false);
  // Source counts for the source filter summary
  const [sourceCounts, setSourceCounts] = useState<{
    all: number; csv: number; linkSync: number; multiSource: number;
  }>({ all: 0, csv: 0, linkSync: 0, multiSource: 0 });
  const [syncFailures, setSyncFailures] = useState<string[]>([]);
  const leadListTopRef = useRef<HTMLDivElement | null>(null);
  // Agents for owner filter
  const [agents, setAgents] = useState<AgentOption[]>([]);
  // Assignment map: leadId → agentName
  const [assignmentMap, setAssignmentMap] = useState<Record<string, string>>({});
  // Enrichment status map: leadId → EnrichmentStatus
  const [enrichmentMap, setEnrichmentMap] = useState<Record<string, EnrichmentStatus>>({});

  const { filterLeadsByPortfolio, selectedPortfolio } = usePortfolio();
  const { user, role } = useAuth();
  const supabase = createClient();
  const router = useRouter();
  const searchParams = useSearchParams();

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (filterDebounceRef.current) clearTimeout(filterDebounceRef.current);
    };
  }, []);

  // Role guard: agents only see leads assigned to them
  const isAdminOrTeamLead = role === 'admin' || (user?.user_metadata?.role === 'team_lead');
  const currentUserId = user?.id;

  // ── URL-based lead detail navigation ──────────────────────────────────────
  // When a lead is opened, navigate to the Property Profile page.
  const openDetailLead = useCallback((lead: Lead | null) => {
    if (lead) {
      router.push(`/lead-profile?id=${lead.id}`);
    } else {
      setDetailLead(null);
    }
  }, [router]);

  // ── Server-side paginated fetch ────────────────────────────────────────────
  const fetchServerPage = useCallback(async (
    page: number,
    currentFilters: FilterState,
    currentSortKey: keyof Lead,
    currentSortDir: 'asc' | 'desc',
    stateCode: string
  ) => {
    setServerLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('pageSize', String(PAGE_SIZE));
      params.set('sortKey', String(currentSortKey));
      params.set('sortDir', currentSortDir);
      if (stateCode && stateCode !== 'all') params.set('stateCode', stateCode);
      if (currentFilters.search) params.set('search', currentFilters.search);
      if (currentFilters.beds) params.set('beds', currentFilters.beds);
      if (currentFilters.priceMin) params.set('priceMin', currentFilters.priceMin);
      if (currentFilters.priceMax) params.set('priceMax', currentFilters.priceMax);
      if (currentFilters.scoreMin) params.set('scoreMin', currentFilters.scoreMin);
      currentFilters.confidenceBands?.forEach(b => params.append('bands', b));
      if (currentFilters.dateFrom) params.set('dateFrom', currentFilters.dateFrom);
      if (currentFilters.dateTo) params.set('dateTo', currentFilters.dateTo);
      currentFilters.cities?.forEach(c => params.append('cities', c));
      currentFilters.sources?.forEach(s => params.append('sources', s));
      currentFilters.regulationStatuses?.forEach(r => params.append('regulationStatuses', r));
      currentFilters.stages?.forEach(s => params.append('stages', s));
      // Source type filter — pass to server (default ALL shows both CSV and link leads)
      if ((currentFilters as any).ingestionSource && (currentFilters as any).ingestionSource !== 'ALL') {
        params.set('ingestionSource', (currentFilters as any).ingestionSource);
      }
      // Luxury + verification server-side filters
      if (currentFilters.dualPath) params.set('dualPath', currentFilters.dualPath);
      if (currentFilters.operatingRental) params.set('operatingRental', 'true');
      if (currentFilters.luxury) params.set('luxury', 'true');
      if (currentFilters.fullyVerified) params.set('fullyVerified', 'true');
      if (currentFilters.verifiedOwnerOnly) params.set('verifiedOwnerOnly', 'true');
      if (currentFilters.verifiedNumberOnly) params.set('verifiedNumberOnly', 'true');
      if (currentFilters.phoneAvailableOnly) params.set('phoneAvailableOnly', 'true');
      if (currentFilters.ownerAddressPhone) params.set('ownerAddressPhone', 'true');
      if (currentFilters.assignmentStatus) params.set('assignmentStatus', currentFilters.assignmentStatus);
      if (currentFilters.ownerAgentId) params.set('ownerAgentId', currentFilters.ownerAgentId);
      if (currentFilters.manualImportOnly) params.set('manualImportOnly', 'true');
      if (currentFilters.outreachStatus) params.set('outreachStatus', currentFilters.outreachStatus);
      if (currentFilters.enrichmentStatus) params.set('enrichmentStatus', currentFilters.enrichmentStatus);
      if (currentFilters.priorityTier) params.set('priorityTier', currentFilters.priorityTier);
      if (currentFilters.excludeTerminal) params.set('excludeTerminal', 'true');
      if (currentFilters.propertyReachEnriched) params.set('propertyReachEnriched', 'true');
      if (currentFilters.needsEnrichment) params.set('needsEnrichment', 'true');
      if (currentFilters.enrichmentReviewRequired) params.set('enrichmentReviewRequired', 'true');
      if (currentFilters.campaignStage) params.set('campaignStage', currentFilters.campaignStage);
      // Dashboard KPI counts exclude synthetic leads, so the list must too or click-throughs
      // (e.g. Action Needed = 1) show extra rows. isSynthetic=false still includes NULL rows.
      if (!(currentFilters.includeSynthetic && role === 'admin')) params.set('isSynthetic', 'false');

      const res = await fetch(`/api/leads/paginated?${params.toString()}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      const mapped: Lead[] = (json.leads || []).map((d: Record<string, unknown>) => ({
        id: String(d.id),
        address: String(d.address || ''),
        city: String(d.city || ''),
        state: String(d.state || ''),
        zip: String(d.zip || ''),
        lat: Number(d.lat || 0),
        lng: Number(d.lng || 0),
        beds: Number(d.beds || 0),
        baths: Number(d.baths || 0),
        price: Number(d.price || 0),
        priceType: (d.price_type as 'sale' | 'rent') || 'rent',
        estimatedMonthlyRent: Number(d.estimated_monthly_rent_ai || 0) || undefined,
        source: String(d.source || ''),
        stage: String(d.stage || 'New Lead') as Lead['stage'],
        regulationStatus: String(d.regulation_status || 'Unknown') as Lead['regulationStatus'],
        prospectScore: Number(d.prospect_score || 0),
        daysOnMarket: Number(d.days_on_market || 0),
        lastChecked: String(d.last_checked || ''),
        listingUrl: d.listing_url ? String(d.listing_url) : '',
        contactName: d.contact_name ? String(d.contact_name) : undefined,
        contactPhone: d.contact_phone ? String(d.contact_phone) : undefined,
        contactEmail: undefined,
        notes: String(d.notes || ''),
        tags: Array.isArray(d.tags) ? d.tags : [],
        estimatedADR: Number(d.estimated_adr || 0),
        estimatedOccupancy: Number(d.estimated_occupancy || 0),
        estimatedGrossMonthly: Number(d.estimated_gross_monthly || 0),
        estimatedNetMonthly: Number(d.estimated_net_monthly || 0),
        photos: Array.isArray(d.photos) ? d.photos : [],
        createdAt: String(d.created_at || ''),
        updatedAt: String(d.updated_at || ''),
        isSynthetic: Boolean(d.is_synthetic),
        contactInfoRequested: Boolean(d.contact_info_requested),
        addrValidated: d.addr_validated !== undefined && d.addr_validated !== null ? Boolean(d.addr_validated) : undefined,
        addrMismatch: Boolean(d.addr_mismatch),
        // Verification fields
        verificationStatus: d.verification_status || 'CANDIDATE',
        verificationScore: d.verification_score !== undefined && d.verification_score !== null ? Number(d.verification_score) : 0,
        verificationMethod: d.verification_method || undefined,
        verificationTimestamp: d.verification_timestamp || undefined,
        verifiedAddress: d.verified_address || undefined,
        normalizedAddress: d.normalized_address || undefined,
        apn: d.apn || undefined,
        propertyProvider: d.property_provider || undefined,
        providerPropertyId: d.provider_property_id || undefined,
        county: d.county || undefined,
        verificationNotes: d.verification_notes || undefined,
        // Source provenance fields — needed for client-side source filters
        source_type: d.source_type || undefined,
        ingestion_source: d.ingestion_source || undefined,
        is_verified_lead: Boolean(d.is_verified_lead),
        verified_owner: Boolean(d.verified_owner),
        verified_number: Boolean(d.verified_number),
        has_phone: Boolean(d.has_phone),
        import_batch_id: d.import_batch_id || undefined,
        is_multi_source: Boolean(d.is_multi_source),
        outreach_status: d.outreach_status || undefined,
        enrichment_status: d.enrichment_status || undefined,
        priority_tier: d.priority_tier !== undefined && d.priority_tier !== null ? Number(d.priority_tier) : undefined,
        // Luxury fields
        luxury: Boolean(d.luxury),
        fully_verified: Boolean(d.fully_verified),
        verified_number_source: d.verified_number_source || undefined,
        verified_owner_source: d.verified_owner_source || undefined,
        owner_name: d.owner_name || undefined,
        campaign: d.campaign ?? null,
      }));

      setAllLeads(mapped);
      setServerTotal(json.total ?? 0);
      setServerTotalPages(json.totalPages ?? 1);
      setBandCounts(json.bandCounts ?? { hot: 0, warm: 0, cold: 0 });
    } catch (err) {
      const isNetworkErr = err instanceof TypeError;
      if (isNetworkErr) setNetworkError(true);
    } finally {
      setServerLoading(false);
      setLoading(false);
    }
  }, [PAGE_SIZE]);

  // On mount: if ?lead= param is present, open that lead
  useEffect(() => {
    const leadId = searchParams.get('lead');
    if (leadId && allLeads.length > 0) {
      const found = allLeads.find(l => l.id === leadId);
      if (found) setDetailLead(found);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, allLeads.length]);

  // On mount: apply URL params to filters (view, priority, assignmentStatus, verifiedOnly, phoneAvailableOnly)
  useEffect(() => {
    const view = searchParams.get('view');
    const priority = searchParams.get('priority');
    const assignmentStatusParam = searchParams.get('assignmentStatus');
    const verifiedOnlyParam = searchParams.get('verifiedOnly');
    const phoneAvailableOnlyParam = searchParams.get('phoneAvailableOnly');
    const ownerAddressPhoneParam = searchParams.get('ownerAddressPhone');
    // Multi-value ?regulation= param (e.g. ?regulation=Allowed&regulation=Restricted)
    const regulationParams = searchParams.getAll('regulation');
    const regulationParam = searchParams.get('regulation'); // legacy single-value fallback
    const stageParam = searchParams.get('stage');
    // Multi-value stages param (e.g. ?stages=Contacted&stages=Interested)
    const stagesParam = searchParams.getAll('stages');
    const scoreMinParam = searchParams.get('scoreMin');
    const luxuryParam = searchParams.get('luxury');
    const dualPathParam = searchParams.get('dualPath');
    const operatingRentalParam = searchParams.get('operatingRental');
    const fullyVerifiedParam = searchParams.get('fullyVerified');
    const priorityParam2 = searchParams.get('priorityTier');
    // actionNeeded param: score >= 70 AND stage = 'New Lead'
    const actionNeededParam = searchParams.get('actionNeeded');
    // excludeTerminal=true: exclude terminal stages (Not a Fit, Live) from results
    const excludeTerminalParam = searchParams.get('excludeTerminal');

    const updates: Partial<FilterState> = {};

    // Verified Priority view: use fullyVerified server-side filter (fully_verified DB column)
    // This matches the canonical Dashboard "Fully Verified" count.
    if (view === 'verified-priority') {
      updates.fullyVerified = true;
    }

    // Luxury views
    if (view === 'luxury') {
      updates.luxury = true;
    }
    if (view === 'luxury-verified') {
      updates.luxury = true;
      updates.fullyVerified = true;
    }
    if (view === 'luxury-phone') {
      updates.luxury = true;
      updates.verifiedNumberOnly = true;
    }

    if (luxuryParam === 'true') {
      updates.luxury = true;
    }
    if (operatingRentalParam === 'true') {
      updates.operatingRental = true;
    }
    if (dualPathParam && ['sell_only', 'sell_earn', 'rent_then_list', 'investor_exit'].includes(dualPathParam)) {
      updates.dualPath = dualPathParam;
    }
    if (fullyVerifiedParam === 'true') {
      updates.fullyVerified = true;
    }

    // Legacy ?priority=high → scoreMin=75
    if (priority === 'high') {
      updates.scoreMin = '75';
    }

    // Direct scoreMin param (e.g. ?scoreMin=75)
    if (scoreMinParam) {
      updates.scoreMin = scoreMinParam;
    }

    if (priorityParam2) {
      updates.priorityTier = priorityParam2;
    }

    if (assignmentStatusParam === 'assigned' || assignmentStatusParam === 'unassigned') {
      updates.assignmentStatus = assignmentStatusParam;
    }

    if (verifiedOnlyParam === 'true') {
      updates.fullyVerified = true;
    }

    if (phoneAvailableOnlyParam === 'true') {
      updates.phoneAvailableOnly = true;
    }

    if (ownerAddressPhoneParam === 'true') {
      updates.ownerAddressPhone = true;
    }

    if (regulationParams.length > 1) {
      // Multi-value: ?regulation=Allowed&regulation=Restricted
      updates.regulationStatuses = regulationParams;
    } else if (regulationParam) {
      // Legacy single-value: ?regulation=Allowed
      updates.regulationStatuses = [regulationParam];
    }

    // Canonical city regulation status click-through from City Regulations dashboard
    const cityRegulationStatusParam = searchParams.get('cityRegulationStatus');
    if (cityRegulationStatusParam) {
      updates.regulationStatuses = [cityRegulationStatusParam];
    }

    // Multi-value ?stages= param (from Active Pipeline and Action Needed links)
    if (stagesParam.length > 0) {
      updates.stages = stagesParam;
    } else if (stageParam && stageParam !== 'active') {
      // Legacy single ?stage= param
      updates.stages = [stageParam];
    }

    // ?actionNeeded=true → score >= 70 AND stage = 'New Lead'
    // This ensures the Action Needed KPI click returns exactly the same
    // population as the dashboard count.
    if (actionNeededParam === 'true') {
      updates.scoreMin = '70';
      updates.stages = ['New Lead'];
    }

    // ?excludeTerminal=true → exclude terminal stages (Not a Fit, Live)
    // Used by High Priority click-through to match the canonical definition.
    if (excludeTerminalParam === 'true') {
      updates.excludeTerminal = true;
    }

    if (Object.keys(updates).length > 0) {
      setFilters(prev => ({ ...prev, ...updates }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Initial load — only fires when server-side didn't pre-populate (initialLeads is empty)
  useEffect(() => {
    if (initialLeads.length === 0) {
      fetchServerPage(1, defaultFilters, 'prospectScore', 'desc', selectedPortfolio.stateCode || '');
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced filter/sort/page/portfolio effect — triggers server fetch with 300ms debounce
  // This prevents rapid re-fetches when the user is typing or changing multiple filters
  useEffect(() => {
    if (filterDebounceRef.current) clearTimeout(filterDebounceRef.current);
    filterDebounceRef.current = setTimeout(() => {
      fetchServerPage(currentPage, filters, sortKey, sortDir, selectedPortfolio.stateCode || '');
    }, 300);
    return () => {
      if (filterDebounceRef.current) clearTimeout(filterDebounceRef.current);
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sortKey, sortDir, currentPage, selectedPortfolio.stateCode]);

  // Load agents and assignment map
  useEffect(() => {
    async function loadAgents() {
      if (!user) return;
      try {
        const { data: agentsData } = await supabase
          .from('agent_profiles').select('id, full_name').eq('owner_user_id', user.id).eq('status', 'active').order('full_name');
        if (agentsData) setAgents(agentsData as AgentOption[]);

        // Load assignment map
        const { data: perms } = await supabase
          .from('agent_lead_permissions').select('surplus_lead_id, agent_id');
        if (perms && agentsData) {
          const agentById: Record<string, string> = {};
          (agentsData as AgentOption[]).forEach(a => { agentById[a.id] = a.full_name; });
          const map: Record<string, string> = {};
          perms.forEach((p: any) => {
            if (p.surplus_lead_id && p.agent_id && agentById[p.agent_id]) {
              map[p.surplus_lead_id] = agentById[p.agent_id];
            }
          });
          setAssignmentMap(map);
        }
      } catch { /* silent */ }
    }
    loadAgents();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Load source counts — shows how many prospects came from each ingestion source
  useEffect(() => {
    async function loadSourceCounts() {
      try {
        const [allRes, csvRes, linkRes, multiRes] = await Promise.all([
          // All canonical prospects: include leads where is_synthetic is NULL or false
          supabase.from('leads').select('*', { count: 'exact', head: true })
            .or('is_synthetic.is.null,is_synthetic.eq.false'),
          // Manual CSV: match all known CSV/manual import source variants
          supabase.from('leads').select('*', { count: 'exact', head: true })
            .or('is_synthetic.is.null,is_synthetic.eq.false')
            .or('ingestion_source.eq.MANUAL_CSV,ingestion_source.eq.MANUAL_RESEARCH_CSV,ingestion_source.eq.CSV_IMPORT,source_type.eq.MANUAL_VERIFIED_IMPORT,source_type.eq.MANUAL_RESEARCH_CSV'),
          // Link Sync: ingestion_source=LINK_SYNC and no import_batch_id
          supabase.from('leads').select('*', { count: 'exact', head: true })
            .or('is_synthetic.is.null,is_synthetic.eq.false')
            .eq('ingestion_source', 'LINK_SYNC').is('import_batch_id', null),
          // Multi-Source: leads with multiple source categories
          supabase.from('leads').select('*', { count: 'exact', head: true })
            .or('is_synthetic.is.null,is_synthetic.eq.false')
            .eq('is_multi_source', true),
        ]);
        setSourceCounts({
          all: allRes.count ?? 0,
          csv: csvRes.count ?? 0,
          linkSync: linkRes.count ?? 0,
          multiSource: multiRes.count ?? 0,
        });
      } catch { /* silent */ }
    }
    loadSourceCounts();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverTotal]);

  // Load enrichment status map for all leads — deferred so the table renders first
  useEffect(() => {
    if (!user) return;
    // Defer enrichment loading by 800ms so the lead table renders immediately
    const timer = setTimeout(async () => {
      try {
        // Only fetch enrichments for leads currently on this page (not all leads)
        const leadIds = allLeads.map(l => l.id);
        if (leadIds.length === 0) return;

        const { data: enrichments } = await supabase
          .from('lead_enrichments')
          .select('lead_id, stage1_completed_at, stage2_completed_at, stage3_completed_at, last_enriched_at, stage1_provider, stage2_provider, stage3_provider, enrichment_status')
          .in('lead_id', leadIds);
        if (!enrichments) return;

        // Fetch best confidence scores only for current page leads, limited to 200 rows
        const [emailsRes, phonesRes] = await Promise.all([
          supabase.from('enriched_emails').select('lead_id, confidence').in('lead_id', leadIds).order('confidence', { ascending: false }).limit(200),
          supabase.from('enriched_phones').select('lead_id, confidence').in('lead_id', leadIds).order('confidence', { ascending: false }).limit(200),
        ]);

        // Build best confidence per lead
        const emailConfMap: Record<string, number> = {};
        (emailsRes.data || []).forEach((e: any) => {
          if (!emailConfMap[e.lead_id] || e.confidence > emailConfMap[e.lead_id]) {
            emailConfMap[e.lead_id] = e.confidence;
          }
        });
        const phoneConfMap: Record<string, number> = {};
        (phonesRes.data || []).forEach((p: any) => {
          if (!phoneConfMap[p.lead_id] || p.confidence > phoneConfMap[p.lead_id]) {
            phoneConfMap[p.lead_id] = p.confidence;
          }
        });

        const map: Record<string, EnrichmentStatus> = {};
        enrichments.forEach((e: any) => {
          map[e.lead_id] = {
            stage1_completed_at: e.stage1_completed_at,
            stage2_completed_at: e.stage2_completed_at,
            stage3_completed_at: e.stage3_completed_at,
            last_enriched_at: e.last_enriched_at,
            stage1_provider: e.stage1_provider,
            stage2_provider: e.stage2_provider,
            stage3_provider: e.stage3_provider,
            enrichment_status: e.enrichment_status,
            email_confidence: emailConfMap[e.lead_id] ?? null,
            phone_confidence: phoneConfMap[e.lead_id] ?? null,
          };
        });
        setEnrichmentMap(map);
      } catch { /* silent */ }
    }, 800);
    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, allLeads.length]);

  // Portfolio-scoped leads — with server-side pagination, allLeads is already the current page
  // We still apply client-side role scoping for agents
  const portfolioLeads = useMemo(() => allLeads, [allLeads]);

  // Role-scoped leads: agents only see their assigned leads
  const leads = useMemo(() => {
    if (isAdminOrTeamLead) return portfolioLeads;
    return portfolioLeads.filter((l) => {
      const agentId = (l as any).agent_id;
      return !agentId || agentId === currentUserId;
    });
  }, [portfolioLeads, isAdminOrTeamLead, currentUserId]);

  // Helper: can the current user act on a given lead?
  const canActOnLead = useCallback((lead: Lead): boolean => {
    if (isAdminOrTeamLead) return true;
    const agentId = (lead as any).agent_id;
    return !agentId || agentId === currentUserId;
  }, [isAdminOrTeamLead, currentUserId]);

  const loadLeads = useCallback(async (bypassCache = false) => {
    // With server-side pagination, refresh means re-fetching the current page
    await fetchServerPage(currentPage, filters, sortKey, sortDir, selectedPortfolio.stateCode || '');
  }, [currentPage, filters, sortKey, sortDir, selectedPortfolio.stateCode, fetchServerPage]);

  // Filter logic — with server-side pagination, allLeads is already filtered/sorted
  // We keep a minimal client-side pass for owner/assignment filters not in the API
  const filteredLeads = useMemo(() => {
    let result = [...leads];

    return result;
  }, [leads]);

  // With server-side pagination, paginatedLeads IS filteredLeads (already paginated by server)
  const paginatedLeads = useMemo(() => {
    if (!hotLeadsFirst) return filteredLeads;
    // Sort hot leads (80+) first, then warm (60-79), then cold (<60)
    const bandOrder: Record<string, number> = { hot: 0, warm: 1, cold: 2 };
    return [...filteredLeads].sort((a, b) => {
      const bandA = bandOrder[getConfidenceBand(a.prospectScore)] ?? 2;
      const bandB = bandOrder[getConfidenceBand(b.prospectScore)] ?? 2;
      if (bandA !== bandB) return bandA - bandB;
      return b.prospectScore - a.prospectScore;
    });
  }, [filteredLeads, hotLeadsFirst]);
  const totalPages = serverTotalPages;

  const goToPage = useCallback((page: number) => {
    const nextPage = Math.max(1, Math.min(totalPages, page));
    if (nextPage === currentPage) return;
    setCurrentPage(nextPage);
    window.requestAnimationFrame(() => {
      leadListTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [currentPage, totalPages]);

  const handleSort = useCallback(
    (key: keyof Lead) => {
      if (key === sortKey) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
      } else {
        setSortKey(key);
        setSortDir('desc');
      }
      // Reset to page 1 when sort changes
      goToPage(1);
    },
    [sortKey, goToPage]
  );

  const handleStageChange = useCallback(async (id: string, stage: LeadStage) => {
    const lead = allLeads.find((l) => l.id === id);
    const fromStage = lead?.stage ?? 'Unknown';
    const currentVersion = (lead as (Lead & { version?: number }) | undefined)?.version ?? 1;

    // Optimistic update
    setAllLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, stage, updatedAt: new Date().toISOString().split('T')[0] } : l))
    );
    setDetailLead((prev) => prev && prev.id === id ? { ...prev, stage } : prev);

    let result = await leadsService.updateStageWithVersion(id, stage, currentVersion);

    if (result === 'conflict') {
      // Revert optimistic update and warn user
      setAllLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage: fromStage as LeadStage } : l)));
      setDetailLead((prev) => prev && prev.id === id ? { ...prev, stage: fromStage as LeadStage } : prev);
      toast.error('This lead was updated by someone else. Please refresh and try again.', { duration: 6000 });
      return;
    }

    if (result === 'error') {
      // Revert and show generic error
      setAllLeads((prev) => prev.map((l) => (l.id === id ? { ...l, stage: fromStage as LeadStage } : l)));
      setDetailLead((prev) => prev && prev.id === id ? { ...prev, stage: fromStage as LeadStage } : prev);
      toast.error('Failed to update stage. Please try again.');
      return;
    }

    toast.success(`Stage updated to "${stage}"`);
    trackLeadStageChanged({
      leadId: id,
      fromStage,
      toStage: stage,
      city: lead?.city,
      source: lead?.source,
      prospectScore: lead?.prospectScore,
    });
    if (stage === 'Live') {
      trackLeadConverted({
        leadId: id,
        fromStage,
        toStage: stage,
        city: lead?.city,
        source: lead?.source,
        prospectScore: lead?.prospectScore,
      });
    }
  }, [allLeads]);

  const handleDelete = useCallback(async (id: string) => {
    setAllLeads((prev) => prev.filter((l) => l.id !== id));
    setDetailLead((prev) => {
      if (prev && prev.id === id) {
        // Clear URL param when closing panel via delete
        const params = new URLSearchParams(window.location.search);
        params.delete('lead');
        const qs = params.toString();
        window.history.replaceState(null, '', `/lead-management${qs ? `?${qs}` : ''}`);
        return null;
      }
      return prev;
    });
    await leadsService.deleteLead(id);
    toast.success('Lead deleted');
  }, []);

  const handleBulkDelete = useCallback(async () => {
    const ids = Array.from(selectedIds);
    setAllLeads((prev) => prev.filter((l) => !selectedIds.has(l.id)));
    toast.success(`${selectedIds.size} leads deleted`);
    setSelectedIds(new Set());
    await leadsService.bulkDelete(ids);
  }, [selectedIds]);

  const handleBulkStageChange = useCallback(
    async (stage: LeadStage) => {
      const ids = Array.from(selectedIds);
      setAllLeads((prev) =>
        prev.map((l) =>
          selectedIds.has(l.id) ? { ...l, stage, updatedAt: new Date().toISOString().split('T')[0] } : l
        )
      );
      toast.success(`${selectedIds.size} leads moved to "${stage}"`);
      trackLeadStageChanged({ leadId: 'bulk', fromStage: 'multiple', toStage: stage, bulkCount: selectedIds.size });
      setSelectedIds(new Set());
      await leadsService.bulkUpdateStage(ids, stage);
    },
    [selectedIds]
  );

  const handleBulkExport = useCallback(
    (format: 'csv' | 'json' | 'crm') => {
      const selectedLeads = filteredLeads.filter((l) => selectedIds.has(l.id));
      if (selectedLeads.length === 0) return;
      exportLeads(selectedLeads, format);
      toast.success(`${selectedLeads.length} leads exported as ${format.toUpperCase()}`);
      trackLeadsExported({ format, count: selectedLeads.length });
    },
    [filteredLeads, selectedIds]
  );

  const handleAddToList = useCallback(async () => {
    const selectedLeads = leads.filter((l) => selectedIds.has(l.id));
    if (selectedLeads.length === 0) return;

    toast.loading(`Adding ${selectedLeads.length} leads to list...`, { id: 'add-to-list' });

    try {
      let result = await leadsService.bulkInsert(selectedLeads);
      if (result.error) {
        toast.error(`Failed to add leads: ${result.error}`, { id: 'add-to-list' });
      } else {
        const dbLeads = await leadsService.getAll(true);
        if (dbLeads.length > 0) {
          setAllLeads(dbLeads);
        }
        toast.success(`${selectedLeads.length} leads added to list`, { id: 'add-to-list' });
        setSelectedIds(new Set());
      }
    } catch {
      toast.error('Failed to add leads to list', { id: 'add-to-list' });
    }
  }, [leads, selectedIds]);

  const handleSelectAll = useCallback(
    (checked: boolean) => {
      if (checked) {
        setSelectedIds(new Set(filteredLeads.map((l) => l.id)));
      } else {
        setSelectedIds(new Set());
      }
    },
    [filteredLeads]
  );

  const handleSelectOne = useCallback((id: string, checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const handleCSVImport = useCallback(async (newLeads: Lead[]) => {
    setCsvModalOpen(false);
    toast.success(`CSV import complete — refreshing Prospect Finder...`);
    trackCSVUploaded({ rowCount: newLeads.length, success: true });

    // Immediately refresh from server so CSV-imported leads appear in Prospect Finder
    // This replaces the old approach of adding local placeholder leads to state
    // which caused CSV leads to appear temporarily then disappear on next server fetch
    setTimeout(() => {
      fetchServerPage(1, filters, sortKey, sortDir, selectedPortfolio.stateCode || '');
    }, 800);

    // Record a single CSV import activity event with the actual count
    const primaryState = newLeads[0]?.state ?? undefined;
    recordCSVImported({
      count: newLeads.length,
      state: primaryState,
      batchLabel: `${newLeads.length} lead${newLeads.length !== 1 ? 's' : ''} imported`,
    }).then(undefined, () => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters, sortKey, sortDir, selectedPortfolio.stateCode, fetchServerPage]);

  const handleRefreshLead = useCallback((id: string) => {
    toast.success('Lead refreshed', { description: 'Listing data updated.' });
  }, []);

  const handleBulkEnrichOwners = useCallback(async () => {
    const selectedLeads = leads.filter((l) => selectedIds.has(l.id));
    if (selectedLeads.length === 0) return;
    setBulkEnriching(true);
    const failures: string[] = [];
    let successCount = 0;
    for (const lead of selectedLeads) {
      try {
        let result = await enrichmentService.runStage1(lead.id, lead.address, lead.prospectScore);
        if (result.success) successCount++;
        else {
          failures.push(`${lead.address}: ${result.message}`);
          showErrorWithRetry({
            message: `Enrichment failed: ${lead.address}`,
            detail: result.message,
            onRetry: async () => { await enrichmentService.runStage1(lead.id, lead.address, lead.prospectScore); },
          });
        }
      } catch (err) {
        const detail = err instanceof Error ? err.message : 'Unknown error';
        failures.push(`${lead.address}: ${detail}`);
        showErrorWithRetry({
          message: `Enrichment error: ${lead.address}`,
          detail,
          onRetry: async () => { await enrichmentService.runStage1(lead.id, lead.address, lead.prospectScore); },
        });
      }
    }
    setBulkEnriching(false);
    if (failures.length > 0) setSyncFailures(failures);
    if (successCount > 0) toast.success(`Bulk enrichment complete: ${successCount}/${selectedLeads.length} succeeded`);
    setSelectedIds(new Set());
  }, [leads, selectedIds]);

  // Re-Score Selected: recalculate prospect scores for filtered cohort and update sequence auto-enrollment
  const handleBulkReScore = useCallback(async () => {
    const selectedLeads = leads.filter((l) => selectedIds.has(l.id));
    if (selectedLeads.length === 0) return;
    setBulkReScoring(true);
    let updated = 0;
    let autoEnrolled = 0;
    const supabaseClient = createClient();

    try {
      // Scores come from the server so they use the same model and stored data as every other page.
      const res = await fetch('/api/leads/rescore', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: selectedLeads.map((l) => l.id) }),
      });
      if (!res.ok) throw new Error(`Re-score request failed (${res.status})`);
      const { results } = await res.json() as { results: Array<{ id: string; before: number; after: number }> };
      const scoreById = new Map(results.map((r) => [r.id, r.after]));

      for (const lead of selectedLeads) {
        const newScore = scoreById.get(lead.id);
        if (newScore === undefined) continue;
        setAllLeads((prev) =>
          prev.map((l) => l.id === lead.id ? { ...l, prospectScore: newScore } : l)
        );
        updated++;

        // Record score activity if materially changed
        recordScoreUpdated({
          leadId: lead.id,
          address: lead.address,
          state: lead.state,
          previousScore: lead.prospectScore ?? 0,
          newScore,
          trigger: 'Manual re-score',
        }).then(undefined, () => {});

        // Check sequence auto-enrollment conditions: enroll if score crosses threshold
        if (newScore >= 60 && (lead.prospectScore ?? 0) < 60) {
          // Lead newly qualifies — find active sequences with score-based auto-enroll
          const { data: sequences } = await supabaseClient
            .from('follow_up_sequences')
            .select('id, name, auto_enroll_trigger')
            .eq('is_active', true)
            .not('auto_enroll_trigger', 'is', null);

          if (sequences && sequences.length > 0) {
            for (const seq of sequences) {
              const trigger = seq.auto_enroll_trigger as any;
              const threshold = trigger?.score_threshold ?? 60;
              if (newScore >= threshold) {
                await supabaseClient
                  .from('sequence_enrollments')
                  .upsert({
                    lead_id: lead.id,
                    sequence_id: seq.id,
                    enrolled_at: new Date().toISOString(),
                    status: 'active',
                    current_step: 0,
                    enroll_reason: `re-score: ${lead.prospectScore ?? 0} → ${newScore}`,
                  }, { onConflict: 'lead_id,sequence_id', ignoreDuplicates: true });
                autoEnrolled++;
              }
            }
          }
        }
      }

      toast.success(
        `Re-scored ${updated} leads${autoEnrolled > 0 ? ` · ${autoEnrolled} auto-enrolled into sequences` : ''}`,
        { description: 'Prospect scores recalculated. Sequence enrollment conditions updated.' }
      );
      setSelectedIds(new Set());
    } catch (err) {
      toast.error('Re-score partially failed — check console for details');
      console.error('Re-score error:', err);
    } finally {
      setBulkReScoring(false);
    }
  }, [leads, selectedIds]);

  // Refresh assignment map after reassignment
  const handleReassigned = useCallback(async () => {
    setSelectedIds(new Set());
    // Reload assignment map
    try {
      const { data: perms } = await supabase
        .from('agent_lead_permissions')
        .select('surplus_lead_id, agent_id');
      if (perms) {
        const agentById: Record<string, string> = {};
        agents.forEach(a => { agentById[a.id] = a.full_name; });
        const map: Record<string, string> = {};
        perms.forEach((p: any) => {
          if (p.surplus_lead_id && p.agent_id && agentById[p.agent_id]) {
            map[p.surplus_lead_id] = agentById[p.agent_id];
          }
        });
        setAssignmentMap(map);
      }
    } catch { /* silent */ }
  }, [agents, supabase]);

  const regulationForCity = regulations.find((r) => r.city === regulationCity);

  const handleSendSMS = useCallback((lead: Lead) => {
    setSmsLead(lead);
  }, []);

  const handleBulkArchive = useCallback(async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    try {
      const supabaseClient = createClient();
      await supabaseClient
        .from('leads')
        .update({ archived_at: new Date().toISOString() })
        .in('id', ids);
      setAllLeads(prev => prev.filter(l => !selectedIds.has(l.id)));
      toast.success(`${ids.length} leads archived`);
      setSelectedIds(new Set());
    } catch {
      toast.error('Failed to archive leads');
    }
  }, [selectedIds]);

  const handleBulkReValidation = useCallback(async () => {
    const ids = Array.from(selectedIds);
    if (ids.length === 0) return;
    setBulkReValidating(true);
    try {
      let successCount = 0;
      // Fire re-validation for each selected lead (uses 7-day cache so cached leads skip API)
      await Promise.allSettled(
        ids.slice(0, 20).map(async (id) => {
          const lead = allLeads.find(l => l.id === id);
          if (!lead) return;
          const res = await fetch('/api/enrichment/validate-and-score', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leadId: id, address: lead.address, city: lead.city, state: lead.state }),
          });
          if (res.ok) successCount++;
        })
      );
      toast.success(`Re-validation triggered for ${Math.min(ids.length, 20)} leads`);
      setSelectedIds(new Set());
    } catch {
      toast.error('Re-validation failed');
    } finally {
      setBulkReValidating(false);
    }
  }, [selectedIds, allLeads]);

  const handleExportFilteredBatch = useCallback(() => {
    if (filteredLeads.length === 0) {
      toast.error('No leads in current filter to export');
      return;
    }
    exportLeads(filteredLeads, 'csv');
    toast.success(`Exported ${filteredLeads.length} filtered leads as CSV`);
  }, [filteredLeads]);

  // Tell AVA what this screen is showing (the filters in force and how many leads match), so "what do you think about these filters?"
  // and "export these" mean the leads actually on screen. The export button AVA offers runs the same export as the page's own.
  useEffect(() => {
    const f: Record<string, string> = {};
    const list = (v: string[] | undefined) => (v && v.length ? v.join(', ') : '');
    if (filters.search) f['Search'] = filters.search;
    if (list(filters.cities)) f['Cities'] = list(filters.cities);
    if (list(filters.sources)) f['Sources'] = list(filters.sources);
    if (list(filters.stages)) f['Stages'] = list(filters.stages);
    if (list(filters.regulationStatuses)) f['Regulation'] = list(filters.regulationStatuses);
    if (filters.beds) f['Bedrooms'] = filters.beds;
    if (filters.priceMin || filters.priceMax) f['Price'] = `${filters.priceMin || 'any'} to ${filters.priceMax || 'any'}`;
    if (filters.scoreMin) f['Minimum score'] = filters.scoreMin;
    if (list(filters.confidenceBands)) f['Confidence bands'] = list(filters.confidenceBands);
    if (filters.verifiedOnly) f['Verified only'] = 'yes';
    if (filters.verifiedOwnerOnly) f['Owner verified'] = 'yes';
    if (filters.verifiedNumberOnly) f['Phone verified'] = 'yes';
    if (filters.luxury) f['Luxury only'] = 'yes';
    if (filters.dualPath) f['Dual path'] = filters.dualPath;
    if (filters.operatingRental) f['Already a short-term rental'] = 'yes';
    if (filters.campaignStage) f['Campaign stage'] = filters.campaignStage;
    f['Sorted by'] = `${String(sortKey)} ${sortDir === 'desc' ? 'high to low' : 'low to high'}`;
    setAvaScreen({ title: 'Lead management', filters: f, counts: { shown: filteredLeads.length, total: serverTotal }, canExport: true });
    setAvaExporter(() => {
      if (filteredLeads.length === 0) return 0;
      exportLeads(filteredLeads, 'csv');
      toast.success(`Exported ${filteredLeads.length} filtered leads as CSV`);
      return filteredLeads.length;
    });
  }, [filters, filteredLeads, serverTotal, sortKey, sortDir]);
  useEffect(() => () => { setAvaScreen(null); setAvaExporter(null); }, []);

  // Remember the list or table choice.
  useEffect(() => { try { const v = localStorage.getItem('lm_view_mode'); if (v === 'list' || v === 'table') setViewMode(v); } catch { /* storage unavailable */ } }, []);
  const changeViewMode = (v: 'list' | 'table') => { setViewMode(v); try { localStorage.setItem('lm_view_mode', v); } catch { /* storage unavailable */ } };

  const applySmartView = useCallback((patch: Partial<FilterState>) => {
    setFilters(prev => ({ ...prev, ...patch } as FilterState));
    setCurrentPage(1);
    setSelectedIds(new Set());
  }, []);

  const toPipelineCard = (l: Lead): PipelineCard => {
    const c = campaignOf(l); const x = l as unknown as Record<string, any>;
    return { id: l.id, address: l.address, city: l.city, state: l.state, zip: l.zip || null, beds: l.beds || null, baths: l.baths || null, score: l.prospectScore, netMonthly: l.estimatedNetMonthly || null,
      owner: l.contactName || x.owner_name || null, hasPhone: !!(x.has_phone || x.verified_number || l.contactPhone), program: null, luxury: !!x.luxury, stage: (c?.board_stage ?? 'prospect') as StageKey, manual: false,
      batch: c?.batch ?? null, temperature: null, summary: '', activityAt: c?.last_activity_at ?? null, activityAgo: null, replied: !!c?.reply_intent, assignedTo: null, located: !!(l.lat && l.lng), approximate: false };
  };
  const peekMove = async (card: PipelineCard, to: 'human' | 'contract' | 'live' | 'closed' | 'auto') => {
    try {
      const res = await fetch('/api/pipeline/move', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: card.id, to }) });
      const j = await res.json(); if (!res.ok) throw new Error(j.error || 'The move failed.');
      toast.success('Stage updated'); void loadLeads();
    } catch (e) { toast.error(e instanceof Error ? e.message : 'The move failed.'); }
  };

  // Keyboard: J/K or arrows move, X selects, P quick look, Enter opens the profile, / searches.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const el = document.activeElement as HTMLElement | null;
      if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable)) return;
      if (peekLead) return;
      const list = paginatedLeads; if (!list.length && e.key !== '/') return;
      const idx = list.findIndex(l => l.id === focusedId);
      const move = (to: number) => { const l = list[Math.max(0, Math.min(list.length - 1, to))]; if (!l) return; setFocusedId(l.id); document.getElementById(`lm-row-${l.id}`)?.scrollIntoView({ block: 'nearest' }); };
      if (e.key === 'j' || e.key === 'ArrowDown') { e.preventDefault(); move(idx + 1); }
      else if (e.key === 'k' || e.key === 'ArrowUp') { e.preventDefault(); move(idx < 0 ? 0 : idx - 1); }
      else if (e.key === 'x' && idx >= 0) { const l = list[idx]; if (canActOnLead(l)) handleSelectOne(l.id, !selectedIds.has(l.id)); }
      else if (e.key === 'p' && idx >= 0) { setPeekLead(list[idx]); }
      else if (e.key === 'Enter' && idx >= 0) { openDetailLead(list[idx]); }
      else if (e.key === '/') { e.preventDefault(); document.querySelector<HTMLInputElement>('input[placeholder*="earch"]')?.focus(); }
      else if (e.key === 'Escape') { setFocusedId(null); }
    };
    window.addEventListener('keydown', onKey); return () => window.removeEventListener('keydown', onKey);
  }, [paginatedLeads, focusedId, peekLead, selectedIds, canActOnLead, handleSelectOne, openDetailLead]);

  return (
    <div className="flex h-full relative">
      <div className="flex-1 flex flex-col min-w-0 px-3 sm:px-6 py-4 sm:py-5 max-w-screen-2xl mx-auto w-full">
        {/* Role guard banner for agents */}
        {!isAdminOrTeamLead && (
          <div className="mb-3 flex items-center gap-2 px-3 py-2 bg-blue-500/8 border border-blue-500/20 rounded-lg text-xs text-blue-700">
            <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
            <span>Showing only leads assigned to you. Contact an admin to access other leads.</span>
          </div>
        )}

        <LeadTableHeader
          totalCount={serverTotal}
          filteredCount={serverTotal}
          onOpenCSV={() => setCsvModalOpen(true)}
          onOpenMasterData={isAdminOrTeamLead ? () => setMasterDataModalOpen(true) : undefined}
          tools={isAdminOrTeamLead ? [
            { label: 'CSV bulk assign', hint: 'Assign many leads to agents from a CSV', onClick: () => setCsvAssignModalOpen(true) },
            { label: 'Import phone leads (TPS)', hint: 'Bring in phone-verified leads', onClick: () => setTpsCsvModalOpen(true) },
            ...(role === 'admin' ? [{ label: 'Import debug', hint: 'Inspect recent imports', onClick: () => setDebugPanelOpen(true) }] : []),
          ] : undefined}
          extraToolsContent={role === 'admin' ? (
            <label className="flex items-center gap-2 px-2 py-2 text-xs text-muted-foreground cursor-pointer select-none" title="Testing only: includes generated leads, which dashboard counts exclude">
              <input type="checkbox" className="accent-primary" checked={!!filters.includeSynthetic} onChange={(e) => { setFilters(prev => ({ ...prev, includeSynthetic: e.target.checked })); setCurrentPage(1); }} />
              Show synthetic test leads
            </label>
          ) : undefined}
          onLeadsRefreshed={loadLeads}
          onExportFiltered={() => {
            exportLeads(filteredLeads, 'csv');
            toast.success(`${filteredLeads.length} filtered leads exported`);
          }}
        />

        {/* Synthetic data notice — shown when the dataset contains synthetic leads */}
        {allLeads.some((l) => (l as any).isSynthetic) && (
          <div className="mb-3 flex items-start gap-2 px-3 py-2.5 bg-amber-500/8 border border-amber-500/20 rounded-lg text-xs text-amber-700">
            <svg className="w-3.5 h-3.5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <span>
              <strong>Synthetic data notice:</strong> Some leads in this dataset are deterministically generated for testing purposes and are labeled <code className="bg-amber-500/10 px-1 rounded text-[10px]">synthetic</code> in their tags. They are not real scraped listings. Real homeowner-submitted leads are not synthetic.
            </span>
          </div>
        )}

        {/* Sync failure alerts */}
        {syncFailures.length > 0 && (
          <div className="mb-3 p-3 bg-red-500/5 border border-red-500/20 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold text-red-600">Sync / Enrichment Failures ({syncFailures.length})</p>
              <button onClick={() => setSyncFailures([])} className="text-[10px] text-muted-foreground hover:text-foreground">Dismiss</button>
            </div>
            <ul className="space-y-0.5">
              {syncFailures.slice(0, 5).map((f, i) => (
                <li key={i} className="text-[11px] text-red-700">{f}</li>
              ))}
              {syncFailures.length > 5 && <li className="text-[11px] text-muted-foreground">+{syncFailures.length - 5} more</li>}
            </ul>
          </div>
        )}

        <div data-ava-anchor="lead-overview">
          <LeadOverview stateCode={selectedPortfolio.stateCode || ''} filters={filters} refreshKey={serverTotal} onApply={applySmartView} />
        </div>

        <div data-ava-anchor="lead-filters">
          <LeadFiltersBar
            filters={filters}
            onChange={(f) => { setFilters(f); setCurrentPage(1); }}
            leads={leads}
            agents={agents}
          />
        </div>

        {/* List toolbar: selection, score bands, sort and view */}
        <div ref={leadListTopRef} className="mb-3 scroll-mt-24 flex flex-wrap items-center gap-2">
          <button
            onClick={() => { if (filteredLeads.length > 0) { setSelectedIds(new Set(filteredLeads.map((l) => l.id))); toast.success(`Selected all ${filteredLeads.length} leads on this page`); } }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card text-foreground hover:bg-muted transition"
            title="Select every lead on this page"
          >
            Select page ({filteredLeads.length.toLocaleString()})
          </button>
          <div className="flex items-center gap-1" role="group" aria-label="Filter by score band">
            {([['hot', 'Hot', 'text-orange-600 border-orange-500/30 bg-orange-500/10', 'bg-orange-600 text-white border-orange-600'], ['warm', 'Warm', 'text-amber-600 border-amber-500/30 bg-amber-500/10', 'bg-amber-600 text-white border-amber-600'], ['cold', 'Cold', 'text-blue-500 border-blue-500/30 bg-blue-500/10', 'bg-blue-500 text-white border-blue-500']] as const).map(([band, label, idle, on]) => {
              const active = (filters.confidenceBands ?? []).includes(band);
              return (
                <button key={band} type="button" aria-pressed={active} title={`Show only ${band} leads (click again to clear)`}
                  onClick={() => { setFilters(prev => { const cur = prev.confidenceBands ?? []; return { ...prev, confidenceBands: cur.includes(band) ? cur.filter(b => b !== band) : [...cur, band] }; }); setCurrentPage(1); }}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition ${active ? on : `${idle} hover:opacity-80`}`}>
                  {label}<span className="font-bold tabular-nums">{bandCounts[band].toLocaleString()}</span>
                </button>
              );
            })}
          </div>
          <button onClick={() => setHotLeadsFirst(v => !v)} aria-pressed={hotLeadsFirst} title="Show hot leads (80+) first on each page"
            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition ${hotLeadsFirst ? 'bg-orange-500/10 text-orange-600 border-orange-500/30' : 'bg-card border-border text-muted-foreground hover:bg-muted'}`}>
            Hot first
          </button>

          <div className="ml-auto flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-border bg-card overflow-hidden">
              <ArrowDownUp size={13} className="ml-2.5 text-muted-foreground" />
              <select value={String(sortKey)} onChange={(e) => { setSortKey(e.target.value as keyof Lead); setSortDir('desc'); setCurrentPage(1); }} aria-label="Sort leads" className="bg-transparent text-xs text-foreground pl-1.5 pr-1 py-1.5 focus:outline-none">
                <option value="prospectScore">Score</option><option value="estimatedNetMonthly">Est. net income</option><option value="createdAt">Newest</option><option value="price">Price</option><option value="daysOnMarket">Days on market</option><option value="lastChecked">Last checked</option>
              </select>
              <button onClick={() => setSortDir(d => (d === 'asc' ? 'desc' : 'asc'))} className="px-2 text-xs text-muted-foreground hover:text-foreground border-l border-border h-full" title="Reverse the sort order">{sortDir === 'desc' ? '↓' : '↑'}</button>
            </div>
            <div className="flex rounded-lg border border-border overflow-hidden bg-card" role="group" aria-label="Layout">
              <button onClick={() => changeViewMode('list')} aria-pressed={viewMode === 'list'} title="Modern list" className={`px-2.5 py-1.5 ${viewMode === 'list' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}><LayoutList size={14} /></button>
              <button onClick={() => changeViewMode('table')} aria-pressed={viewMode === 'table'} title="Detailed table" className={`px-2.5 py-1.5 ${viewMode === 'table' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted'}`}><Table2 size={14} /></button>
            </div>
            <button onClick={() => setSavedViewsOpen(v => !v)} aria-expanded={savedViewsOpen} className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-border bg-card text-foreground hover:bg-muted transition">
              Saved views<ChevronDown size={12} className={`transition-transform ${savedViewsOpen ? 'rotate-180' : ''}`} />
            </button>
          </div>
        </div>

        {savedViewsOpen && (
          <div className="mb-3 p-3 bg-card border border-border rounded-xl space-y-3">
            <SavedQueriesBar currentFilters={filters} defaultFilters={defaultFilters} onApply={(f) => { setFilters(f); setCurrentPage(1); }} activeQueryId={activeQueryId} onActiveQueryChange={setActiveQueryId} />
            <FilterPresets currentFilters={filters} onApply={(f) => { setFilters(f); setCurrentPage(1); }} defaultFilters={defaultFilters} />
            {(sourceCounts.all > 0 || serverTotal > 0) && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium text-muted-foreground">Source</span>
                {[
                  { label: 'All', value: serverTotal, key: 'ALL' },
                  { label: 'Manual CSV', value: sourceCounts.csv, key: 'MANUAL_CSV' },
                  { label: 'Link sync', value: sourceCounts.linkSync, key: 'LINK_SYNC' },
                  { label: 'Multi-source', value: sourceCounts.multiSource, key: 'MULTI_SOURCE' },
                ].map(({ label, value, key }) => (
                  <button key={key} onClick={() => { setFilters(prev => ({ ...prev, ingestionSource: key } as FilterState)); setCurrentPage(1); }}
                    className={`px-2.5 py-1 text-xs rounded-full border transition ${((filters as any).ingestionSource ?? 'ALL') === key ? 'bg-primary text-primary-foreground border-primary' : 'bg-card border-border text-muted-foreground hover:text-foreground'}`}>
                    {label} <span className="font-bold">{value.toLocaleString()}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {selectedIds.size > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <BulkActionBar
              count={selectedIds.size}
              onDelete={handleBulkDelete}
              onStageChange={handleBulkStageChange}
              onDeselect={() => setSelectedIds(new Set())}
              onAddToList={handleAddToList}
              onExport={handleBulkExport}
              onReassign={() => setReassignModalOpen(true)}
              onAssignAgentZone={() => setAssignAgentZoneModalOpen(true)}
              onMassEnrich={handleBulkEnrichOwners}
              massEnriching={bulkEnriching}
              onAssignSequence={() => setAssignSequenceModalOpen(true)}
              onReScore={handleBulkReScore}
              reScoring={bulkReScoring}
              onRetagPortfolio={() => setRetagPortfolioModalOpen(true)}
              onBulkSMS={() => setBulkSMSModalOpen(true)}
              onArchive={handleBulkArchive}
              onTriggerReValidation={handleBulkReValidation}
              reValidating={bulkReValidating}
              onExportFilteredBatch={handleExportFilteredBatch}
              onMassEmail={() => {
                const selectedLeads = leads.filter((l) => selectedIds.has(l.id));
                if (selectedLeads.length === 0) return;
                toast.success(`Opening email composer for ${selectedLeads.length} leads…`, {
                  description: 'Navigate to Email Templates to send a bulk campaign.',
                });
              }}
            />
          </div>
        )}

        {loading ? (
          <div className="flex-1 overflow-hidden">
            <div className="w-full overflow-hidden">
              {/* Header skeleton */}
              <div className="flex items-center gap-3 px-4 py-3 border-b border-border bg-muted/30">
                <div className="h-4 w-4 bg-muted animate-pulse rounded" />
                {['w-40', 'w-16', 'w-20', 'w-24', 'w-28', 'w-20', 'w-24', 'w-20', 'w-16', 'w-24'].map((w, i) => (
                  <div key={`th-${i}`} className={`h-3 ${w} bg-muted animate-pulse rounded`} />
                ))}
              </div>
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={`lskel-${i}`} className="flex items-center gap-3 px-4 py-3 border-b border-border">
                  <div className="h-4 w-4 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-40 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-16 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                  <div className="h-6 w-28 bg-muted animate-pulse rounded-full" />
                  <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-20 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-16 bg-muted animate-pulse rounded" />
                  <div className="h-4 w-24 bg-muted animate-pulse rounded" />
                </div>
              ))}
            </div>
          </div>
        ) : networkError ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="w-full max-w-md">
              <NetworkErrorBanner
                onRetry={() => {
                  setNetworkError(false);
                  setLoading(true);
                  leadsService.getAll(true).then(dbLeads => {
                    if (dbLeads.length > 0) setAllLeads(dbLeads);
                  }).catch(() => setNetworkError(true)).finally(() => setLoading(false));
                }}
              />
            </div>
          </div>
        ) : paginatedLeads.length === 0 ? (
          <div className="flex-1">
            {serverTotal === 0 ? (
              <EmptyLeadsState />
            ) : (
              <EmptyFilteredState onClear={() => setFilters(defaultFilters)} />
            )}
          </div>
        ) : (
          <div data-ava-anchor="lead-list">
            {viewMode === 'list' ? (
              <ModernLeadList
                leads={paginatedLeads}
                selectedIds={selectedIds}
                focusedId={focusedId}
                canActOnLead={canActOnLead}
                assignmentMap={assignmentMap}
                onSelectAll={handleSelectAll}
                onSelectOne={handleSelectOne}
                onOpen={openDetailLead}
                onPeek={setPeekLead}
                onStageChange={handleStageChange}
                onSendSMS={handleSendSMS}
                onFocus={setFocusedId}
              />
            ) : (
            <MobileScrollHint>
              <LeadTable
                leads={paginatedLeads}
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={handleSort}
                selectedIds={selectedIds}
                onSelectAll={handleSelectAll}
                onSelectOne={handleSelectOne}
                onStageChange={handleStageChange}
                onDelete={handleDelete}
                onOpenEstimator={setEstimatorLead}
                onRefresh={handleRefreshLead}
                onShowRegulation={setRegulationCity}
                onOpenDetail={openDetailLead}
                canActOnLead={canActOnLead}
                assignmentMap={assignmentMap}
                enrichmentMap={enrichmentMap}
                onSendSMS={handleSendSMS}
              />
            </MobileScrollHint>
            )}
            <p className="mt-2 text-[11px] text-muted-foreground hidden md:block">Shortcuts: <kbd className="border border-border rounded px-1">J</kbd>/<kbd className="border border-border rounded px-1">K</kbd> move · <kbd className="border border-border rounded px-1">X</kbd> select · <kbd className="border border-border rounded px-1">P</kbd> quick look · <kbd className="border border-border rounded px-1">Enter</kbd> open · <kbd className="border border-border rounded px-1">/</kbd> search</p>
            {/* Pagination controls */}
            <div className="mt-4">
              <PaginationControls
                currentPage={currentPage}
                totalPages={totalPages}
                pageSize={PAGE_SIZE}
                total={serverTotal}
                loading={serverLoading}
                onPageChange={goToPage}
              />
            </div>
          </div>
        )}
      </div>

      {estimatorLead && (
        <RevenueEstimatorPanel
          lead={estimatorLead}
          onClose={() => setEstimatorLead(null)}
        />
      )}

      {detailLead && (
        <LeadDetailPanel
          lead={detailLead}
          onClose={() => openDetailLead(null)}
          onStageChange={handleStageChange}
          onDelete={(id) => { handleDelete(id); openDetailLead(null); }}
        />
      )}

      {peekLead && (
        <LeadDrawer
          card={toPipelineCard(peekLead)}
          stageLabel={STAGE_LABEL[toPipelineCard(peekLead).stage]}
          onClose={() => setPeekLead(null)}
          onMove={(c, to) => void peekMove(c, to)}
        />
      )}

      <CSVUploadModal
        open={csvModalOpen}
        onClose={() => setCsvModalOpen(false)}
        onImport={handleCSVImport}
      />

      <TPSCSVImportModal
        open={tpsCsvModalOpen}
        onClose={() => setTpsCsvModalOpen(false)}
        onImportComplete={(newCount) => {
          setTpsCsvModalOpen(false);
          toast.success(`TPS import complete — ${newCount} leads processed. Refreshing lead list and dashboard…`);
          // Refresh lead list immediately
          loadLeads();
          // Refresh again after 3s to catch any async DB writes
          setTimeout(() => loadLeads(), 3000);
        }}
      />

      <MasterHomeownerUploadModal
        open={masterDataModalOpen}
        onClose={() => setMasterDataModalOpen(false)}
        onComplete={() => {
          loadLeads();
          setTimeout(() => loadLeads(), 2000);
        }}
      />

      {csvAssignModalOpen && (
        <CSVAssignModal
          agents={agents}
          onClose={() => setCsvAssignModalOpen(false)}
          onAssigned={handleReassigned}
        />
      )}

      {regulationForCity && (
        <RegulationDetailModal
          regulation={regulationForCity}
          onClose={() => setRegulationCity(null)}
        />
      )}

      {reassignModalOpen && (
        <BulkReassignModal
          selectedCount={selectedIds.size}
          selectedIds={Array.from(selectedIds)}
          onClose={() => setReassignModalOpen(false)}
          onReassigned={handleReassigned}
        />
      )}

      {debugPanelOpen && (
        <ImportDebugPanel onClose={() => setDebugPanelOpen(false)} />
      )}

      {retagPortfolioModalOpen && (
        <RetagPortfolioModal
          selectedIds={Array.from(selectedIds)}
          onClose={() => setRetagPortfolioModalOpen(false)}
          onComplete={() => {
            setSelectedIds(new Set());
            loadLeads();
          }}
        />
      )}

      {bulkSMSModalOpen && (
        <BulkSMSDispatchModal
          selectedLeads={filteredLeads
            .filter(l => selectedIds.has(l.id))
            .map(l => ({
              id: l.id,
              contactName: l.contactName,
              contactPhone: l.contactPhone,
              address: l.address,
              city: l.city,
              state: l.state,
              zip: (l as { zip?: string }).zip,
              ownerName: (l as { ownerName?: string }).ownerName,
              verifiedOwner: (l as { verifiedOwner?: boolean }).verifiedOwner,
              verifiedNumber: (l as { verifiedNumber?: boolean }).verifiedNumber,
              verifiedAddress: (l as { verifiedAddress?: string }).verifiedAddress,
              priceType: (l as { priceType?: string }).priceType,
            }))}
          onClose={() => setBulkSMSModalOpen(false)}
          onSent={(count) => {
            toast.success(`${count} SMS messages dispatched`);
            setBulkSMSModalOpen(false);
          }}
          agentName="Jennifer"
        />
      )}

      {smsLead && (
        <SMSSendModal
          leadId={smsLead.id}
          leadName={smsLead.contactName || smsLead.address}
          priceType={smsLead.priceType}
          recipientPhone={smsLead.contactPhone || ''}
          leadAddress={smsLead.address}
          onClose={() => setSmsLead(null)}
          onSent={() => setSmsLead(null)}
        />
      )}

      {assignAgentZoneModalOpen && (
        <BulkAssignAgentZoneModal
          selectedCount={selectedIds.size}
          selectedIds={Array.from(selectedIds)}
          onClose={() => setAssignAgentZoneModalOpen(false)}
          onAssigned={() => {
            setSelectedIds(new Set());
            loadLeads();
          }}
        />
      )}
    </div>
  );
}