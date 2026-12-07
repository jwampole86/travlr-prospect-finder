import { NextRequest, NextResponse } from 'next/server';
import { naveoSellerAccess } from '@/lib/seller/naveoAccess';
import { parseNaveoContact } from '@/lib/seller/naveoContact';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  const access = naveoSellerAccess(req.method, req.nextUrl.pathname, req.headers.get('x-naveo-key'));
  if (!access) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  const input = parseNaveoContact(await req.json().catch(() => null));
  if (!input) return NextResponse.json({ error: 'invalid contact submission' }, { status: 400 });
  const { error } = await getSupabaseAdmin().rpc('record_naveo_contact', {
    p_org: access.organizationId, p_brand: input.brand, p_submission: input.submissionId,
    p_email: input.email, p_name: input.name, p_source: input.source,
    p_interest: input.interest, p_consent_text: input.consentText,
  });
  if (error) {
    console.error('NAVEO contact intake failed', error);
    if (error.code === '23505') {
      return NextResponse.json({ error: 'submission id already used for a different request' }, { status: 409 });
    }
    return NextResponse.json({ error: 'contact could not be saved' }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
