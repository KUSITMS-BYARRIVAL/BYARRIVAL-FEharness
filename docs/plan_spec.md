# BYARRIVAL — Specification

> 이 파일: 앱이 **무엇을** 하는지 — 도메인, 데이터 모델, 라우트의 단일 출처. 화면별 동작은 [docs/screens/](screens/). 코드를 **어떻게** 쓸지는 [CLAUDE.md](../CLAUDE.md)와 `.claude/rules/`.

**현재 상태만 최신으로 유지하고 과거는 덮어쓴다.** 결정의 근거는 여기가 아니라 [docs/decisions/](decisions/)에 남긴다.

각 항목은 확정 여부를 아래처럼 표기한다.

- **[확정]** — 팀 논의로 확정된 사항
- **[미정]** — 아직 정해지지 않음. 구현 시 임의로 결정하지 말고 확인할 것
- **[임시]** — 적힌 용도에만 쓰는 잠정안. 조건이 충족되면 재검토 후 [확정]으로 바꾼다

---

## §1. 프로젝트 개요

**[확정]** 대중교통 이동 시간에 맞춰 컨디션에 맞는 뉴스를 가볍게 읽고 성취를 쌓는 자기계발 앱.

### 사용자

**[확정]** 대중교통으로 출근 · 통학 · 이동하는 사람. 사용자 유형은 직장인 / 학생 / 기타이고, 유형에 따라 화면 문구('출근 · 등교 · 이동')가 바뀐다.

### 핵심 기능

**[확정]**

- **뉴스 탑승** — 그날 컨디션을 고르면 이동 시간에 맞춘 기사 후보가 나오고, 담은 기사로 하루 1개의 노선을 만든다 → 정거장마다 기사를 읽고(원문 보기) 도착한다
- **오늘의 퀴즈** — 도착 후 그날 읽은 기사로 3지선다 퀴즈
- **스몰토크** — 오늘 뉴스로 만든 대화거리 한마디
- **보관함** — 북마크한 기사 · 스몰토크
- **나의 기록** — 누적 · 이번 달 이용 시간, 연간 잔디, 최근 6주 읽은 시간
- **홈** — 연속 이용 일수, 직군별 인기 기사, 탑승 이어하기
- **알림** — 노선 준비 · 미완주 · 연속 기록 · 스몰토크 · 인기 기사 푸시와 알림함

### 범위 밖

**[확정]** 스몰토크 상세 화면 · 공지사항 페이지 · 컨디션 기록 카드 · 퀴즈 알림 · 네이티브 크래시 수집 · 세션 리플레이

## §2. 도메인 모델

**[확정]** 앱에서 쓰는 핵심 용어. 화면별 규칙은 [docs/screens/](screens/).

| 용어 | 뜻 |
| --- | --- |
| 서비스일 | 하루의 기준. 매일 KST 04:00에 바뀐다 |
| 컨디션 | 맑음 · 보통 · 흐림 · 비 4단계. 추천 기사의 난이도 · 개수를 정한다 |
| 노선 (route) | 서비스일마다 1개. 상태 `NONE` → `CREATED`(기사 담는 중) → `BOARDING`(탑승권) → `IN_PROGRESS`(운행 중) → `COMPLETED`(도착). 기사가 없으면 `EMPTY`, 날이 지나면 `EXPIRED` |
| 목표 시간 (T) | 그날 이동 시간. 담은 기사 읽는 시간 합계가 T의 70~120%이거나 더 담을 카드가 없으면 출발할 수 있다 (`cart.startable`) |
| 담기 (cart) | 후보 카드에서 기사를 노선에 넣는 것. 담은 순서가 정거장 순서 |
| 정거장 (stop) | 노선에 담은 기사 하나 |
| 완독 | 정거장에서 '원문 보기'를 누른 것. 완독해야 다음 정거장으로 넘어간다 |
| 완주 · 도착 | 모든 정거장을 완독하고 도착 화면에 온 것 |
| 연속 이용 (streak) | 이어서 이용한 일수 (`streakDays`). 계산 기준은 서버가 정한다 |
| 사용자 유형 (`travelType`) | 직장인 · 학생 · 기타. 문구 치환은 `COMMUTE_WORDS` |

### 도메인 코드 이름

**[확정]** API 코드(`apis/{코드}-service.ts` · `types/{코드}/` · 쿼리 키 첫 요소)와 목데이터(`mocks/{코드}.ts`)의 이름. 기능 카테고리 기준이며, **Swagger 태그 하나는 통째로 한 도메인에 속한다** (API마다 따로 나누지 않는다). 새 태그가 생기면 이 표에 먼저 배정한다.

| 도메인 | 코드 이름 | Swagger 태그 |
| --- | --- | --- |
| 인증 | `auth` | Auth |
| 마이·설정 | `user` | User · Onboarding · Terms · Category · Region |
| 알림 | `notification` | Notification · Notification Setting · Device |
| 홈·탑승 | `ride` | Route |
| 퀴즈 | `quiz` | Quiz |
| 스크랩 | `scrap` | Scrap |
| 콘텐츠 탐색·기록 | `stats` | Stat |
| 뉴스 이용 | `article` | (Swagger 미등록) |
| 스몰토크 | `smalltalk` | Smalltalk |

- **[확정]** 화면 폴더(`screens/{도메인}/`)는 라우트 기준, API 도메인은 이 표 기준이라 이름이 서로 다를 수 있다 (예: 온보딩 화면은 `screens/onboarding/`, API는 `user`)
- **[확정]** 문서에서 API는 `METHOD 경로`로 부른다 — Swagger에서 그대로 검색된다. 예: `GET /routes/today` (오늘 탑승 상태 조회)

## §3. 데이터 모델

**[확정]** 이 문서에 따로 적지 않는다. 요청 · 응답 형식의 원본은 Swagger, 앱 타입은 `src/types/{도메인 코드}/`

## §4. 인증/세션 모델

- **[확정]** 세션 원본은 `stores/auth-store.ts` — 토큰(access · refresh) · 온보딩 완료 여부. 둘 다 SecureStore에 저장하고, 스토어는 메모리 사본 (persist 금지)
- **[확정]** 앱 시작 시 `restoreSession()`이 SecureStore를 읽을 때까지 스플래시를 유지한다. 네트워크 없이 분기한다 (형식이 깨졌거나 읽기 실패 → 비로그인)
- **[확정]** 로그인 응답(`onboardingCompleted` · `termsAgreed`)으로 세션 시작, 온보딩 완료 시 완료로 저장, 로그아웃 · 탈퇴 · 재발급 실패 시 토큰 · 쿼리 캐시 · 온보딩 초안을 모두 비운다
- **[확정]** 화면 분기는 루트 `_layout`의 `Stack.Protected` — 비로그인 → `(auth)` / 온보딩 전 → `(onboarding)` / 완료 → `(app)`. 그룹이 닫히면 `redirectTo`로 각각 `/sign-in` · `/terms`(약관 미동의) 또는 `/nickname` · `/`
  - `redirectTo`를 지정하지 않으면 루트 첫 화면 `/`(홈 그룹 안)로 가서, 홈이 아직 닫혀 있으면 Unmatched Route가 된다
- **[확정]** 약관 동의 여부도 SecureStore에 저장한다. 약관 화면 전에 만든 세션(값 없음)은 동의한 것으로 본다

## §5. 라우트 구조

**[확정]** Expo Router 파일 기반 라우팅. 아래 트리는 **현재 코드 기준**이다.

```
src/app/
├── _layout.tsx                  # [Root Stack] 폰트 로딩 · 세션 복원 끝나면 스플래시 숨김 · Stack.Protected 가드(§4) · 에러 바운더리 · DialogHost / ToastHost
│
├── (auth)/                      # ── 비로그인 영역 ──
│   └── sign-in.tsx              # 로그인 (카카오 / Apple) → 약관 · 온보딩 · 홈 중 응답에 맞는 곳
│
├── (onboarding)/                # ── 약관 · 온보딩 (Progress Stepper는 화면마다 렌더) ──
│   ├── terms.tsx                # 0. 약관 동의
│   ├── nickname.tsx             # 1. 닉네임 입력
│   ├── user-type.tsx            # 2. 직장인 / 학생 / 기타
│   ├── departure-time.tsx       # 3. 출근 시작 시각 · 알림 권한 안내
│   ├── travel-time.tsx          # 4. 출근 이동 시간
│   ├── interests.tsx            # 5. 관심 카테고리 (복수 선택)
│   ├── job-group.tsx            # 6. 직군 선택
│   ├── region.tsx               # 7. 근무지
│   └── complete.tsx             # 최종 확인 → 홈 (replace)
│
└── (app)/                       # ── 메인 ──
    ├── _layout.tsx              # [Stack] 진입 화면 (tabs) · OS 푸시 열기 처리
    │
    ├── (tabs)/                  # ── 하단 탭 (탭바 보이는 화면) ──
    │   ├── _layout.tsx          # [Tabs] 홈 / 보관함 / 마이 · 커스텀 TabBar
    │   ├── index.tsx            # 홈
    │   ├── archive.tsx          # 보관함 — ?tab=article|smalltalk 처음 열 탭 (기본 article)
    │   └── my.tsx               # 마이 홈(나의 기록)
    │
    ├── notifications.tsx        # 알림
    ├── trending.tsx             # 지금 출근길에서 많이 봐요 — 전체보기 (?chip= 칩 위치)
    │
    ├── smalltalk/
    │   └── index.tsx            # 스몰토크 목록 (홈 더보기 · 도착 · 알림에서 진입)
    │
    ├── ride/                    # ── 뉴스 탑승 플로우 (_layout 없음 → (app) Stack에 직접 쌓임). 상태는 GET /routes/today
    │   ├── condition.tsx        # 컨디션 선택 → select
    │   ├── select.tsx           # 뉴스 탑승하기 (기사 담기) → boarding-pass
    │   ├── boarding-pass.tsx    # 탑승권 → stop (replace) / 다른 뉴스 더 탑승시키기 → select
    │   ├── stop.tsx             # n/N번째 정거장 — 하단 버튼으로만 이동, 서버 currentStop부터
    │   └── arrival.tsx          # 도착 — 오늘도 해냈다!
    │
    ├── quiz/
    │   ├── index.tsx            # 오늘의 퀴즈
    │   └── result.tsx           # 퀴즈 결과
    │
    └── profile/                 # ── 마이 홈 프로필 아이콘에서 진입 (탭바 없음) ──
        ├── index.tsx            # 프로필
        ├── edit.tsx             # 프로필 수정 (닉네임 · 사진)
        ├── user-type.tsx        # 이동 상황
        ├── job-group.tsx        # 직군
        ├── region.tsx           # 근무 지역
        ├── interests.tsx        # 관심 카테고리
        ├── travel-time.tsx      # 요일별 이동 시간
        └── departure-time.tsx   # 요일별 출근 시간
```

- **[확정]** 로그인 · 온보딩 분기 — §4 세션 · `Stack.Protected` 가드. 개발 모드에서도 우회하지 않는다 (테스트는 로그인 화면의 DEV 토큰 로그인)
- **[확정]** 인트로 화면은 두지 않는다. 비로그인 첫 화면은 `(auth)/sign-in.tsx`

## 화면 사양

화면별 사양은 [docs/screens/](screens/)에 도메인별 파일로 둔다. 파일 이름은 `src/screens/{도메인}/` 폴더 이름과 같다. 화면 작업 시에는 해당 파일만 읽는다.

| 도메인 (`src/screens/`) | 사양 | 화면 |
| --- | --- | --- |
| `auth` | [auth.md](screens/auth.md) | 로그인 |
| `onboarding` | [onboarding.md](screens/onboarding.md) | 온보딩 7단계 · 최종 확인 |
| `home` | [home.md](screens/home.md) | 홈 |
| `my` | [my.md](screens/my.md) | 마이 — 나의 기록 |
| `profile` | [profile.md](screens/profile.md) | 마이 — 프로필 설정 · 로그아웃 · 탈퇴 |
| `archive` | [archive.md](screens/archive.md) | 보관함 |
| `ride` | [ride.md](screens/ride.md) | 컨디션 선택 · 뉴스 탑승하기 · 탑승권 · 정거장 · 도착 |
| `quiz` | [quiz.md](screens/quiz.md) | 오늘의 퀴즈 · 결과 |
| `notifications` | [notifications.md](screens/notifications.md) | 알림 |
| `smalltalk` | [smalltalk.md](screens/smalltalk.md) | 스몰토크 목록 |

- **[확정]** 하단 탭(홈 · 보관함 · 마이)은 탭바가 보이는 화면 묶음. 탭을 눌러 서로 이동한다
- 새 화면은 `docs/screens/{도메인}.md`를 추가하고 위 표에 한 줄 추가한다
- 각 화면 사양에는 그 화면이 쓰는 API를 `METHOD 경로`로 적는다 (Swagger 미등록이면 "미등록 — mocks")

---

## 갱신 규칙

다음 변경이 발생하면 이 문서와 [docs/screens/](screens/)의 갱신 필요 여부를 확인한다.

- 주요 기능 추가·변경
- 화면 구조 변경
- **[미정] 항목이 확정될 때** — 해당 표기를 [확정]으로 바꾸고 내용을 채운다
- 새로운 라이브러리 추가 — 기존 기술 스택과의 적합성을 먼저 검토하고, 추가했다면 [CLAUDE.md](../CLAUDE.md)의 「기술 스택」에 기록한다

구현 과정에서 이 문서와 실제 프로젝트가 충돌하면, 임의로 한쪽을 무시하지 말고 의도를 확인한 후 갱신 필요 여부를 판단한다.
