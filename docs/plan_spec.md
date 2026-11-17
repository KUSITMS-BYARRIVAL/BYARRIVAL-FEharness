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

**[미정]**

### 핵심 기능

**[미정]**

### 범위 밖

**[미정]**

## §2. 도메인 모델

**[미정]** — 앱에서 쓰는 핵심 용어와 규칙 (예: 이동, 컨디션, 뉴스 콘텐츠, 성취)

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

**[미정]** — API 확정 후 화면별로 필요한 값 정리

## §4. 인증/세션 모델

- **[확정]** 세션 원본은 `stores/auth-store.ts` — 토큰(access · refresh) · 온보딩 완료 여부. 둘 다 SecureStore에 저장하고, 스토어는 메모리 사본 (persist 금지)
- **[확정]** 앱 시작 시 `restoreSession()`이 SecureStore를 읽을 때까지 스플래시를 유지한다. 네트워크 없이 분기한다 (형식이 깨졌거나 읽기 실패 → 비로그인)
- **[확정]** 로그인 응답(`onboardingCompleted` · `termsAgreed`)으로 세션 시작, 온보딩 완료 시 완료로 저장, 로그아웃 · 탈퇴 · 재발급 실패 시 토큰 · 쿼리 캐시 · 온보딩 초안을 모두 비운다
- **[확정]** 화면 분기는 루트 `_layout`의 `Stack.Protected` — 비로그인 → `(auth)` / 온보딩 전 → `(onboarding)` / 완료 → `(app)`. 그룹이 닫히면 `redirectTo`로 각각 `/intro` · `/terms`(약관 미동의) 또는 `/nickname` · `/`
  - `redirectTo`를 지정하지 않으면 루트 첫 화면 `/`(홈 그룹 안)로 가서, 홈이 아직 닫혀 있으면 Unmatched Route가 된다
- **[확정]** 약관 동의 여부도 SecureStore에 저장한다. 약관 화면 전에 만든 세션(값 없음)은 동의한 것으로 본다

## §5. 라우트 구조

**[확정]** Expo Router 파일 기반 라우팅. 아래 트리는 **현재 코드 기준**이다. `(미구현)` 표시는 계획만 있고 파일이 없는 라우트.

```
src/app/
├── _layout.tsx                  # [Root Stack] 폰트 로딩 · 세션 복원 끝나면 스플래시 숨김 · Stack.Protected 가드(§4) · DialogHost / ToastHost
├── +not-found.tsx               # (미구현) 존재하지 않는 경로 진입 시 화면
│
├── (auth)/                      # ── 비로그인 영역 (_layout: 진입 화면 intro) ──
│   ├── intro.tsx                # 서비스 소개 인트로 (스플래시 대신 보여주는 화면) → sign-in (replace)
│   └── sign-in.tsx              # 로그인 (카카오 / Apple) → 항상 nickname
│
├── (onboarding)/                # ── 온보딩 (_layout: 진입 화면 nickname. Progress Stepper는 화면마다 렌더) ──
│   ├── nickname.tsx             # 1. 닉네임 입력
│   ├── user-type.tsx            # 2. 직장인 / 학생 / 기타
│   ├── departure-time.tsx       # 3. 출근 시작 시각
│   ├── travel-time.tsx          # 4. 출근 이동 시간
│   ├── interests.tsx            # 5. 관심 카테고리 — 경제 / 테크 / 커리어 / 사회 / 글로벌 / 라이프 / 과학 / 문화 (복수 선택)
│   ├── job-group.tsx            # 6. 직군 선택
│   ├── region.tsx               # 7. 근무지
│   └── complete.tsx             # 온보딩 완료 → 홈 (replace)
│
└── (app)/                       # ── 메인 ──
    ├── _layout.tsx              # [Stack] 진입 화면 (tabs). 접근은 루트 가드가 정한다
    │
    ├── (tabs)/                  # ── 하단 탭 (탭바 보이는 화면) ──
    │   ├── _layout.tsx          # [Tabs] 홈 / 보관함 / 마이 · 커스텀 TabBar
    │   ├── index.tsx            # 홈
    │   ├── archive.tsx          # 보관함 — 기사 / 스몰토크 상단 탭
    │   │                        #   · ?tab=article|smalltalk  처음 열 탭 (기본 article)
    │   └── my.tsx               # 마이 홈(나의 기록)
    │
    ├── notifications.tsx        # 알림
    ├── trending.tsx             # 지금 출근길에서 많이 봐요 — 전체보기
    │
    ├── smalltalk/
    │   └── index.tsx            # 스몰토크 목록 (홈 Editor's Pick 더보기 / 도착 화면 '스몰토크 확인하기' 공통 진입)
    │
    ├── ride/                    # ── 뉴스 탑승 플로우 (_layout 없음 → (app) Stack에 직접 쌓임)
    │   ├── condition.tsx        # 탑승 준비 - 컨디션 선택 → select
    │   ├── select.tsx           # 탑승 준비 - 뉴스 탑승하기 (기사 고르기) → boarding-pass
    │   │                        #   · ?extra=1  추가 탑승 모드 — 추가 기사 목록, 완료 시 back
    │   ├── boarding-pass.tsx    # 탑승 준비 - 출발: BOARDING PASS → stop
    │   │                        #   · 다른 뉴스 더 탑승시키기 → select?extra=1
    │   ├── stop.tsx             # 운행 - n/N번째 정거장: 기사 · 원문 보기(expo-web-browser), 정거장은 가로 스와이프
    │   │                        #   · ?start=N  이어서 탑승할 때 몇 번째 정거장부터 열지 (0부터 셈, 3번째면 2) — 홈 '이어서 탑승하기'에서 전달
    │   └── arrival.tsx          # 도착 - 오늘도 해냈다!
    │                            #   · ?readCount=N  운행 중 원문을 연 기사 수
    ├── quiz/
    │   ├── index.tsx            # 오늘의 퀴즈
    │   └── result.tsx           # (미구현) 퀴즈 종료
    │
    └── profile/                 # ── 마이 홈 프로필 아이콘에서 진입 (탭바 없음) ──
        └── index.tsx            # 프로필
```

- **[확정]** 로그인 · 온보딩 분기 — §4 세션 · `Stack.Protected` 가드. 개발 모드에서도 우회하지 않는다 (테스트는 로그인 화면의 DEV 토큰 로그인)
- **[확정]** `(auth)/intro.tsx` — 스플래시 역할을 하는 인트로 화면. 라우트로 유지한다
  - 앱 실행 직후 JS가 뜨기 전에는 OS 기본 스플래시(`app.json`의 이미지·배경색)가 반드시 보인다. 이 스플래시를 인트로 첫 화면과 같은 배경·로고로 맞춰 하나의 화면처럼 이어지게 한다
- **[임시]** 인트로 → 로그인 이동 — 지금은 버튼. 앱 준비(폰트·세션 확인)가 끝나고 최소 노출 시간이 지나면 자동으로 sign-in으로 넘어간다
- **[미정]** 인트로 최소 노출 시간 — 2초 또는 3초
- **[미정]** `profile/` 하위 페이지 — 리스트 항목이 확정되면 경로 생성

## 화면 사양

화면별 사양은 [docs/screens/](screens/)에 도메인별 파일로 둔다. 파일 이름은 `src/screens/{도메인}/` 폴더 이름과 같다. 화면 작업 시에는 해당 파일만 읽는다.

| 도메인 (`src/screens/`) | 사양 | 화면 |
| --- | --- | --- |
| `auth` | [auth.md](screens/auth.md) | 인트로 · 로그인 |
| `onboarding` | [onboarding.md](screens/onboarding.md) | 온보딩 7단계 · 최종 확인 |
| `home` | [home.md](screens/home.md) | 홈 |
| `my` | [my.md](screens/my.md) | 마이 — 나의 기록 |
| `profile` | [profile.md](screens/profile.md) | 마이 — 프로필 설정 · 로그아웃 · 탈퇴 |
| `archive` | [archive.md](screens/archive.md) | 보관함 |
| `ride` | [ride.md](screens/ride.md) | 컨디션 선택 · 뉴스 탑승하기 · 탑승권 · 정거장 · 도착 |
| `quiz` | [quiz.md](screens/quiz.md) | 오늘의 퀴즈 · 결과 |
| `notifications` | [notifications.md](screens/notifications.md) | 알림 |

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
