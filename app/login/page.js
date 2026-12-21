'use client';
import { useState } from 'react';
import { PenguinCouple } from '@/components/Penguin';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password, remember }),
    });
    if (res.ok) {
      window.location.href = '/';
    } else {
      const j = await res.json().catch(() => ({}));
      setError(j.error || '로그인 실패');
      setLoading(false);
    }
  };

  return (
    <main className="login-wrap">
      <form className="login-card" onSubmit={submit}>
        <PenguinCouple size={110} />
        <h1>우리의 펭규 다이어리</h1>
        <p className="muted">둘만 아는 비밀번호를 입력해주세요 🔐</p>
        <input
          type="password"
          autoFocus
          placeholder="비밀번호"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <label className="remember">
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          자동 로그인 <span className="muted small">(공용 기기에서는 해제)</span>
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn primary block" disabled={loading || !password}>
          {loading ? '확인 중…' : '들어가기 💕'}
        </button>
      </form>
    </main>
  );
}