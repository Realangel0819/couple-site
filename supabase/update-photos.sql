-- 이미 schema.sql 을 실행한 경우, 사진 기능을 위해 이것만 추가로 실행하세요.
alter table public.dates add column if not exists photos text[] not null default '{}';

-- 비공개 사진 저장소 (없으면 첫 업로드 때 자동으로도 만들어져요)
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;
