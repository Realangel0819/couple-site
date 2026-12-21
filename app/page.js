'use client';
import { useEffect, useState } from 'react';
import { PenguinCouple } from '@/components/Penguin';
import DateLog from '@/components/DateLog';
import Bingo from '@/components/Bingo';
import Chat from '@/components/Chat';

const TABS = [
  { key: 'dates', label: '데이트', icon: '📸' },
  { key: 'bingo', label: '빙고', icon: '🎯' },
  { key: 'chat', label: '대화', icon: '💬' },
];

function dDay() {
  const start = process.env.NEXT_PUBLIC_COUPLE_START;
  if (!start) return null;
  const [y, m, d] = start.split('-').map(Number);
  const s = new Date(y, m - 1, d);
  const now = new Date();
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.floor((t - s) / 86400000) + 1;
}

export default function Home() {
  const [tab, setTab] = useState('dates');
  const [days, setDays] = useState(null);

  useEffect(() => {
    setDays(dDay());
    const saved = localStorage.getItem('couple_tab');
    if (TABS.some((t) => t.key === saved)) setTab(saved);
  }, []);
  const choose = (k) => {
    setTab(k);
    localStorage.setItem('couple_tab', k);
    window.scrollTo({ top: 0 });
  };

  const logout = async () => {
    if (!confirm('로그아웃할까요?')) return;
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login';
  };

  const a = process.env.NEXT_PUBLIC_NAME_A;
  const b = process.env.NEXT_PUBLIC_NAME_B;

  return (
    <div className="app">
      <header className="hero">
        <button className="logout" onClick={logout} aria-label="로그아웃">🚪</button>
        <PenguinCouple size={64} />
        <h1>{a && b ? `${a} 💕 ${b}` : '우리의 펭귄 다이어리'}</h1>
        {days !== null && days > 0 && <p className="dday">함께한 지 <b>{days.toLocaleString()}</b>일째</p>}
      </header>

      <nav className="tabs">
        {TABS.map((t) => (
          <button key={t.key} className={tab === t.key ? 'active' : ''} onClick={() => choose(t.key)}>
            <span>{t.icon}</span> {t.label}
          </button>
        ))}
      </nav>

      <main className="content">
        {tab === 'dates' && <DateLog />}
        {tab === 'bingo' && <Bingo />}
        {tab === 'chat' && <Chat />}
      </main>
    </div>
  );
}
