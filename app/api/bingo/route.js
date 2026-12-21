import { NextResponse } from 'next/server';
import { db } from '@/lib/supabase';
import { goalYear } from '@/lib/year';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const year = parseInt(req.nextUrl.searchParams.get('year'), 10) || goalYear();
  const { data, error } = await db().from('bingo_cells').select('idx,text,done').eq('year', year);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const cells = Array.from({ length: 25 }, (_, i) => ({ idx: i, text: '', done: false }));
  for (const c of data) cells[c.idx] = c;
  return NextResponse.json({ year, cells });
}

// 한 칸씩 저장 (두 사람이 동시에 다른 칸을 수정해도 충돌 없음)
export async function PUT(req) {
  const body = await req.json().catch(() => ({}));
  const year = parseInt(body.year, 10);
  const idx = parseInt(body.idx, 10);
  if (!year || !(idx >= 0 && idx <= 24)) {
    return NextResponse.json({ error: '잘못된 요청' }, { status: 400 });
  }
  const row = {
    year,
    idx,
    text: String(body.text ?? '').trim().slice(0, 100),
    done: Boolean(body.done) && String(body.text ?? '').trim() !== '',
    updated_at: new Date().toISOString(),
  };
  const { data, error } = await db().from('bingo_cells').upsert(row).select('idx,text,done').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
