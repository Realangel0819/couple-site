import { NextResponse } from 'next/server';
import { db, BUCKET } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

const MAX = 4 * 1024 * 1024; // Vercel 요청 한도(4.5MB) 이하

// 사진 업로드: 브라우저에서 미리 줄인 원본(file) + 썸네일(thumb)
export async function POST(req) {
  const form = await req.formData().catch(() => null);
  const file = form?.get('file');
  const thumb = form?.get('thumb');
  if (!file || !thumb || typeof file === 'string' || typeof thumb === 'string') {
    return NextResponse.json({ error: '사진이 없어요' }, { status: 400 });
  }
  if (file.size > MAX || thumb.size > MAX) {
    return NextResponse.json({ error: '사진이 너무 커요' }, { status: 400 });
  }

  const id = crypto.randomUUID();
  const storage = db().storage;

  const upload = async () => {
    const opts = { contentType: 'image/jpeg', upsert: false };
    const a = await storage.from(BUCKET).upload(`${id}.jpg`, await file.arrayBuffer(), opts);
    if (a.error) return a.error;
    const b = await storage.from(BUCKET).upload(`${id}_t.jpg`, await thumb.arrayBuffer(), opts);
    return b.error;
  };

  let error = await upload();
  if (error && /bucket not found/i.test(error.message)) {
    // 처음 한 번: 비공개 사진 버킷 자동 생성
    await storage.createBucket(BUCKET, { public: false });
    error = await upload();
  }
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ id });
}
