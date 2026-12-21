import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { clean } from '@/lib/validate';

export async function PUT(req, { params }) {
  const { id } = await params;
  const { data, error: vErr } = clean(await req.json().catch(() => ({})));
  if (vErr) return NextResponse.json({ error: vErr }, { status: 400 });
  const { data: row, error } = await db()
    .from('dates')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(row);
}

export async function DELETE(_req, { params }) {
  const { id } = await params;
  const { error } = await db().from('dates').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
