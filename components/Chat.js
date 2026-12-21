'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, usePolling } from '@/lib/api';
import Penguin from './Penguin';

const NAME_A = process.env.NEXT_PUBLIC_NAME_A || '펭이';
const NAME_B = process.env.NEXT_PUBLIC_NAME_B || '귄이';

function timeLabel(s) {
  const d = new Date(s);
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

export default function Chat() {
  const [me, setMe] = useState('');
  const [messages, setMessages] = useState(null);
  const [aiEnabled, setAiEnabled] = useState(false);
  const [askAI, setAskAI] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const bottom = useRef(null);
  const lastCount = useRef(0);

  useEffect(() => setMe(localStorage.getItem('couple_me') || ''), []);
  const pickMe = (n) => {
    localStorage.setItem('couple_me', n);
    setMe(n);
  };

  const load = useCallback(async () => {
    try {
      const data = await api('/api/chat');
      setMessages(data.messages);
      setAiEnabled(data.aiEnabled);
    } catch {}
  }, []);
  usePolling(load, 4000);

  useEffect(() => {
    if (messages && messages.length !== lastCount.current) {
      lastCount.current = messages.length;
      bottom.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    setText('');
    setMessages((m) => [...(m || []), { id: `tmp-${Date.now()}`, author: me, role: 'user', content, created_at: new Date().toISOString() }]);
    try {
      await api('/api/chat', { method: 'POST', body: { author: me, content, askAI: askAI && aiEnabled } });
    } catch (err) {
      alert(err.message);
    } finally {
      setSending(false);
      load();
    }
  };

  if (!me) {
    return (
      <section className="empty">
        <Penguin size={90} wave />
        <p>이 기기에서 쓰는 사람은 누구인가요?</p>
        <div className="row">
          <button className="btn primary" onClick={() => pickMe(NAME_A)}>{NAME_A}</button>
          <button className="btn pink" onClick={() => pickMe(NAME_B)}>{NAME_B}</button>
        </div>
      </section>
    );
  }

  return (
    <section className="chat">
      <div className="section-head">
        <h2>💬 우리 대화</h2>
        <button className="chip" onClick={() => pickMe(me === NAME_A ? NAME_B : NAME_A)}>나: {me} ⇄</button>
      </div>

      <div className="chat-list">
        {!messages && <p className="muted center">불러오는 중… 🐧</p>}
        {messages && messages.length === 0 && (
          <div className="empty">
            <Penguin size={80} />
            <p>첫 메시지를 남겨보세요!{aiEnabled && <><br />펭귄에게 데이트 코스를 물어봐도 좋아요 🐧</>}</p>
          </div>
        )}
        {messages?.map((m) => {
          const mine = m.role === 'user' && m.author === me;
          const bot = m.role === 'assistant';
          return (
            <div key={m.id} className={`msg ${mine ? 'mine' : ''} ${bot ? 'bot' : ''}`}>
              {!mine && (
                <div className="msg-avatar">{bot ? <Penguin size={34} scarf="#bde0fe" /> : <span>{m.author.slice(0, 1)}</span>}</div>
              )}
              <div className="msg-col">
                {!mine && <span className="msg-author">{m.author}</span>}
                <div className="bubble">{m.content}</div>
                <span className="msg-time">{timeLabel(m.created_at)}</span>
              </div>
            </div>
          );
        })}
        {sending && askAI && aiEnabled && (
          <div className="msg bot">
            <div className="msg-avatar"><Penguin size={34} scarf="#bde0fe" wave /></div>
            <div className="msg-col"><div className="bubble typing">펭귄이 생각 중… 🐧💭</div></div>
          </div>
        )}
        <div ref={bottom} />
      </div>

      <form className="chat-input" onSubmit={send}>
        {aiEnabled && (
          <label className={`ai-toggle ${askAI ? 'on' : ''}`}>
            <input type="checkbox" checked={askAI} onChange={(e) => setAskAI(e.target.checked)} />
            🐧 펭귄에게 물어보기
          </label>
        )}
        <div className="chat-row">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={askAI ? '펭귄에게 질문해요 (예: 이번 주말 데이트 추천!)' : '메시지를 입력하세요'}
            maxLength={2000}
          />
          <button className="btn primary" disabled={sending || !text.trim()}>전송</button>
        </div>
      </form>
    </section>
  );
}
