-- Supabase 대시보드 → SQL Editor 에 붙여넣고 Run 하세요.

-- 1) 데이트 기록
create table if not exists public.dates (
  id          uuid primary key default gen_random_uuid(),
  date        date not null,
  place       text not null default '',
  activity    text not null default '',
  memo        text not null default '',
  photos      text[] not null default '{}',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index if not exists dates_date_idx on public.dates (date desc);

-- 2) 새해 목표 빙고 (연도별 25칸)
create table if not exists public.bingo_cells (
  year        int  not null,
  idx         int  not null check (idx between 0 and 24),
  text        text not null default '',
  done        boolean not null default false,
  updated_at  timestamptz not null default now(),
  primary key (year, idx)
);

-- 3) 보안: RLS 를 켜고 정책을 만들지 않음
--    → 공개(anon) 키로는 아무것도 못 읽고/쓰고,
--      서버(Vercel)에서 service_role 키로만 접근 가능
alter table public.dates       enable row level security;
alter table public.bingo_cells enable row level security;

-- 4) 대화 (둘이 나누는 메시지 + 펭귄 AI 답변)
create table if not exists public.messages (
  id          bigint generated always as identity primary key,
  author      text not null,                 -- 이름 또는 '펭귄'
  role        text not null default 'user' check (role in ('user','assistant')),
  content     text not null,
  created_at  timestamptz not null default now()
);
create index if not exists messages_created_idx on public.messages (created_at desc);
alter table public.messages enable row level security;

-- 5) 데이트 사진 저장소 (비공개)
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;
