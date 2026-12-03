<div align="center">

# 도착까지 BYARRIVAL · FE Harness

</div>

> 도착까지 프론트엔드 레포([BYARRIVAL_FE](https://github.com/KUSITMS-BYARRIVAL/BYARRIVAL_FE))에서 쓰는 **Claude Code 하네스** 레포지토리입니다.<br>
> KUSITMS 34th · TEAM K-PASS

<p align="center">
  <img src="https://raw.githubusercontent.com/KUSITMS-BYARRIVAL/BYARRIVAL_BE/dev/docs/images/banner.png" alt="도착까지 배너" width="100%" />
</p>

<br>

## 📁 구조

| 구분 | 언제 쓰이나 |
| --- | --- |
| `CLAUDE.md` | 매 세션 **항상** 읽힘 |
| `.claude/rules/` | 매칭되는 파일을 다룰 때 **자동으로** 붙음 |
| `.claude/hooks/` | 정해진 시점에 **무조건** 실행 |
| `.claude/skills/` | `/이름`으로 **직접** 호출 |
| `docs/` | Claude가 **필요할 때만** 찾아 읽음 (`CLAUDE.md`의 「상황별 확인」 기준) |

```
BYARRIVAL-FEharness/
├── CLAUDE.md                       # 프로젝트 전역 지침 (작업 원칙, 스택, 폴더 구조, Expo 규칙, 읽기 규칙, 금지 사항)
├── link.sh                         # 메인 레포에 심링크 연결
│
├── .claude/
│   ├── settings.json               # 권한 · 훅 등록 (메인 레포에선 settings.local.json으로 연결)
│   │
│   ├── rules/                      # 파일 유형별 규칙
│   │   ├── code_style.md           # src/**/*.ts(x) — 네이밍, 폴더별 역할, import, RN 작성 규칙
│   │   ├── api.md                  # src/apis · hooks/queries · hooks/mutations · types — API 연동 규칙
│   │   ├── security.md             # src/apis · api-client · auth-store · .env — 보안 규칙
│   │   └── testing_guide.md        # *.test.ts(x) · __tests__ — 단위 테스트 작성 규칙
│   │
│   ├── hooks/                      # 자동 실행 스크립트
│   │   ├── cleanup-session-logs.mjs  # [SessionStart]     14일 지난 세션 기록 삭제
│   │   ├── log-slash-skill.mjs       # [UserPromptSubmit] 직접 입력한 /스킬 기록, 리뷰 없는 /pr 입력 차단
│   │   ├── check-cli-security.mjs    # [PreToolUse]       위험한 터미널 명령 차단
│   │   ├── pre-pr-gate.mjs           # [PreToolUse]       /quality-review 기록 없으면 PR 생성 차단
│   │   ├── log-tool.mjs              # [PostToolUse]      수정한 파일 · 실행한 스킬을 .dev/session-logs/에 기록
│   │   ├── stop-review-gate.mjs      # [Stop]             고친 파일에 따라 /test · /security-review 요구
│   │   └── session-state.mjs         # 세션 기록 조회 유틸 (다른 훅들이 사용)
│   │
│   └── skills/                     # /이름으로 호출하는 작업 절차서
│       ├── commit/                 # SKILL.md + template.md (커밋 메시지 양식)
│       ├── pr/                     # SKILL.md + template.md (PR 본문 양식)
│       ├── quality-review/
│       ├── security-review/
│       ├── test/
│       ├── learnings/
│       └── handoff/
│
└── docs/
    ├── plan_spec.md                # 제품 사양 — 도메인, 데이터 모델, 라우트의 단일 출처
    ├── design.md                   # UI 스타일 — 색 · 타이포 · 둥글기 · 간격 클래스
    ├── api_integration.md          # API 연동 순서와 코드 예시
    ├── analytics_events.md         # PostHog 이벤트 수집 방식 · 이벤트 명세
    │
    ├── screens/                    # 화면별 사양 (src/screens/ 도메인 이름과 1:1)
    │   ├── auth.md                 # 인증
    │   ├── onboarding.md           # 온보딩
    │   ├── home.md                 # 홈
    │   ├── ride.md                 # 뉴스 탑승 플로우
    │   ├── quiz.md                 # 오늘의 퀴즈
    │   ├── smalltalk.md            # 스몰토크
    │   ├── archive.md              # 보관함
    │   ├── my.md                   # 마이 · 나의 기록
    │   ├── profile.md              # 마이 · 프로필 설정
    │   └── notifications.md        # 알림
    │
    ├── decisions/                  # 되돌리기 어렵거나 다시 논쟁될 결정과 그 이유
    │   ├── README.md               # 결정 색인
    │   ├── template.md
    │   ├── api_layer_structure.md          # 서비스는 도메인 단위, 훅은 API 단위
    │   ├── social_login_sdk.md             # Apple · 카카오 로그인 SDK 선택
    │   ├── analytics_click_tracking.md     # 자동 클릭 수집 대신 코드로 track
    │   └── analytics_server_events_from_app.md  # 「서버」 이벤트를 앱에서 PostHog로 전송
    │
    └── learnings/                  # /learnings로 쌓이는 버그 원인 · 패턴
        ├── README.md               # 증상 · 패턴 색인 (디버깅 전에 먼저 확인)
        └── *.md                    # 예) iOS TextInput 글자 잘림, Android 둥근 모서리 사라짐, OTA fingerprint 등
```

> 화면 사양(`plan_spec.md`, `screens/*.md`)은 **[확정] / [미정] / [임시]** 로 표시해요. `[미정]`은 Claude가 임의로 정하지 않고 질문합니다.

<br>

## 🔌 플러그인

메인 레포를 Claude Code로 열면 설치 안내가 떠요.

| 플러그인 | 역할 |
| --- | --- |
| [oh-my-claudecode](https://github.com/Yeachan-Heo/oh-my-claudecode) | 작업을 전문 에이전트(설계 · 구현 · 리뷰)에게 나눠 맡겨요. 스킬도 해당 에이전트로 위임돼요. |
| [ponytail](https://github.com/DietrichGebert/ponytail) | 과한 설계 없이 꼭 필요한 코드만 짜게 해요. `/ponytail`로 강도 조절 |

<br>

## 🛠 스킬

각 스킬에는 팀 컨벤션이 그대로 반영되어 있어서, 스킬만 쓰면 팀 규칙에 맞는 결과가 나와요.

| 스킬 | 하는 일 | 반영한 팀 컨벤션 |
| --- | --- | --- |
| `/commit` | 변경사항을 보고 커밋 메시지를 제안 → 확인받고 커밋 | `[TAG] 제목` + 불릿 본문의 한국어 커밋 양식, 팀 태그(`FEAT` · `FIX` · `UI` …), `.env` 등 민감 파일 자동 제외 |
| `/pr` | 브랜치 커밋을 모아 PR 제목 · 본문 **초안만** 출력 (생성은 직접) | `.github` PR 템플릿 4섹션(관련 이슈 · 작업 내용 · 스크린샷 · 공유 사항), 브랜치명 `{유형}/{Jira키}-{작업}`에서 이슈 번호 추출, base 브랜치 `dev` |
| `/quality-review` | `dev` 대비 바뀐 코드를 위험도별(🔴🟡🟢)로 보고. 이걸 해야 `/pr` 가능 | `code_style.md` 기준 — 폴더별 책임, import 규칙, 네이밍, RN 작성 규칙 |
| `/security-review` | `dev` 대비 바뀐 코드를 보안 관점으로 검사 (확신도 8 이상만, 읽기 전용) | `security.md` 기준 — 토큰 저장, 시크릿, HTTPS, 딥링크 |
| `/test` | 단위 테스트 케이스 제안 → 승인 시 작성 후 통과할 때까지 실행 | `testing_guide.md` 기준 — 테스트는 대상 파일 옆 `__tests__/`에 |
| `/learnings` | 세션에서 알게 된 버그 원인 · 패턴을 기록 | `docs/learnings/`에 파일 추가 + `README.md` 증상 · 패턴 색인에 한 줄 등록 |
| `/handoff` | 한 일 · 바뀐 파일 · 다음 할 일을 `HANDOFF.md`로 정리 | 새 세션에서 `@HANDOFF.md`로 바로 이어서 작업 |

> 💡 입력창 모드는 **Plan** 추천 (계획 → 승인 → 구현)
