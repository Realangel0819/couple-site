import { createClient } from '@supabase/supabase-js';

let client;

// 서버 전용 클라이언트 (service_role 키 → 브라우저에 절대 노출되지 않음)
export function db() {
  if (!client) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) {
      throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY 환경변수를 설정하세요.');
    }
    client = createClient(url, key, { auth: { persistSession: false } });
  }
  return client;
}
