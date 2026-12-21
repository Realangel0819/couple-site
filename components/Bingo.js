'use client';
import { useCallback, useMemo, useState } from 'react';
import { api, usePolling } from '@/lib/api';
import Modal from './Modal';
import Penguin from './Penguin';
import { goalYear } from '@/lib/year';

// 가로 5줄 + 세로 5줄 + 대각선 2줄
const LINES = [
  ...[0, 1, 2, 3, 4].map((r) => [0, 1, 2, 3, 4].map((c) => r * 5 + c)),
  ...[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3, 4].map((r) => r * 5 + c)),
  [0, 6, 12, 18, 24],
  [4, 8, 12, 16, 20],
];

export default function Bingo() {
  const [year, setYear] = useState(goalYear);
  const [cells, setCells] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editing, setEditing] = useState(null); // idx
  const [text, setText] = useState('');
  const [pending, setPending] = useState(0);

  const load = useCallback(async () => {
    if (pending > 0) return; // 저장 중일 땐 덮어쓰지 않기
    try {
      const data = await api(`/api/bingo?year=${year}`);
      if (data.year === year) setCells(data.cells);
    } catch {}
  }, [year, pending]);
  usePolling(load, 5000);

  const completed = useMemo(() => {
    if (!cells) return [];
    return LINES.filter((line) => line.every((i) => cells[i].done && cells[i].text));
  }, [cells]);
  const inLine = useMemo(() => new Set(completed.flat()), [completed]);
  const doneCount = cells ? cells.filter((c) => c.done).length : 0;

  const saveCell = async (idx, patch) => {
    const next = { ...cells[idx], ...patch };
    setCells((cs) => cs.map((c, i) => (i === idx ? next : c))); // 즉시 반영
    setPending((p) => p + 1);
    try {
      await api('/api/bingo', { method: 'PUT', body: { year, idx, text: next.text, done: next.done } });
    } catch (e) {
      alert(e.message);
    } finally {
      setPending((p) => p - 1);
    }
  };

  const onCell = (idx) => {
    const c = cells[idx];
    if (editMode || !c.text) {
      setText(c.text);
      setEditing(idx);
    } else {
      saveCell(idx, { done: !c.done });
    }
  };

  const submitText = (e) => {
    e.preventDefault();
    const t = text.trim();
    saveCell(editing, { text: t, done: t ? cells[editing].done : false });
    setEditing(null);
  };

  const changeYear = (d) => {
    setCells(null);
    setYear((y) => y + d);
  };

  return (
    <section>
      <div className="section-head">
        <div className="year-nav">
          <button className="icon-btn" onClick={() => changeYear(-1)} aria-label="이전 해">‹</button>
          <h2>🎯 {year} 새해 목표 빙고</h2>
          <button className="icon-btn" onClick={() => changeYear(1)} aria-label="다음 해">›</button>
        </div>
        <button className={`chip ${editMode ? 'active' : ''}`} onClick={() => setEditMode(!editMode)}>
          {editMode ? '✏️ 편집 중' : '✏️ 편집'}
        </button>
      </div>

      <p className="muted small">
        {editMode ? '칸을 눌러 목표를 적어요' : '달성한 목표를 눌러 체크해요 · 빈 칸은 눌러서 목표 입력'}
      </p>

      <div className="bingo-status">
        {completed.length > 0 ? (
          <div className="bingo-banner">
            <Penguin size={48} wave />
            <b>빙고 {completed.length}줄 완성! 🎉</b>
            <Penguin size={48} flip />
          </div>
        ) : (
          <span className="muted small">달성 {doneCount} / 25</span>
        )}
      </div>

      {!cells ? (
        <p className="muted center">불러오는 중… 🐧</p>
      ) : (
        <div className={`bingo-grid ${editMode ? 'editing' : ''}`}>
          {cells.map((c, i) => (
            <button
              key={i}
              className={`bingo-cell ${c.done ? 'done' : ''} ${inLine.has(i) ? 'line' : ''} ${!c.text ? 'blank' : ''}`}
              onClick={() => onCell(i)}
            >
              <span className="cell-text">{c.text || '＋'}</span>
              {c.done && <span className="stamp"><Penguin face size={22} /></span>}
            </button>
          ))}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={`목표 ${editing !== null ? editing + 1 : ''}번 칸`}>
        <form onSubmit={submitText} className="form">
          <label>
            목표
            <input autoFocus maxLength={100} placeholder="예) 같이 제주도 여행 가기" value={text} onChange={(e) => setText(e.target.value)} />
          </label>
          <div className="form-actions">
            {cells && editing !== null && cells[editing].text && (
              <button type="button" className="btn ghost danger" onClick={() => setText('')}>비우기</button>
            )}
            <button type="submit" className="btn primary">저장</button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
