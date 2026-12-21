import { NextResponse } from 'next/server';
import { db, BUCKET, PHOTO_ID } from '@/lib/supabase';

// 사진 보기 (비밀번호 쿠키가 있어야 middleware 를 통과함)
// /api/photos/<id>      → 원본
// /api/photos/<id>?t=1  → 썸네일
export async function GET(req, { params }) {
  const { id } = await params;
  if (!PHOTO_ID.test(id)) return new NextResponse('not found', { status: 404 });
  const thumb = req.nextUrl.searchParams.get('t') === '1';
  const { data, error } = await db().storage.from(BUCKET).download(`${id}${thumb ? '_t' : ''}.jpg`);
  if (error || !data) return new NextResponse('not found', { status: 404 });
  return new NextResponse(data, {
    headers: {
      'Content-Type': 'image/jpeg',
      // 사진 id 는 바뀌지 않으므로 브라우저에 오래 저장
      'Cache-Control': 'private, max-age=31536000, immutable',
    },
  });
}
