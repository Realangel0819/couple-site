'use client';
import { useCallback, useMemo, useState } from 'react';
import { api, usePolling } from '@/lib/api';
import Modal from './Modal';
import Penguin from './Penguin';

const today = () => {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const EMPTY = { date: '', place: '', activity: '', memo: '' };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

function formatDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  const w = WEEK[new Date(y, m - 1, d).getDay()];
  return { month: `${y}년 ${m}월`, day: d, week: w };
}

export default function DateLog() {
  const [items, setItems] = useState(null);
  const [order, setOrder] = useState('desc');
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await api('/api/dates'));
    } catch (e) {
      setError(e.message);
    }
  }, []);
  usePolling(load, 5000);

  const grouped = useMemo(() => {
    if (!items) return [];
    const sorted = [...items].sort((a, b) =>
      order === 'desc' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date)
    );
    const groups = [];
    for (const it of sorted) {
      const { month } = formatDate(it.date);
      if (!groups.length || groups[groups.length - 1].month !== month) groups.push({ month, list: [] });
      groups[groups.length - 1].list.push(it);
    }
    return groups;
  }, [items, order]);

  const openNew = () => {
    setForm({ ...EMPTY, date: today() });
    setEditing('new');
  };
  const openEdit = (it) => {
    setForm({ date: it.date, place: it.place, activity: it.activity, memo: it.memo });
    setEditing(it);
  };
  const close = () => setEditing(null);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing === 'new') await api('/api/dates', { method: 'POST', body: form });
      else await api(`/api/dates/${editing.id}`, { method: 'PUT', body: form });
      close();
      await load();
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!confirm('이 데이트 기록을 지울까요? 🥺')) return;
    try {
      await api(`/api/dates/${editing.id}`, { method: 'DELETE' });
      close();
      await load();
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <section>
      <div className="section-head">
        <h2>📸 우리의 데이트 기록 {items && <small>{items.length}번</small>}</h2>
        <button className="chip" onClick={() => setOrder(order === 'desc' ? 'asc' : 'desc')}>
          {order === 'desc' ? '최신순 ↓' : '오래된순 ↑'}
        </button>
      </div>

      {error && <p className="error">{error}</p>}
      {!items && !error && <p className="muted center">불러오는 중… 🐧</p>}
      {items && items.length === 0 && (
        <div className="empty">
          <Penguin size={90} wave />
          <p>아직 기록이 없어요.<br />첫 데이트를 기록해볼까요?</p>
        </div>
      )}

      {grouped.map((g) => (
        <div key={g.month} className="month-group">
          <h3 className="month-title">{g.month}</h3>
          <ul className="timeline">
            {g.list.map((it) => {
              const f = formatDate(it.date);
              return (
                <li key={it.id} className="date-card" onClick={() => openEdit(it)}>
                  <div className="date-badge">
                    <b>{f.day}</b>
                    <span>{f.week}</span>
                  </div>
                  <div className="date-body">
                    {it.place && <p className="place">📍 {it.place}</p>}
                    {it.activity && <p className="activity">{it.activity}</p>}
                    {it.memo && <p className="memo">💌 {it.memo}</p>}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <button className="fab" onClick={openNew} aria-label="데이트 기록 추가">＋</button>

      <Modal open={!!editing} onClose={close} title={editing === 'new' ? '새 데이트 기록 💕' : '데이트 기록 수정'}>
        <form onSubmit={save} className="form">
          <label>
            날짜
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </label>
          <label>
            장소
            <input placeholder="예) 성수동 카페" value={form.place} onChange={(e) => setForm({ ...form, place: e.target.value })} />
          </label>
          <label>
            한 일
            <textarea rows={2} placeholder="예) 브런치 먹고 전시회 구경" value={form.activity} onChange={(e) => setForm({ ...form, activity: e.target.value })} />
          </label>
          <label>
            메모
            <textarea rows={3} placeholder="오늘의 한 줄 💭" value={form.memo} onChange={(e) => setForm({ ...form, memo: e.target.value })} />
          </label>
          <div className="form-actions">
            {editing !== 'new' && editing && (
              <button type="button" className="btn ghost danger" onClick={remove}>삭제</button>
            )}
            <button type="submit" className="btn primary" disabled={saving}>{saving ? '저장 중…' : '저장'}</button>
          </div>
        </form>
      </Modal>
    </section>
  );
}
