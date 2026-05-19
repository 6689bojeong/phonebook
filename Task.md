# Task: 전화번호 관리 시스템 구현

## 진행 상태 범례
- [ ] 미완료
- [x] 완료

---

## Phase 1. Supabase 설정

- [ ] **T1-1** Supabase 프로젝트 생성
  - supabase.com에서 새 프로젝트 생성
  - Project URL, anon key 메모

- [ ] **T1-2** `contacts` 테이블 생성
  ```sql
  create table contacts (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    phone text not null,
    memo text,
    created_at timestamptz default now()
  );
  ```

- [ ] **T1-3** RLS(Row Level Security) 설정
  - 인증 없이 전체 읽기·쓰기 허용하는 policy 추가
  ```sql
  alter table contacts enable row level security;

  create policy "public_all" on contacts
    for all using (true) with check (true);
  ```

---

## Phase 2. 프로젝트 초기화

- [ ] **T2-1** 프로젝트 폴더 구조 생성
  ```
  phonebook/
  ├── index.html
  ├── style.css
  ├── app.js
  └── .env (Supabase 키 보관 — Vercel 환경변수로 대체)
  ```

- [ ] **T2-2** Supabase JS 클라이언트 설정
  - `app.js` 상단에 Supabase CDN 또는 npm 패키지로 클라이언트 초기화
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY` 환경변수로 분리

---

## Phase 3. UI 구현 (index.html / style.css)

- [ ] **T3-1** 기본 HTML 레이아웃 작성
  - 페이지 제목 (`<h1>전화번호 관리 시스템</h1>`)
  - 연락처 추가 폼 (`이름`, `전화번호`, `메모(선택)`, `추가` 버튼)
  - 연락처 목록 테이블 (`이름`, `전화번호`, `메모`, `수정`, `삭제` 컬럼)

- [ ] **T3-2** 기본 CSS 스타일 작성
  - 테이블 가독성 향상 (테두리, 행 hover 효과)
  - 폼 레이아웃 정렬
  - 모바일 대응 미디어 쿼리 (breakpoint: 600px)
  - 버튼 스타일 (추가/수정/삭제 구분 색상)

---

## Phase 4. CRUD 기능 구현 (app.js)

- [ ] **T4-1** 연락처 목록 조회 (Read)
  - 페이지 로드 시 `contacts` 테이블 전체 조회
  - `created_at` 기준 내림차순 정렬
  - 조회 결과를 테이블에 렌더링하는 `renderContacts()` 함수 작성

- [ ] **T4-2** 연락처 추가 (Create)
  - 추가 폼 submit 이벤트 처리
  - 이름·전화번호 필수값 유효성 검사 (빈 값 방지)
  - Supabase `insert` 호출 후 `renderContacts()` 재호출

- [ ] **T4-3** 연락처 수정 (Update)
  - 수정 버튼 클릭 시 해당 행을 인라인 편집 모드로 전환
  - 저장 버튼 클릭 시 Supabase `update` 호출 후 `renderContacts()` 재호출
  - 취소 버튼으로 편집 모드 취소 가능

- [ ] **T4-4** 연락처 삭제 (Delete)
  - 삭제 버튼 클릭 시 `confirm()` 다이얼로그로 확인
  - 확인 시 Supabase `delete` 호출 후 `renderContacts()` 재호출

---

## Phase 5. Vercel 배포

- [ ] **T5-1** Vercel 프로젝트 연결
  - GitHub 저장소 생성 후 코드 push
  - Vercel에서 해당 저장소 import

- [ ] **T5-2** 환경변수 설정
  - Vercel 대시보드 → Settings → Environment Variables에 아래 항목 추가
    - `SUPABASE_URL`
    - `SUPABASE_ANON_KEY`

- [ ] **T5-3** 배포 확인
  - Vercel 배포 URL에서 전체 CRUD 동작 테스트
  - 모바일 브라우저에서 레이아웃 확인

---

## Phase 6. 검증 및 마무리

- [ ] **T6-1** 기능 테스트 체크리스트
  - [ ] 연락처 추가 정상 동작
  - [ ] 필수값 미입력 시 경고 표시
  - [ ] 연락처 수정 저장 정상 동작
  - [ ] 수정 취소 정상 동작
  - [ ] 삭제 확인 후 목록에서 제거
  - [ ] 삭제 취소 시 목록 유지
  - [ ] 페이지 새로고침 후 데이터 유지

- [ ] **T6-2** 크로스 브라우저 확인
  - Chrome, Edge, Safari(모바일) 동작 확인

---

## 의존성 순서

```
T1-1 → T1-2 → T1-3
              ↓
T2-1 → T2-2
              ↓
T3-1 → T3-2
              ↓
T4-1 → T4-2 → T4-3 → T4-4
              ↓
T5-1 → T5-2 → T5-3
              ↓
            T6-1 → T6-2
```
