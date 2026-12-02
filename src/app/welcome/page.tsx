import type { Metadata } from 'next';
import Link from 'next/link';
import { Search, Database, TrendingUp, Users, Zap, Brain, BarChart2, Home, ArrowRight, CheckCircle2, ShieldCheck, PlayCircle, Sparkles, MessageCircle, Compass, Mic } from 'lucide-react';
import MarketingHeader from '@/app/prospect-finder/components/MarketingHeader';
import MarketingFooter from '@/app/prospect-finder/components/MarketingFooter';
import PricingFaq from '@/app/prospect-finder/components/PricingFaq';
import ProductShowcase from '@/app/welcome/components/ProductShowcase';
import DualAnalysisSection from '@/app/welcome/components/DualAnalysisSection';
import { BRAND } from '@/config/brand';

export const metadata: Metadata = {
  title: `${BRAND.name} | ${BRAND.tagline}`,
  description: BRAND.tagline,
  openGraph: { title: BRAND.shareTitle, description: BRAND.shareDescription, images: [BRAND.ogImage] },
  twitter: { card: 'summary_large_image', title: BRAND.shareTitle, description: BRAND.shareDescription, images: [BRAND.ogImage.url] },
};

const MODULES = [
  { icon: Sparkles, name: 'AVA', outcome: 'Ask, and she shows you.', body: 'AVA is the assistant built into every screen. She answers how-to questions, opens the page you need, walks you through the menu and handles routine steps once you approve them.', points: ['Answers from your own help center and your team\'s notes', 'Searches your leads, follow-ups and counts', 'Speaks, listens and says "Hey AVA"'] },
  { icon: Search, name: 'Prospect', outcome: 'Know who to call first.', body: 'Discover homeowner opportunities, verify owner and contact data, and score every lead.', points: ['Property discovery & lead generation', 'Owner/contact intelligence, skip tracing & enrichment', 'Verification, duplicate matching & lead scoring'] },
  { icon: Database, name: 'Intelligence', outcome: 'Walk into every call prepared.', body: 'Revenue estimates, market intelligence, and STR regulations at your fingertips.', points: ['Property & revenue intelligence', 'Sale vs. temporary-rental comparison with a person-confirmed path, shown on your dashboard', 'STR regulation lookups by city/state, with rental eligibility across your leads'] },
  { icon: Users, name: 'Pipeline', outcome: 'See every lead move.', body: 'A live board and map built on your real campaign stages, with assignments, notes, and follow-up in one place.', points: ['Drag-and-drop pipeline board & map view', 'Quick views and overview tiles in Lead Management', 'Notes, assignments & activity history'] },
  { icon: Zap, name: 'Engage', outcome: 'Turn research into conversations.', body: 'Text campaigns, email, and calling with AI-assisted guidance, plus seller and owner services for homeowners who may sell.', points: ['Text campaigns with carrier checks, quiet hours & opt-outs', 'Voice, email & a live call teleprompter', 'Seller & owner services for homeowners who may sell'] },
  { icon: Home, name: 'Co-Host', outcome: 'Turn listings into owners.', body: 'Match Airbnb and Vrbo listings to verified owners through public license records.', points: ['Owner matching & verification', 'Audit offers by email and text', 'Numbered pages and market filters'] },
  { icon: TrendingUp, name: 'Automate', outcome: 'Reduce manual busywork.', body: 'Workflow automation, lead routing, and alerts that handle the busywork.', points: ['Personal alerts & working hours', 'AI agents & lead routing', 'Automated follow-up & notifications'] },
  { icon: Brain, name: 'Talent', outcome: 'Hire the team that can grow.', body: 'AI voice interviews, scorecards, and a full hiring pipeline for your team.', points: ['AI voice interviews & scheduling', 'Candidate scorecards & role plays', 'Interview calendar & Zoom integration'] },
  { icon: BarChart2, name: 'Analytics', outcome: 'See what is actually converting.', body: 'Acquisition funnel, agent performance, and an Executive Overview where every number drills into the people behind it.', points: ['Executive Overview with drill-down', 'Agent & team performance', 'Live System Status, Team Chat & menu search'] },
];

const PROOF_POINTS = [
  'AVA, your built-in guide on every screen',
  'Live text, voice, email, AI, and data stack',
  'Pipeline board, map, and Co-Host program',
  'Operator-shaped call and hiring tools',
];

const FIELD_PROOF = [
  {
    label: 'Operational Proof',
    stat: 'Texting, calling, email, AI',
    body: 'Twilio, Resend, Anthropic, Supabase, and Vercel power real texting, calling, AI assistance, auth, and deployment, watched by a live System Status page.',
  },
  {
    label: 'Workflow Proof',
    stat: 'End-to-end agent loop',
    body: 'Lead scoring, verified-number texting, a live pipeline board, Co-Host owner matching, assignments, and interviews are wired into one operating path.',
  },
];

const WHO_ITS_FOR = [
  'Vacation Rental Management Companies',
  'Luxury Property Managers',
  'Boutique Hospitality Operators',
  'Multi-Market Property Managers',
  'Homeowner Acquisition Teams',
  'Business Development Teams',
  'Broker Referral Partners',
  'Operators Running Both Sales and Stays',
];

export default function WelcomePage() {
  return (
    <div className="min-h-screen bg-background overflow-x-clip">
      <MarketingHeader />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border bg-[linear-gradient(135deg,hsl(var(--background))_0%,hsl(var(--muted))_58%,hsl(var(--background))_100%)]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:56px_56px] opacity-30" />
        <div className="relative max-w-7xl mx-auto px-5 sm:px-6 pt-14 sm:pt-16 pb-12">
        <div className="grid lg:grid-cols-[0.78fr_1.22fr] gap-8 xl:gap-10 items-center">
          <div className="min-w-0 text-center lg:text-left">
            <p className="text-xs font-bold tracking-[0.2em] text-primary uppercase mb-4">AVYRO AI</p>
            <h1 className="text-3xl sm:text-5xl font-bold text-foreground leading-tight tracking-tight">
              The Operating System for<br className="hidden sm:block" /> Property Acquisition and Management.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              AVYRO AI helps you find high-value homeowners, match them to the right outcome (management, sale, or both), and run the workflows that follow, all in one system of record.
            </p>
            <p className="mt-3 text-sm sm:text-base text-foreground/80 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              A sale analysis and a temporary rental analysis, run separately and compared side by side, so you see both paths clearly before deciding.{' '}
              <a href="#dual-analysis" className="font-medium text-primary hover:underline">See the methodology</a>.
            </p>
            <p className="mt-3 text-sm text-muted-foreground max-w-2xl mx-auto lg:mx-0">
              Powers{' '}
              <a href="https://naveohomes.com/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">NAVEO Homes</a>
              {' '}and{' '}
              <a href="https://staynaveo.com/" target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">NAVEO Stays</a>.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-center lg:justify-start gap-3">
              <Link href="/plans" className="px-6 py-3.5 min-h-[48px] text-center justify-center inline-flex items-center rounded-xl text-sm font-semibold bg-foreground text-background hover:opacity-90 transition-opacity">
                View Plans
              </Link>
              <a href="#how-it-works" className="px-6 py-3.5 min-h-[48px] text-center justify-center inline-flex items-center rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors inline-flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4" /> See how it works
              </a>
              <Link href="/login" className="px-6 py-3.5 min-h-[48px] text-center justify-center inline-flex items-center rounded-xl text-sm font-semibold border border-border hover:bg-muted transition-colors">
                Sign In
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-2">
              {PROOF_POINTS.map((point) => (
                <span key={point} className="max-w-full text-center text-[11px] font-medium px-3 py-1.5 rounded-full bg-muted text-muted-foreground border border-border leading-snug">{point}</span>
              ))}
            </div>
          </div>
          <div className="min-w-0 lg:-mr-8 xl:-mr-14">
            <ProductShowcase presentation="hero" />
          </div>
        </div>
        </div>
      </section>


      {/* Proof points */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 py-12">
        <div className="grid md:grid-cols-[0.8fr_1.2fr] gap-6 items-start">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase mb-3">Proof in the product</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">More than a concept deck.</h2>
            <p className="mt-3 text-sm text-muted-foreground leading-relaxed">AVYRO AI runs on a live calling, messaging, AI and data stack, and every workflow below is built into the product you will use.</p>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {FIELD_PROOF.map((proof) => (
              <article key={proof.label} className="bg-card border border-border rounded-2xl p-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{proof.label}</p>
                <p className="mt-2 text-xl font-bold text-foreground leading-tight">{proof.stat}</p>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">{proof.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Product Showcase */}
      <section id="how-it-works" className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">One Platform. From Owner Discovery to Sales and Stays.</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">From discovering high-value homeowner opportunities to outreach, broker referrals, vacation rental operations and performance intelligence, AVYRO AI brings the whole workflow together in one platform.</p>
        </div>
        <ProductShowcase />
      </section>

      {/* Meet AVA */}
      <section id="ava" className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="bg-card border border-border rounded-3xl p-6 sm:p-10">
          <div className="max-w-2xl">
            <p className="text-xs font-bold tracking-[0.18em] text-primary uppercase mb-3">Meet AVA</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground">The assistant that knows AVYRO AI inside out.</h2>
            <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
              AVA lives in the corner of every screen your team uses. Ask her anything about the platform, or just tell her where you want to go, and she will show you.
            </p>
          </div>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { icon: MessageCircle, title: 'Ask', body: 'Plain-language answers about every screen, drawn from your approved help center and your own team\'s notes. If she does not know, she says so.' },
              { icon: Compass, title: 'Show me', body: 'AVA opens any page for you, points at it in the menu and walks you through a whole menu category, one item at a time.' },
              { icon: CheckCircle2, title: 'Get it done', body: 'Search leads, see counts, check follow-ups and get a daily briefing. When something should change, she asks first and tells you only when it really happened.' },
              { icon: Mic, title: 'Talk', body: 'Turn on spoken replies and talk with her out loud, or say "Hey AVA". Captions are always available.' },
            ].map(({ icon: Icon, title, body }) => (
              <div key={title} className="rounded-2xl border border-border bg-background p-5">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center mb-3"><Icon className="w-4 h-4 text-primary" /></div>
                <h3 className="text-sm font-bold text-foreground">{title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{body}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-muted-foreground">
            AVA is available to admins, owners and agents. She only sees what your role allows, never clicks or types for you, and never changes a record without your approval.
          </p>
        </div>
      </section>

      {/* Platform Workflow */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">The Homeowner Acquisition Workflow</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">AVYRO AI connects the entire homeowner workflow so information doesn&apos;t disappear between disconnected tools.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {[
            { step: 'Discover', body: 'Property opportunities' },
            { step: 'Enrich', body: 'Property + owner intelligence' },
            { step: 'Prioritize', body: 'Lead scoring + verification' },
            { step: 'Engage', body: 'Texts, calls + AI teleprompter' },
            { step: 'Convert', body: 'Pipeline board + map' },
            { step: 'Automate', body: 'Follow-up + workflows' },
            { step: 'Analyze', body: 'Performance intelligence' },
          ].map((s, i) => (
            <div key={s.step} className="bg-card border border-border rounded-xl p-4 text-center flex flex-col items-center gap-1.5 last:col-span-2 sm:last:col-span-1">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <p className="text-xs font-bold text-foreground uppercase tracking-wide">{s.step}</p>
              <p className="text-[11px] text-muted-foreground leading-snug">{s.body}</p>
            </div>
          ))}
        </div>
        <p className="mt-5 text-sm text-muted-foreground text-center max-w-2xl mx-auto leading-relaxed">
          Then route each opportunity to the right outcome: management, a broker referral through NAVEO Homes, or a listing on NAVEO Stays. All of it stays on the same property record.
        </p>
      </section>

      {/* Talent Workflow */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Build the Team Behind Your Growth</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">AVYRO AI doesn&apos;t just help you acquire homeowners — it can also help you build the team responsible for growth.</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
          {[
            'Candidate', 'Resume Intelligence', 'AI Interview', 'Scorecard', 'Human Interview', 'Decision',
          ].map((s, i) => (
            <div key={s} className="bg-card border border-border rounded-xl p-4 text-center flex flex-col items-center gap-1.5">
              <span className="w-6 h-6 rounded-full bg-primary/10 text-primary text-[11px] font-bold flex items-center justify-center shrink-0">{i + 1}</span>
              <p className="text-xs font-bold text-foreground uppercase tracking-wide leading-snug">{s}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          {['Candidate Profiles', 'AI Interview Assistant', 'Interview Calendar', 'AI Voice Interviews', 'Interview Scoring', 'Zoom Interviews', 'Hiring Pipeline'].map((cap) => (
            <span key={cap} className="text-xs font-medium px-3 py-1.5 rounded-full bg-muted text-muted-foreground">{cap}</span>
          ))}
        </div>
      </section>

      {/* Modules */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">What's Inside AVYRO AI</h2>
          <p className="mt-2 text-sm text-muted-foreground max-w-xl mx-auto">AVYRO AI organizes everything your team needs into one coherent platform.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {MODULES.map(({ icon: Icon, name, outcome, body, points }) => (
            <div key={name} className="bg-card border border-border rounded-2xl p-6 hover:border-primary/40 hover:shadow-md transition-all">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="text-sm font-bold text-foreground mb-1.5">AVYRO AI {name}</h3>
              <p className="text-xs font-semibold text-primary mb-2">{outcome}</p>
              <p className="text-sm text-muted-foreground leading-relaxed mb-3">{body}</p>
              <ul className="space-y-1.5">
                {points.map((point) => (
                  <li key={point} className="flex items-start gap-1.5 text-xs text-muted-foreground">
                    <CheckCircle2 className="w-3 h-3 text-primary flex-shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Who it's for */}
      <section className="max-w-5xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Built for Property Teams, Brokers and Operators</h2>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {WHO_ITS_FOR.map((label) => (
            <span key={label} className="px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium bg-muted text-foreground border border-border text-center">
              {label}
            </span>
          ))}
        </div>
      </section>

      {/* Why AVYRO AI */}
      <section className="max-w-4xl mx-auto px-5 sm:px-6 pb-16">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-10">
          <h2 className="text-xl sm:text-2xl font-bold text-foreground mb-5 text-center">Why Teams Choose AVYRO AI</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              'Discover and prioritize high-value homeowner opportunities, with luxury lead access on Business and Enterprise plans',
              'Access available property and contact intelligence',
              'Watch every lead move on a live pipeline board and map, from first text to signed contract',
              'Ask AVA for help on any screen: she answers, opens the page and walks your team through it',
              'Partner with hosts through the Co-Host program, matched to verified owners',
              'Power NAVEO Homes referrals and NAVEO Stays listings from the same property record',
              'Automate outreach and follow-up without losing the personal touch',
              'AI-assisted hiring tools to help you build your team',
              'Analytics that show what is actually converting',
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <DualAnalysisSection />

      {/* Responsible Data & Compliance */}
      <section className="max-w-4xl mx-auto px-5 sm:px-6 pb-16">
        <div className="bg-card border border-border rounded-2xl p-5 sm:p-10">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5 text-primary" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">Responsible Data & Compliance</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              'Access available property and contact intelligence based on your enabled data sources and plan allowances',
              'Verified contact workflows help you prioritize outreach with confidence',
              'Texts only between 9am and 8pm in the owner\'s time zone, never twice, with every opt-out honored',
              'No guaranteed owner identity, phone number, or outcome on every lead',
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                <span className="text-sm text-foreground">{point}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 pb-16">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground">Frequently Asked Questions</h2>
        </div>
        <PricingFaq includeDualAnalysis />
      </section>

      {/* CTA banner */}
      <section className="max-w-6xl mx-auto px-5 sm:px-6 pb-20">
        <div className="rounded-3xl bg-foreground text-background p-6 sm:p-12 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">Ready to Grow Smarter?</h2>
          <p className="mt-3 text-sm sm:text-base text-background/75 max-w-xl mx-auto">
            Compare Starter, Pro, Business, and Enterprise plans, or sign in if you're already part of an AVYRO AI team.
          </p>
          <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <Link href="/plans" className="px-6 py-3.5 min-h-[48px] justify-center rounded-xl text-sm font-semibold bg-background text-foreground hover:opacity-90 transition-opacity flex items-center gap-1.5">
              View Plans <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/login" className="px-6 py-3.5 min-h-[48px] flex items-center justify-center rounded-xl text-sm font-semibold border border-background/30 hover:bg-background/10 transition-colors">
              Sign In
            </Link>
          </div>
        </div>
      </section>

      <MarketingFooter />
    </div>
  );
}
