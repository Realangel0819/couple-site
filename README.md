# 🐧💕 우리의 펭귄 다이어리

커플이 함께 쓰는 웹사이트: **데이트 기록 · 새해 목표 빙고 · 둘만의 대화(+ 펭귄 AI)**

- 스택: **Next.js (Vercel 무료)** + **Supabase (무료 Postgres)** + (선택) **Claude API**
- 로그인 없이 링크 + 비밀번호 하나로 접속, 한 번 입력하면 1년간 유지
- 한 명이 기록하면 상대 화면에도 4~5초 안에 자동 반영

---

## 📦 데이터는 이렇게 저장돼요

```
[휴대폰 브라우저] ──(비밀번호 쿠키)──▶ [Vercel 서버 API] ──(비밀 키)──▶ [Supabase DB]
```

| 테이블 | 내용 |
|---|---|
| `dates` | 데이트 기록 (날짜, 장소, 한 일, 메모, 사진 목록) |
| Storage `photos` | 데이트 사진 (비공개, 원본 + 썸네일) |
| `bingo_cells` | 연도별 빙고 25칸 (목표 글, 달성 여부) |
| `messages` | 둘의 대화 + 펭귄 답변 |

- DB 키는 **Vercel 서버에만** 있고 브라우저로는 절대 전달되지 않아요.
- Supabase 쪽은 RLS(행 보안)를 켜두어서 외부에서 직접 접근도 막혀 있어요.
- 화면은 몇 초마다 서버에 새 데이터를 물어봐서(폴링) 상대방 기록을 반영해요.

---

## 🚀 배포 순서 (약 15분)

### 1단계. Supabase에서 DB 만들기
1. https://supabase.com 가입 → **New project** (지역은 `Northeast Asia (Seoul)` 추천, DB 비밀번호는 아무거나)
2. 왼쪽 메뉴 **SQL Editor** → 이 폴더의 `supabase/schema.sql` 내용을 전부 붙여넣고 **Run**
3. **Project Settings → API (또는 API Keys)** 에서 두 값을 메모해요
   - `Project URL` → `SUPABASE_URL`
   - `service_role` 키 (또는 새 형식의 `sb_secret_...` **Secret key**) → `SUPABASE_SERVICE_ROLE_KEY`
   - ⚠️ `anon`/`publishable` 키가 아니라 **secret(service_role)** 키예요!

### 2단계. GitHub에 코드 올리기
1. https://github.com 에서 새 저장소 만들기 (**Private** 추천)
2. 이 폴더에서:
   ```bash
   git init
   git add .
   git commit -m "우리의 펭귄 다이어리"
   git branch -M main
   git remote add origin https://github.com/내아이디/저장소이름.git
   git push -u origin main
   ```
   (명령어가 어렵다면 GitHub 저장소 페이지의 **uploading an existing file** 로 폴더 내용을 끌어다 놓아도 돼요. 단 `node_modules`, `.next` 폴더는 빼고요.)

### 3단계. Vercel로 배포
1. https://vercel.com 에 GitHub 계정으로 가입
2. **Add New… → Project** → 방금 만든 저장소 **Import**
3. **Environment Variables** 에 아래를 입력 (`.env.example` 참고)

   | 이름 | 값 | 필수 |
   |---|---|---|
   | `SUPABASE_URL` | 1단계의 Project URL | ✅ |
   | `SUPABASE_SERVICE_ROLE_KEY` | 1단계의 secret 키 | ✅ |
   | `SITE_PASSWORD` | 둘만 아는 비밀번호 | ✅ |
   | `AUTH_SECRET` | 아무 긴 랜덤 문자열 (예: 키보드 막 누르기 30자) | ✅ |
   | `NEXT_PUBLIC_COUPLE_START` | 사귄 날 `2024-03-01` 형식 → D+day 표시 | 선택 |
   | `NEXT_PUBLIC_NAME_A` / `NEXT_PUBLIC_NAME_B` | 두 사람 이름 | 선택 |
   | `ANTHROPIC_API_KEY` | 펭귄 AI용 Claude 키 (아래 4단계) | 선택 |
   | `ANTHROPIC_MODEL` | 비우면 `claude-opus-5-5` | 선택 |

4. **Deploy** 클릭 → 1~2분 후 `https://xxxx.vercel.app` 링크가 생겨요 🎉
5. 그 링크를 연인에게 보내고 비밀번호를 알려주면 끝!

> 환경변수를 나중에 바꿨다면 Vercel → **Deployments → … → Redeploy** 를 눌러야 반영돼요.
> (특히 `NEXT_PUBLIC_` 으로 시작하는 값은 빌드할 때 들어가요.)

### 4단계 (선택). 펭귄 AI 대화 켜기 — Claude
1. https://platform.claude.com 가입 → **Billing** 에서 크레딧 충전 (최소 금액이면 충분)
2. **API Keys → Create Key** → `sk-ant-...` 키 복사
3. Vercel 환경변수 `ANTHROPIC_API_KEY` 에 넣고 **Redeploy**
4. 대화 탭에 **🐧 펭귄에게 물어보기** 토글이 나타나요. 켜고 보내면 펭귄이 대답해요.
   - 펭귄은 최근 데이트 기록과 올해 빙고 목표를 알고 있어서 "다음 데이트 추천해줘" 같은 질문에 맞춤으로 답해요.
   - 비용을 더 아끼고 싶으면 `ANTHROPIC_MODEL=claude-haiku-5-5` 로 바꾸세요.
   - 키를 안 넣으면 AI 없이 둘만의 채팅으로만 동작해요.
   - 안전 필터 때문에 답변이 거절되면 서버가 자동으로 다른 모델로 한 번 더 시도하도록 설정돼 있어요.

---

## 📱 휴대폰 홈 화면에 앱처럼 추가
- **아이폰(Safari)**: 공유 버튼 → **홈 화면에 추가**
- **안드로이드(Chrome)**: ⋮ 메뉴 → **홈 화면에 추가**

## 🖥 내 컴퓨터에서 먼저 돌려보기 (선택)
```bash
cp .env.example .env.local   # 값 채우기
npm install
npm run dev                  # http://localhost:3000
```

---

## 📁 파일 구조
```
couple-site/
├─ middleware.js              # 비밀번호 쿠키 없으면 /login 으로 보냄
├─ lib/
│  ├─ auth.js                 # 비밀번호 → 쿠키 토큰 생성/검증
│  ├─ supabase.js             # 서버 전용 DB 클라이언트
│  ├─ validate.js             # 데이트 기록 입력값 검사
│  └─ api.js                  # 화면용 fetch + 자동 새로고침(폴링)
├─ app/
│  ├─ layout.js, globals.css  # 폰트, 파스텔 테마
│  ├─ page.js                 # 메인 (탭: 데이트/빙고/대화, D+day)
│  ├─ login/page.js           # 비밀번호 입력 화면
│  └─ api/
│     ├─ login, logout        # 쿠키 발급/삭제
│     ├─ dates, dates/[id]    # 데이트 기록 CRUD
│     ├─ bingo                # 빙고 칸 조회/저장
│     └─ chat                 # 대화 + 펭귄 AI (Claude)
├─ components/
│  ├─ Penguin.js              # 펭귄 캐릭터 SVG
│  ├─ DateLog.js, Bingo.js, Chat.js, Modal.js
└─ supabase/schema.sql        # DB 테이블 생성 SQL
```

## ❓ 자주 묻는 것
- **비밀번호를 바꾸고 싶어요** → Vercel의 `SITE_PASSWORD` 변경 후 Redeploy. 기존 로그인은 전부 풀려요.
- **갑자기 데이터가 안 떠요** → Supabase 무료 프로젝트는 **1주일 동안 접속이 없으면 일시정지**돼요. Supabase 대시보드에서 **Restore** 누르면 돌아와요(데이터는 그대로).
- **무료 한도** → Supabase 500MB DB, Vercel Hobby 플랜 모두 커플 둘이 쓰기엔 넉넉해요. Claude API만 사용량만큼 과금돼요.
