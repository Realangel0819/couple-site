import { NextResponse } from 'next/server';
import { COOKIE_NAME, makeToken } from '@/lib/auth';

export async function POST(req) {
  const { password, remember = true } = await req.json().catch(() => ({}));
  if (!process.env.SITE_PASSWORD) {
    return NextResponse.json({ error: '서버에 SITE_PASSWORD가 설정되지 않았어요' }, { status: 500 });
  }
  if (password !== process.env.SITE_PASSWORD) {
    await new Promise((r) => setTimeout(r, 800)); // 무차별 대입 완화
    return NextResponse.json({ error: '비밀번호가 틀렸어요 🐧' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE_NAME, await makeToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
        // 자동 로그인: 1년 유지 / 체크 해제: 브라우저를 닫으면 로그아웃
    ...(remember ? { maxAge: 60 * 60 * 24 * 365 } : {}),
  });
  return res;
}
