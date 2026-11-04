# BYARRIVAL — Specification

> 이 파일: 앱이 **무엇을** 하는지 — 도메인, 데이터 모델, 화면별 동작의 단일 출처. 코드를 **어떻게** 쓸지는 [CLAUDE.md](../CLAUDE.md)와 `.claude/rules/`.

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

**[임시]** 목데이터(`mocks/{도메인}.ts`) 파일 이름용. API 명세 1.0의 기능 카테고리 기준이며, API 최종 확정 시 재검토 후 [확정]으로 바꾼다.

| 도메인 | 코드 이름 |
| --- | --- |
| 뉴스 이용 | `article` |
| 스몰토크 | `smalltalk` |
| 스크랩 | `scrap` |
| 퀴즈 | `quiz` |
| 홈·탑승 | `ride` |
| 콘텐츠 탐색·기록 | `stats` |
| 마이·설정 | `user` |
| 인증 | `auth` |

## §3. 데이터 모델

**[미정]** — API 확정 후 화면별로 필요한 값 정리

## §4. 인증/세션 모델

**[미정]**

## §5. 라우트 구조

**[확정]** Expo Router 파일 기반 라우팅. 인증·온보딩 분기는 루트 `_layout.tsx`의 `Stack.Protected`가 담당한다.

```
src/app/
├── _layout.tsx                  # [Root Stack] SessionProvider · SplashScreenController(세션 로딩 끝나면 스플래시 숨김)
│                                #   · Stack.Protected 3분기: 비로그인→(auth) / 로그인·온보딩X→(onboarding) / 로그인·온보딩O→(app)
├── +not-found.tsx               # 존재하지 않는 경로 진입 시 화면
│
├── (auth)/                      # ── 비로그인 영역 ──
│   ├── _layout.tsx              # [Stack] headerShown: false · initialRouteName: 'intro'
│   ├── intro.tsx                # 서비스 소개 인트로 — 로고만 보이는 스플래시면 라우트 없이 expo-splash-screen으로 대체
│   └── sign-in.tsx              # 로그인 (카카오 / Apple) → guard가 홈 or 온보딩으로 자동 이동
│
├── (onboarding)/                # ── 로그인 O · 온보딩 X ──
│   ├── _layout.tsx              # [Stack] Stack 바깥에 기차 모양 진행 헤더 고정(뒤로가기 버튼 포함)
│   ├── nickname.tsx             # 1. 닉네임 입력
│   ├── user-type.tsx            # 2. 직장인 / 학생 / 기타
│   ├── commute-start.tsx        # 3. 출근 시작 시각
│   ├── commute-duration.tsx     # 4. 출근 이동 시간
│   ├── interests.tsx            # 5. 관심 카테고리 — 경제 / 테크 / 커리어 / 사회 / 글로벌 / 라이프 / 과학 / 문화 (복수 선택)
│   ├── job.tsx                  # 6. 직군 선택
│   ├── work-area.tsx            # 7. 근무지
│   └── complete.tsx             # 8. 온보딩 완료 → hasOnboarded = true → guard가 홈으로 이동
│
└── (app)/                       # ── 로그인 O · 온보딩 O (메인) ──
    ├── _layout.tsx              # [Stack]
    │
    ├── (tabs)/                  # ── 하단 탭 (탭바 보이는 화면) ──
    │   ├── _layout.tsx          # [Tabs] 홈 / 보관함 / 마이 · 탭 아이콘·라벨·활성 색상
    │   ├── index.tsx            # 홈
    │   ├── archive.tsx          # 보관함 — 기사 / 스몰토크 상단 탭
    │   └── my.tsx               # 마이 홈(나의 기록)
    │
    ├── notifications.tsx        # 알림
    ├── trending.tsx             # 지금 출근길에서 많이 봐요 — 전체보기
    │
    ├── smalltalk/
    │   ├── index.tsx            # 스몰토크 목록 (홈 Editor's Pick 더보기 / 도착 화면 '스몰토크 확인하기' 공통 진입)
    │   └── [id].tsx             # (필요 시) 스몰토크 상세
    │
    ├── ride/                    # ── 뉴스 탑승 플로우 (_layout 없음 → (app) Stack에 직접 쌓임)
    │   ├── condition.tsx        # 탑승 준비 - 컨디션 선택
    │   ├── select.tsx           # 탑승 준비 - 시작: 기사 고르기
    │   ├── boarding-pass.tsx    # 탑승 준비 - 출발: BOARDING PASS
    │   │                        #   · 다른 뉴스 더 탑승시키기
    │   ├── stop/
    │   │   └── [index].tsx      # 운행 - n/N번째 정거장: 기사 · 원문 보기(expo-web-browser)
    │   └── arrival.tsx          # 도착 - 오늘도 해냈다!
    ├── quiz/
    │   ├── index.tsx            # 오늘의 퀴즈
    │   └── result.tsx           # 퀴즈 종료
    │
    └── profile/                 # ── 마이 홈 프로필 아이콘에서 진입 (탭바 없음) ──
        └── index.tsx            # 프로필
```

- **[미정]** `(auth)/intro.tsx` — 로고만 보이는 스플래시면 라우트 없이 `expo-splash-screen`으로 대체
- **[미정]** `smalltalk/[id].tsx` — 스몰토크 상세 화면 필요 여부
- **[미정]** `profile/` 하위 페이지 — 리스트 항목이 확정되면 경로 생성

## 화면 사양

화면이 확정될 때마다 `## §N. 화면 사양 — {화면 이름}` 섹션을 추가한다.

---

## 갱신 규칙

다음 변경이 발생하면 이 문서의 갱신 필요 여부를 확인한다.

- 주요 기능 추가·변경
- 화면 구조 변경
- **[미정] 항목이 확정될 때** — 해당 표기를 [확정]으로 바꾸고 내용을 채운다
- 새로운 라이브러리 추가 — 기존 기술 스택과의 적합성을 먼저 검토하고, 추가했다면 [CLAUDE.md](../CLAUDE.md)의 「기술 스택」에 기록한다

구현 과정에서 이 문서와 실제 프로젝트가 충돌하면, 임의로 한쪽을 무시하지 말고 의도를 확인한 후 갱신 필요 여부를 판단한다.
