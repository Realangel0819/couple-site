// 12월이면 다음 해 목표를 기본으로 (2026년 12월 → 2027 빙고)
export function goalYear(now = new Date()) {
  return now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
}
