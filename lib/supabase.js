import { createClient } from '@supabase/supabase-js';

let client;

// 서버 전용 클라이언트 (service_role 키 → 브라우저에 절대 노출되지 않음)
export function db() {
  if (!client) {
    // 주소 끝에 / 나 /rest/v1 이 붙어 있어도 동작하도록 정리
    const url = (process.env.SUPABASE_URL || '')
      .trim()
      .replace(/\/+$/, '')
      .replace(/\/rest\/v1$/, '');
    const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
    if (!url || !key) {
      throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 환경변수를 설정하세요.');
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}

export const BUCKET = 'photos';
export const PHOTO_ID = /^[0-9a-f-]{36}$/;
export const photoFiles = (id) => [`${id}.jpg`, `${id}_t.jpg`];
