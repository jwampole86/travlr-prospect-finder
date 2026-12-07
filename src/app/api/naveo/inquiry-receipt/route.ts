import { NextRequest, NextResponse } from 'next/server';
import { requireLeadAccess } from '@/lib/auth/apiAuthorization';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { getResendClient, getResendFrom } from '@/lib/email/resend';

export const dynamic = 'force-dynamic';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Preview or manually send a fixed inquiry acknowledgement, never a campaign or cadence email. */
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null) as { leadId?: unknown; action?: unknown } | null;
  const leadId = typeof body?.leadId === 'string' ? body.leadId : '';
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(leadId) || !['preview', 'send'].includes(String(body?.action))) {
    return NextResponse.json({ error: 'Choose a lead and preview or send.' }, { status: 400 });
  }
  const auth = await requireLeadAccess(req, leadId);
  if (!auth.actor) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!auth.actor.organizationId) return NextResponse.json({ error: 'An organization is required.' }, { status: 403 });

  const db = getSupabaseAdmin();
  const { data: lead, error: leadError } = await db.from('leads')
    .select('id,organization_id,owner_email,lead_source_type,opt_in_source,is_synthetic')
    .eq('id', leadId).eq('organization_id', auth.actor.organizationId).maybeSingle();
  if (leadError) {
    console.error('Inquiry receipt lead lookup failed', leadError);
    return NextResponse.json({ error: 'Could not load the inquiry.' }, { status: 500 });
  }
  if (!lead || lead.lead_source_type !== 'self_submitted' || lead.is_synthetic ||
      !['naveo_sell_form', 'naveo_stays_owner_form'].includes(lead.opt_in_source ?? '') ||
      !EMAIL.test(String(lead.owner_email ?? ''))) {
    return NextResponse.json({ error: 'This lead is not an eligible self-submitted NAVEO inquiry.' }, { status: 422 });
  }
  const { data: enrichment, error: enrichmentError } = await db.from('lead_enrichments').select('do_not_contact').eq('lead_id', leadId).maybeSingle();
  if (enrichmentError) {
    console.error('Inquiry receipt contact restriction lookup failed', enrichmentError);
    return NextResponse.json({ error: 'Could not check contact restrictions.' }, { status: 500 });
  }
  if (enrichment?.do_not_contact === true) return NextResponse.json({ error: 'This lead is marked do not contact.' }, { status: 409 });

  const homes = lead.opt_in_source === 'naveo_sell_form';
  const brand = homes ? 'NAVEO Homes' : 'NAVEO Stays';
  const replyTo = homes ? 'homes@naveohomes.com' : 'info@staynaveo.com';
  const subject = `Your inquiry to ${brand}`;
  const text = `Hello,\n\nThank you for contacting ${brand} about your property. Our team has received your inquiry and will review it. If you have any questions about your request, please reply to this email.\n\n${brand}`;
  if (body?.action === 'preview') return NextResponse.json({ to: lead.owner_email, subject, text });

  let sender: string;
  let resend: ReturnType<typeof getResendClient>;
  try {
    sender = getResendFrom(brand);
    resend = getResendClient();
  } catch (error) {
    console.error('Inquiry receipt email configuration error', error);
    return NextResponse.json({ error: 'Email is not configured.' }, { status: 503 });
  }

  const { error: reserveError } = await db.from('naveo_inquiry_receipts').insert({
    lead_id: leadId, organization_id: auth.actor.organizationId, recipient_email: lead.owner_email,
    requested_by: auth.actor.user.id,
  });
  if (reserveError) {
    if (reserveError.code === '23505') return NextResponse.json({ error: 'An acknowledgement was already requested for this lead. Check its delivery status before taking further action.' }, { status: 409 });
    console.error('Inquiry receipt reservation failed', reserveError);
    return NextResponse.json({ error: 'Could not record the acknowledgement request.' }, { status: 500 });
  }

  let messageId: string | null = null;
  let failure: string | null = null;
  try {
    const result = await resend.emails.send({
      from: sender, to: [lead.owner_email], replyTo, subject, text,
      html: `<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>`,
      tags: [{ name: 'kind', value: 'naveo_inquiry_receipt' }],
    }, { idempotencyKey: `naveo-inquiry-receipt/${leadId}` });
    messageId = result.data?.id ?? null;
    failure = result.error?.message ?? (messageId ? null : 'No provider message ID returned');
  } catch (error) {
    failure = error instanceof Error ? error.message : 'Email provider request failed';
  }
  const { error: saveError } = await db.from('naveo_inquiry_receipts').update({
    status: messageId ? 'sent' : 'failed', provider_message_id: messageId,
    error: failure?.slice(0, 300) ?? null, completed_at: new Date().toISOString(),
  }).eq('lead_id', leadId);
  if (saveError) {
    console.error('Inquiry receipt result could not be saved', saveError);
    return NextResponse.json({ error: 'Delivery status could not be recorded. Check the email provider before retrying.' }, { status: 500 });
  }
  if (!messageId) {
    console.error('Inquiry receipt delivery failed', failure);
    return NextResponse.json({ error: 'Delivery failed or is uncertain. Check the provider before retrying.' }, { status: 502 });
  }
  return NextResponse.json({ ok: true, messageId });
}
