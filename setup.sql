-- Supabase SQL Editor에서 실행하세요
-- 1. contacts 테이블 생성
create table if not exists contacts (
  id         uuid        primary key default gen_random_uuid(),
  name       text        not null,
  phone      text        not null,
  memo       text,
  created_at timestamptz default now()
);

-- 2. Row Level Security 활성화
alter table contacts enable row level security;

-- 3. 로그인 없이 전체 읽기/쓰기 허용 정책 추가
create policy "public_all" on contacts
  for all
  using (true)
  with check (true);
