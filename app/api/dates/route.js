import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { clean } from '@/lib/validate';

export const dynamic = 'force-dynamic';

export async function GET() {
  const { data, error } = await db()
    .from('dates')
    .select('*')
    .order('date', { ascending: false })
    .order('created_at', { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req) {
  const { data, error: vErr } = clean(await req.json().catch(() => ({})));
  if (vErr) return NextResponse.json({ error: vErr }, { status: 400 });
  const { data: row, error } = await db().from('dates').insert(data).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(row);
}
