import { PHOTO_ID } from './supabase';

export function clean(body) {
  const s = (v, max) => String(v ?? '').trim().slice(0, max);
  const date = s(body.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: '날짜를 입력해주세요' };
  const photos = (Array.isArray(body.photos) ? body.photos : [])
    .filter((p) => typeof p === 'string' && PHOTO_ID.test(p))
    .slice(0, 10);
  return {
    data: {
      date,
      place: s(body.place, 200),
      activity: s(body.activity, 1000),
      memo: s(body.memo, 3000),
      photos,
    },
  };
}
