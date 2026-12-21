'use client';
import { useEffect, useRef } from 'react';

export async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });
  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('로그인이 필요해요');
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || '문제가 생겼어요');
  return json;
}

// 화면이 보이는 동안 주기적으로 새로고침 + 앱으로 돌아오면 즉시 새로고침
// → 상대방이 기록한 내용이 몇 초 안에 내 화면에도 반영됨
export function usePolling(fn, interval = 5000) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => {
    const run = () => {
      if (document.visibilityState === 'visible') ref.current();
    };
    run();
    const t = setInterval(run, interval);
    document.addEventListener('visibilitychange', run);
    window.addEventListener('focus', run);
    return () => {
      clearInterval(t);
      document.removeEventListener('visibilitychange', run);
      window.removeEventListener('focus', run);
    };
  }, [interval]);
}
