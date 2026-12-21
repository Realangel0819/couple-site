export function clean(body) {
  const s = (v, max) => String(v ?? '').trim().slice(0, max);
  const date = s(body.date, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: '날짜를 입력해주세요' };
  return {
    data: {
      date,
      place: s(body.place, 200),
      activity: s(body.activity, 1000),
      memo: s(body.memo, 3000),
    },
  };
}
