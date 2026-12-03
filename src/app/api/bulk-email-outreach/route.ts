import { NextRequest, NextResponse } from 'next/server';
import { applyOutreachBrand, outreachBrandFor } from '@/lib/brands';
import { createClient } from '@supabase/supabase-js';
import { resolveVariables } from '@/lib/services/variableResolutionService';
import { getResendClient, getResendFrom } from '@/lib/email/resend';
import { requireAdminActor } from '@/lib/auth/apiAuthorization';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { DUAL_TEMPLATES_BY_ID, renderDualTemplate, type DualTemplate } from '@/lib/dualAnalysis/templates';
import { isSendable, usesDualAnalysis, type DualAnalysisRecord } from '@/lib/dualAnalysis/leadDualAnalysis';

interface BulkEmailPayload {
  templateId?: string;
  /** Send a launch dual-analysis template from the library (src/lib/dualAnalysis/templates.ts) instead of a saved template. */
  dualTemplateId?: string;
  leadIds: string[];
  senderName?: string;
  senderEmail?: string;
  dryRun?: boolean;
}

interface Lead {
  id: string;
  email: string | null;
  contact_name: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  price: number | null;
  price_type?: string | null;
  beds: number | null;
  baths: number | null;
  source: string | null;
  stage: string | null;
  email_opt_in: boolean | null;
  do_not_contact: boolean | null;
  portfolio: string | null;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: string | null;
  portfolio: string | null;
}

function fillVariables(text: string, lead: Lead, senderName: string): string {
  const brand = outreachBrandFor(lead.price_type);
  const resolved = resolveVariables(
    { contactName: lead.contact_name || '', address: lead.address || '', city: lead.city || '', state: lead.state || '' },
    { senderName }
  );
  return applyOutreachBrand(text || '', brand)
    .replace(/\{\{contactName\}\}/g, resolved.contactName)
    .replace(/\{\{senderName\}\}/g, resolved.senderName || senderName)
    .replace(/\{\{address\}\}/g, resolved.address)
    .replace(/\{\{city\}\}/g, lead.city || '')
    .replace(/\{\{state\}\}/g, lead.state || '')
    .replace(/\{\{price\}\}/g, lead.price ? `$${lead.price.toLocaleString()}` : '')
    .replace(/\{\{beds\}\}/g, String(lead.beds || ''))
    .replace(/\{\{baths\}\}/g, String(lead.baths || ''))
    .replace(/\{\{source\}\}/g, lead.source || '')
    .replace(/\{\{proposedRent\}\}/g, '')
    .replace(/\{\{leaseTerm\}\}/g, '')
    .replace(/\{\{proposedStartDate\}\}/g, '')
    .replace(/\{\{localBlurb\}\}/g, resolved.localBlurb);
}

function extractTemplateText(body: string): string {
  try {
    const parsed = JSON.parse(body);
    if (Array.isArray(parsed)) {
      return parsed
        .map((block: { content?: string }) => block.content || '')
        .filter(Boolean)
        .join('\n\n');
    }
  } catch { /* plain text template */ }
  return body || '';
}

function buildHtml(body: string): string {
  const escaped = body
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
  return `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="font-family:Georgia,serif;max-width:600px;margin:0 auto;padding:32px 24px;color:#1a1a1a;line-height:1.7;font-size:15px;">
  <p style="white-space:pre-wrap;">${escaped}</p>
  <hr style="border:none;border-top:1px solid #e5e7eb;margin:32px 0;">
  <p style="font-size:11px;color:#9ca3af;">
    You are receiving this email because you listed a property that may be a fit for our vacation rental program.
    To unsubscribe, reply with STOP or 
    <a href="{{unsubscribeUrl}}" style="color:#6b7280;">click here</a>.
  </p>
</body>
</html>`;
}

export async function POST(req: NextRequest) {
  try {
    const authorization = await requireAdminActor(req);
    if (!authorization.actor) return NextResponse.json({ success: false, error: authorization.error }, { status: authorization.status });
    const body: BulkEmailPayload = await req.json();
    const { templateId, dualTemplateId, leadIds, senderName: requestedSender, dryRun = false } = body;
    const resend = getResendClient();
    // The sender name is the NAVEO that matches the property (Stays for rent, Homes for sale) unless a person typed one in.

    if ((!templateId && !dualTemplateId) || !leadIds?.length) {
      return NextResponse.json({ success: false, error: 'Missing templateId or leadIds' }, { status: 400 });
    }
    const dualTpl: DualTemplate | undefined = dualTemplateId ? DUAL_TEMPLATES_BY_ID[dualTemplateId] : undefined;
    if (dualTemplateId && (!dualTpl || dualTpl.channel !== 'email' || dualTpl.step === 'opt_out_confirmation')) {
      return NextResponse.json({ success: false, error: 'Unknown dual-analysis email template' }, { status: 400 });
    }

    if (leadIds.length > 500) {
      return NextResponse.json({ success: false, error: 'Batch size exceeds 500 leads. Split into smaller batches.' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    // Fetch template
    let tpl: EmailTemplate;
    if (dualTpl) {
      tpl = { id: dualTpl.id, name: dualTpl.name, subject: dualTpl.subject ?? '', body: dualTpl.body, category: dualTpl.step, portfolio: 'MASTER' };
    } else {
      const { data: template, error: tplErr } = await supabase
        .from('email_templates')
        .select('id, name, subject, body, category, portfolio')
        .eq('id', templateId!)
        .single();

      if (tplErr || !template) {
        return NextResponse.json({ success: false, error: 'Template not found' }, { status: 404 });
      }
      tpl = template as EmailTemplate;
      // A saved template that quotes dual-analysis numbers would go out with raw {{fields}} here; those go through the library template instead.
      if (usesDualAnalysis(`${tpl.subject}\n${extractTemplateText(tpl.body)}`)) {
        return NextResponse.json({ success: false, error: 'This template uses dual-analysis fields. Send it with dualTemplateId so the analysis is checked and filled in.' }, { status: 400 });
      }
    }
    // outreach_history.template_id is a saved-template id; library templates have none.
    const historyTemplateId = dualTpl ? null : tpl.id;

    // Fetch leads in batches of 100 (Supabase limit)
    const allLeads: Lead[] = [];
    for (let i = 0; i < leadIds.length; i += 100) {
      const chunk = leadIds.slice(i, i + 100);
      // The lead's address is owner_email: leads has no "email" or "do_not_contact" column. Do-not-contact lives on the enrichment record.
      const [{ data: chunkLeads }, { data: enrichments }] = await Promise.all([
        supabase.from('leads').select('id, owner_email, contact_name, address, city, state, price, price_type, beds, baths, source, stage, email_opt_in, portfolio').in('id', chunk),
        supabase.from('lead_enrichments').select('lead_id, do_not_contact').in('lead_id', chunk),
      ]);
      const blocked = new Set((enrichments ?? []).filter(e => e.do_not_contact === true).map(e => String(e.lead_id)));
      if (chunkLeads) {
        allLeads.push(...(chunkLeads as Array<Lead & { owner_email: string | null }>).map(({ owner_email, ...rest }) => ({ ...rest, email: owner_email ?? null, do_not_contact: blocked.has(rest.id) }) as Lead));
      }
    }

    // Compliance filter
    const eligible = allLeads.filter(l => {
      if (!l.email) return false;
      if (l.do_not_contact === true) return false;
      if (l.email_opt_in === false) return false;
      return true;
    });

    // Library templates are filled per lead. Ones that quote numbers need an analysis a person has confirmed; a lead whose text cannot be
    // completed (no address, no sender) is skipped instead of sent half filled.
    const rendered = new Map<string, { subject: string; body: string }>();
    const dualSkips = { noReviewedAnalysis: 0, cannotRender: 0 };
    let sendable = eligible;
    if (dualTpl) {
      const analyses = new Map<string, DualAnalysisRecord>();
      if (dualTpl.needsAnalysis) {
        for (let i = 0; i < eligible.length; i += 100) {
          const { data, error } = await supabase.from('leads').select('id, dual_analysis').in('id', eligible.slice(i, i + 100).map(l => l.id));
          if (error) return NextResponse.json({ success: false, error: `Dual-analysis fields are not available on leads yet: ${error.message}` }, { status: 409 });
          for (const row of data ?? []) if (row.dual_analysis) analyses.set(row.id as string, row.dual_analysis as DualAnalysisRecord);
        }
      }
      sendable = eligible.filter(lead => {
        const record = analyses.get(lead.id);
        if (dualTpl.needsAnalysis && !isSendable(record)) { dualSkips.noReviewedAnalysis++; return false; }
        const brand = outreachBrandFor(lead.price_type);
        const out = renderDualTemplate(dualTpl, {
          contactName: lead.contact_name, address: lead.address, senderName: requestedSender || brand.name, brand,
          localBlurb: resolveVariables({ contactName: '', address: '', city: lead.city || '', state: lead.state || '' }, { senderName: '' }).localBlurb,
          record,
        });
        if (!out.ok) { dualSkips.cannotRender++; return false; }
        rendered.set(lead.id, { subject: out.subject ?? '', body: out.body });
        return true;
      });
    }
    const renderFor = (lead: Lead, senderName: string) => rendered.get(lead.id)
      ?? { subject: fillVariables(tpl.subject, lead, senderName), body: fillVariables(extractTemplateText(tpl.body), lead, senderName) };

    const skipped = allLeads.length - sendable.length;
    const skippedReasons = {
      noEmail: allLeads.filter(l => !l.email).length,
      doNotContact: allLeads.filter(l => l.do_not_contact === true).length,
      optedOut: allLeads.filter(l => l.email_opt_in === false && l.do_not_contact !== true && l.email).length,
      ...(dualTpl ? dualSkips : {}),
    };

    if (dryRun) {
      return NextResponse.json({
        success: true,
        dryRun: true,
        totalRequested: leadIds.length,
        eligible: sendable.length,
        skipped,
        skippedReasons,
        templateName: tpl.name,
        sampleSubject: sendable[0] ? renderFor(sendable[0], requestedSender || outreachBrandFor(sendable[0].price_type).name).subject : tpl.subject,
        sampleBody: sendable[0] ? renderFor(sendable[0], requestedSender || outreachBrandFor(sendable[0].price_type).name).body : extractTemplateText(tpl.body),
      });
    }

    // Send emails
    const results: { leadId: string; email: string; success: boolean; resendId?: string; error?: string }[] = [];
    const outreachRows: Record<string, unknown>[] = [];
    const deliveryEventRows: Record<string, unknown>[] = [];
    const campaignId: string | null = (body as unknown as Record<string, unknown>).campaignId as string | null || null;

    for (const lead of sendable) {
      const brand = outreachBrandFor(lead.price_type);
      const senderName = requestedSender || brand.name;
      const from = getResendFrom(brand.name); // the sender name an owner sees is always the NAVEO that matches the property; {{senderName}} in the text is the person
      const { subject: filledSubject, body: filledBody } = renderFor(lead, senderName);
      const html = buildHtml(filledBody).replace('{{unsubscribeUrl}}', '#');
      const eventTimestamp = new Date().toISOString();

      try {
        const { data: emailData, error: emailErr } = await resend.emails.send({
          from,
          to: [lead.email!],
          subject: filledSubject,
          html,
          tags: [
            { name: 'portfolio', value: lead.portfolio || 'unknown' },
            { name: 'template_id', value: tpl.id },
            { name: 'category', value: tpl.category || 'outreach' },
            { name: 'lead_id', value: lead.id },
          ],
        });

        if (emailErr) {
          results.push({ leadId: lead.id, email: lead.email!, success: false, error: emailErr.message });
          outreachRows.push({
            lead_id: lead.id,
            channel: 'email',
            subject: filledSubject,
            body_preview: filledBody.slice(0, 200),
            full_body: filledBody,
            status: 'failed',
            failure_reason: emailErr.message,
            recipient_email: lead.email,
            template_id: historyTemplateId,
            sent_at: eventTimestamp,
          });
          // Log delivery event
          if (campaignId) {
            deliveryEventRows.push({
              campaign_id: campaignId,
              channel: 'email',
              recipient: lead.email!,
              lead_id: lead.id,
              status: 'failed',
              error_message: emailErr.message,
              provider_name: 'resend',
              provider_message_id: null,
              timestamp: eventTimestamp,
            });
          }
        } else {
          results.push({ leadId: lead.id, email: lead.email!, success: true, resendId: emailData?.id });
          outreachRows.push({
            lead_id: lead.id,
            channel: 'email',
            subject: filledSubject,
            body_preview: filledBody.slice(0, 200),
            full_body: filledBody,
            status: 'sent',
            recipient_email: lead.email,
            template_id: historyTemplateId,
            sent_at: eventTimestamp,
          });
          // Log delivery event
          if (campaignId) {
            deliveryEventRows.push({
              campaign_id: campaignId,
              channel: 'email',
              recipient: lead.email!,
              lead_id: lead.id,
              status: 'delivered',
              error_message: null,
              provider_name: 'resend',
              provider_message_id: emailData?.id || null,
              timestamp: eventTimestamp,
            });
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Send error';
        results.push({ leadId: lead.id, email: lead.email!, success: false, error: msg });
        outreachRows.push({
          lead_id: lead.id,
          channel: 'email',
          subject: filledSubject,
          body_preview: filledBody.slice(0, 200),
          status: 'failed',
          failure_reason: msg,
          recipient_email: lead.email,
          template_id: historyTemplateId,
          sent_at: eventTimestamp,
        });
        if (campaignId) {
          deliveryEventRows.push({
            campaign_id: campaignId,
            channel: 'email',
            recipient: lead.email!,
            lead_id: lead.id,
            status: 'failed',
            error_message: msg,
            provider_name: 'resend',
            provider_message_id: null,
            timestamp: eventTimestamp,
          });
        }
      }

      // Rate limit: 2 per second to stay within Resend free tier
      await new Promise(r => setTimeout(r, 500));
    }

    // Batch insert outreach history
    if (outreachRows.length > 0) {
      for (let i = 0; i < outreachRows.length; i += 50) {
        await supabase.from('outreach_history').insert(outreachRows.slice(i, i + 50));
      }
    }

    // Batch insert delivery events
    if (deliveryEventRows.length > 0) {
      for (let i = 0; i < deliveryEventRows.length; i += 50) {
        await supabase.from('campaign_delivery_events').insert(deliveryEventRows.slice(i, i + 50)).then(undefined, () => {});
      }
    }

    const sent = results.filter(r => r.success).length;
    const failed = results.filter(r => !r.success).length;

    return NextResponse.json({
      success: true,
      totalRequested: leadIds.length,
      eligible: sendable.length,
      sent,
      failed,
      skipped,
      skippedReasons,
      templateName: tpl.name,
      results: results.map(r => ({ leadId: r.leadId, success: r.success, error: r.error })),
    });

  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
