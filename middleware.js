import { NextResponse } from 'next/server';
import { COOKIE_NAME, isValidToken } from './lib/auth';

export async function middleware(req) {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (await isValidToken(token)) return NextResponse.next();

  if (req.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: '비밀번호가 필요해요' }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = '';
  return NextResponse.redirect(url);
}

export const config = {
  // 로그인 페이지/로그인 API/정적 파일은 제외
  matcher: ['/((?!login|api/login|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|penguin).*)'],
};
