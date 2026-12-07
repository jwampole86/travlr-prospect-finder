import { NextRequest, NextResponse } from 'next/server';
import { requireAdminActor } from '@/lib/auth/apiAuthorization';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const auth = await requireAdminActor(req);
  if (!auth.actor) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!auth.actor.organizationId) return NextResponse.json({ error: 'An organization is required.' }, { status: 403 });
  const brand = req.nextUrl.searchParams.get('brand');
  if (brand !== 'homes' && brand !== 'stays') return NextResponse.json({ error: 'Choose a NAVEO audience.' }, { status: 400 });
  const { data, error } = await getSupabaseAdmin().from('naveo_contacts')
    .select('id,email,name,marketing_status,created_at')
    .eq('organization_id', auth.actor.organizationId).eq('brand', brand)
    .order('created_at', { ascending: false }).limit(100);
  if (error) {
    console.error('NAVEO audience lookup failed', error);
    return NextResponse.json({ error: 'Could not load the NAVEO audience.' }, { status: 500 });
  }
  return NextResponse.json({ contacts: data, limit: 100 }, { headers: { 'Cache-Control': 'no-store' } });
}
