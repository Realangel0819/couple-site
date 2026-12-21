'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, usePolling } from '@/lib/api';
import { uploadPhoto, photoUrl } from '@/lib/photo';
import Modal from './Modal';
import Penguin from './Penguin';

const pad = (n) => String(n).padStart(2, '0');
const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => ymd(new Date());
const EMPTY = { date: '', place: '', activity: '', memo: '', photos: [] };
const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

function formatDate(s) {
  const [y, m, d] = s.split('-').map(Number);
  return { month: `${y}년 ${m}월`, day: d, week: WEEK[new Date(y, m - 1, d).getDay()], label: `${m}월 ${d}일` };
}

export default function DateLog() {
  const [items, setItems] = useState(null);
  const [view, setView] = useState('calendar');
  useEffect(() => {
    if (localStorage.getItem('couple_date_view') === 'list') setView('list');
  }, []);
  const [order, setOrder] = useState('desc');
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  const [editing, setEditing] = useState(null); // null | 'new' | item
  const [dayPick, setDayPick] = useState(null); // 같은 날 기록이 여러 개일 때
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(0);
  const [viewer, setViewer] = useState(null); // 크게 볼 사진 id
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setItems(await api('/api/dates'));
      setError('');
    } catch (e) {
      setError(e.message);
    }
  }, []);
  usePolling(load, 5000);

  const switchView = (v) => {
    setView(v);
    localStorage.setItem('couple_date_view', v);
  };

  const byDate = useMemo(() => {
    const map = {};
    for (const it of items || []) (map[it.date] ||= []).push(it);
    return map;
  }, [items]);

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

  // ---------- 열기/닫기 ----------
  const openNew = (date = today()) => {
    setDayPick(null);
    setForm({ ...EMPTY, date });
    setEditing('new');
  };
  const openEdit = (it) => {
    setDayPick(null);
    setForm({ date: it.date, place: it.place, activity: it.activity, memo: it.memo, photos: it.photos || [] });
    setEditing(it);
  };
  const close = () => setEditing(null);

  const onDay = (date) => {
    const list = byDate[date] || [];
    if (list.length === 0) openNew(date);
    else if (list.length === 1) openEdit(list[0]);
    else setDayPick(date);
  };

  // ---------- 저장/삭제 ----------
  const save = async (e) => {
    e.preventDefault();
    if (uploading) return alert('사진 올리는 중이에요. 잠시만요 🐧');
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
    if (!confirm('이 데이트 기록을 지울까요? 사진도 함께 지워져요 🥺')) return;
    try {
      await api(`/api/dates/${editing.id}`, { method: 'DELETE' });
      close();
      await load();
    } catch (err) {
      alert(err.message);
    }
  };

  const addPhotos = async (e) => {
    const files = [...e.target.files].slice(0, 10 - form.photos.length);
    e.target.value = '';
    for (const file of files) {
      setUploading((n) => n + 1);
      try {
        const id = await uploadPhoto(file);
        setForm((f) => ({ ...f, photos: [...f.photos, id] }));
      } catch (err) {
        alert(err.message);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };
  const removePhoto = (id) => setForm((f) => ({ ...f, photos: f.photos.filter((p) => p !== id) }));

  // ---------- 달력 ----------
  const calendarDays = useMemo(() => {
    const first = new Date(month);
    const start = new Date(first);
    start.setDate(1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    }).filter((d, i) => i < 35 || d.getMonth() === month.getMonth());
  }, [month]);
  const monthCount = (items || []).filter((it) => it.date.startsWith(`${month.getFullYear()}-${pad(month.getMonth() + 1)}`)).length;
  const moveMonth = (n) => setMonth((m) => new Date(m.getFullYear(), m.getMonth() + n, 1));

  return (
    <section>
      <div className="section-head">
        <h2>📸 데이트 기록 {items && <small>{items.length}번</small>}</h2>
        <div className="seg">
          <button className={view === 'calendar' ? 'on' : ''} onClick={() => switchView('calendar')}>📅 달력</button>
          <button className={view === 'list' ? 'on' : ''} onClick={() => switchView('list')}>📋 목록</button>
        </div>
      </div>

      {error && <p className="error">{error}</p>}
      {!items && !error && <p className="muted center">불러오는 중… 🐧</p>}

      {items && view === 'calendar' && (
        <div className="calendar">
          <div className="cal-head">
            <button className="icon-btn" onClick={() => moveMonth(-1)} aria-label="이전 달">‹</button>
            <div className="cal-title">
              <b>{month.getFullYear()}년 {month.getMonth() + 1}월</b>
              <span className="muted small">{monthCount ? `데이트 ${monthCount}번 💕` : ''}</span>
            </div>
            <button className="icon-btn" onClick={() => moveMonth(1)} aria-label="다음 달">›</button>
          </div>
          <div className="cal-grid">
            {WEEK.map((w, i) => (
              <div key={w} className={`cal-week ${i === 0 ? 'sun' : ''} ${i === 6 ? 'sat' : ''}`}>{w}</div>
            ))}
            {calendarDays.map((d) => {
              const key = ymd(d);
              const list = byDate[key] || [];
              const photo = list.flatMap((it) => it.photos || [])[0];
              const outside = d.getMonth() !== month.getMonth();
              return (
                <button
                  key={key}
                  className={`cal-day ${outside ? 'outside' : ''} ${key === today() ? 'today' : ''} ${list.length ? 'has' : ''} ${photo ? 'photo' : ''}`}
                  style={photo ? { backgroundImage: `url(${photoUrl(photo, true)})` } : undefined}
                  onClick={() => onDay(key)}
                >
                  <span className="num">{d.getDate()}</span>
                  {list.length > 0 && !photo && <span className="heart">💗</span>}
                  {list.length > 1 && <span className="count">{list.length}</span>}
                </button>
              );
            })}
          </div>
          <p className="muted small center">날짜를 눌러 기록을 남기거나 사진을 올려요 📷</p>
        </div>
      )}

      {items && view === 'list' && (
        <>
          <div className="list-tools">
            <button className="chip" onClick={() => setOrder(order === 'desc' ? 'asc' : 'desc')}>
              {order === 'desc' ? '최신순 ↓' : '오래된순 ↑'}
            </button>
          </div>
          {items.length === 0 && (
            <div className="empty">
              <Penguin size={110} wave />
              <p>아직 기록이 없어요.<br />첫 데이트를 기록해볼까요?</p>
            </div>
          )}
          {grouped.map((g) => (
            <div key={g.month} className="month-group">
              <h3 className="month-title">{g.month}</h3>
              <ul className="timeline">
                {g.list.map((it) => (
                  <DateCard key={it.id} it={it} onClick={() => openEdit(it)} />
                ))}
              </ul>
            </div>
          ))}
        </>
      )}

      <button className="fab" onClick={() => openNew()} aria-label="데이트 기록 추가">＋</button>

      {/* 같은 날 기록이 여러 개 */}
      <Modal open={!!dayPick} onClose={() => setDayPick(null)} title={dayPick ? `${formatDate(dayPick).label}의 데이트` : ''}>
        <ul className="timeline" style={{ marginTop: 12 }}>
          {(byDate[dayPick] || []).map((it) => (
            <DateCard key={it.id} it={it} onClick={() => openEdit(it)} />
          ))}
        </ul>
        <div className="form-actions">
          <button className="btn primary" onClick={() => openNew(dayPick)}>＋ 이 날 기록 추가</button>
        </div>
      </Modal>

      {/* 추가/수정 */}
      <Modal open={!!editing} onClose={close} title={editing === 'new' ? '새 데이트 기록 💕' : '데이트 기록'}>
        <form onSubmit={save} className="form">
          <label>
            날짜
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </label>

          <div className="photo-field">
            <span>사진 <small className="muted">({form.photos.length}/10)</small></span>
            <div className="photo-row">
              {form.photos.map((id) => (
                <div key={id} className="photo-thumb">
                  <img src={photoUrl(id, true)} alt="" onClick={() => setViewer(id)} />
                  <button type="button" onClick={() => removePhoto(id)} aria-label="사진 빼기">✕</button>
                </div>
              ))}
              {Array.from({ length: uploading }, (_, i) => (
                <div key={`u${i}`} className="photo-thumb loading"><Penguin face size={36} className="penguin-wave" /></div>
              ))}
              {form.photos.length + uploading < 10 && (
                <label className="photo-add">
                  <input type="file" accept="image/*" multiple onChange={addPhotos} hidden />
                  <span>📷<br />추가</span>
                </label>
              )}
            </div>
          </div>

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
            <button type="submit" className="btn primary" disabled={saving || uploading > 0}>
              {uploading ? '사진 올리는 중…' : saving ? '저장 중…' : '저장'}
            </button>
          </div>
        </form>
      </Modal>

      {/* 사진 크게 보기 */}
      {viewer && (
        <div className="viewer" onClick={() => setViewer(null)}>
          <img src={photoUrl(viewer)} alt="" />
        </div>
      )}
    </section>
  );
}

function DateCard({ it, onClick }) {
  const f = formatDate(it.date);
  const photos = it.photos || [];
  return (
    <li className="date-card" onClick={onClick}>
      <div className="date-badge">
        <b>{f.day}</b>
        <span>{f.week}</span>
      </div>
      <div className="date-body">
        {it.place && <p className="place">📍 {it.place}</p>}
        {it.activity && <p className="activity">{it.activity}</p>}
        {it.memo && <p className="memo">💌 {it.memo}</p>}
        {photos.length > 0 && (
          <div className="card-photos">
            {photos.slice(0, 4).map((id) => (
              <img key={id} src={photoUrl(id, true)} alt="" loading="lazy" />
            ))}
            {photos.length > 4 && <span className="more">+{photos.length - 4}</span>}
          </div>
        )}
      </div>
    </li>
  );
}
