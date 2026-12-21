import { NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { db } from '@/lib/supabase';
import { goalYear } from '@/lib/year';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function GET() {
  const { data, error } = await db()
    .from('messages')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ messages: data.reverse(), aiEnabled: Boolean(process.env.ANTHROPIC_API_KEY) });
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const author = String(body.author ?? '').trim().slice(0, 30) || '익명';
  const content = String(body.content ?? '').trim().slice(0, 2000);
  if (!content) return NextResponse.json({ error: '메시지를 입력해주세요' }, { status: 400 });

  const supa = db();
  const { error } = await supa.from('messages').insert({ author, role: 'user', content });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (body.askAI) {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY가 설정되지 않아 펭귄이 대답할 수 없어요' }, { status: 400 });
    }
    try {
      const reply = await askPenguin(supa);
      await supa.from('messages').insert({ author: '펭귄', role: 'assistant', content: reply });
    } catch (e) {
      return NextResponse.json({ error: `펭귄이 대답하지 못했어요: ${e.message}` }, { status: 502 });
    }
  }
  return NextResponse.json({ ok: true });
}

async function askPenguin(supa) {
  const year = goalYear();
  const [msgs, dates, bingo] = await Promise.all([
    supa.from('messages').select('author,role,content').order('created_at', { ascending: false }).limit(20),
    supa.from('dates').select('date,place,activity').order('date', { ascending: false }).limit(15),
    supa.from('bingo_cells').select('text,done').eq('year', year),
  ]);

  const dateText = (dates.data || [])
    .map((d) => `- ${d.date} ${d.place} : ${d.activity}`)
    .join('\n') || '(아직 없음)';
  const bingoText = (bingo.data || [])
    .filter((c) => c.text)
    .map((c) => `- ${c.done ? '✅' : '⬜'} ${c.text}`)
    .join('\n') || '(아직 없음)';

  const system = `너는 커플 다이어리 사이트에 사는 귀여운 펭귄 "펭귄"이야.
두 사람(${process.env.NEXT_PUBLIC_NAME_A || 'A'}, ${process.env.NEXT_PUBLIC_NAME_B || 'B'})과 대화해.
항상 한국어로, 다정하고 귀엽게(가끔 🐧 이모지, 말끝에 '~펭' 정도), 너무 길지 않게 답해.
데이트 코스 추천, 기념일 아이디어, 빙고 목표 응원, 고민 상담 등을 도와줘.

[최근 데이트 기록]
${dateText}

[${year}년 빙고 목표]
${bingoText}`;

  // 대화 기록 (첫 메시지는 user여야 하므로 앞쪽 assistant 메시지는 제외)
  const history = (msgs.data || []).reverse().map((m) => ({
    role: m.role,
    content: m.role === 'user' ? `${m.author}: ${m.content}` : m.content,
  }));
  while (history.length && history[0].role !== 'user') history.shift();

  const client = new Anthropic(); // ANTHROPIC_API_KEY 환경변수 사용
  const response = await client.beta.messages.create({
    model: process.env.ANTHROPIC_MODEL || 'claude-opus-5-5',
    max_tokens: 16000,
    output_config: { effort: 'low' }, // 가벼운 대화용
    // 안전 필터에 걸리면 서버가 자동으로 다른 모델로 재시도
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system,
    messages: history,
  });

  if (response.stop_reason === 'refusal') {
    return '음… 그건 펭귄이 대답하기 어려운 질문이에요 🐧💦';
  }
  const text = response.content
    .filter((b) => b.type === 'text')
    .map((b) => b.text)
    .join('')
    .trim();
  return text || '...펭?';
}
