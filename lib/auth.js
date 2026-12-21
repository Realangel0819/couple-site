// Edge(middleware)와 Node(API) 양쪽에서 동작하는 Web Crypto 사용
export const COOKIE_NAME = 'couple_auth';

export async function makeToken() {
  const password = process.env.SITE_PASSWORD || '';
  const secret = process.env.AUTH_SECRET || '';
  const data = new TextEncoder().encode(`${password}::${secret}`);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function isValidToken(token) {
  if (!token || !process.env.SITE_PASSWORD) return false;
  return token === (await makeToken());
}
