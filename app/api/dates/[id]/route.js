import { NextResponse } from 'next/server';
import { db, BUCKET, photoFiles } from '@/lib/supabase';
import { clean } from '@/lib/validate';

async function removePhotos(ids) {
  if (ids.length) await db().storage.from(BUCKET).remove(ids.flatMap(photoFiles));
}

export async function PUT(req, { params }) {
  const { id } = await params;
  const { data, error: vErr } = clean(await req.json().catch(() => ({})));
  if (vErr) return NextResponse.json({ error: vErr }, { status: 400 });

  const { data: old } = await db().from('dates').select('photos').eq('id', id).single();
  const { data: row, error } = await db()
    .from('dates')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 기록에서 뺀 사진은 저장소에서도 삭제
  await removePhotos((old?.photos || []).filter((p) => !data.photos.includes(p)));
  return NextResponse.json(row);
}

export async function DELETE(_req, { params }) {
  const { id } = await params;
  const { data: old } = await db().from('dates').select('photos').eq('id', id).single();
  const { error } = await db().from('dates').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await removePhotos(old?.photos || []);
  return NextResponse.json({ ok: true });
}
