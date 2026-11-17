---
description: E2E(Maestro) 플로우 작성 · 실행. API 연동을 마친 화면(src/screens/{도메인}/{화면}.tsx)에 사용할 것. 시나리오를 먼저 제안하고 승인 후 작성 · 실행한다.
---

지정한 화면의 E2E 플로우를 작성하고 실행한다. 시나리오를 먼저 제안하고 사용자 승인 후에만 파일을 생성한다.

## 입력 형식

```
/e2e <화면 파일 경로> [힌트 시나리오 (선택)]
```

힌트는 경로 다음 줄에 bullet로 나열한다. 없으면 Claude가 화면 코드와 사양을 읽고 시나리오를 제안한다.

## 프로젝트 설정

- 작성 규칙: `.claude/rules/testing_guide.md` 「Maestro」 — **작성 전에 반드시 Read**
- 화면 사양: `docs/screens/{도메인}.md` (도메인 = `src/screens/` 폴더 이름)
- 플로우 경로: `.maestro/flows/{도메인}-{기능}-flow.yml` — 이 이름이어야 리뷰 게이트 훅(`stop-review-gate`)이 E2E로 인정한다
- 기본 설정 파일: `.maestro/android-config.yml` · `.maestro/ios-config.yml` · `.maestro/subflows/go-home.yml`
- appId: iOS `host.exp.Exponent` · Android `host.exp.exponent` — `maestro.platform`으로 분기 (Expo Go — 빌드 없이 실행. testing_guide 「Maestro」)
- 실행 명령: `maestro test .maestro/flows/<작성한 파일>` (작성한 플로우만, Metro가 켜져 있어야 함)

## 절차

1. **읽기**
   - 테스트 작성 규칙 · 화면 파일 · 화면 사양 · 기존 `.maestro/` 파일을 읽는다.
   - 화면 파일이 없으면 "파일을 찾을 수 없음: <경로>" 출력 후 종료.

2. **기본 설정 확인**
   - 위 "기본 설정 파일" 중 없는 것을 이번에 함께 만들 목록에 넣는다 (testing_guide 구조 그대로).

3. **시나리오 제안 · 승인**
   - 아래 "시나리오 기준"으로 플로우를 설계해 제안한다: 파일 이름, 단계 목록, 화면 코드에 붙일 `testID` 목록, 함께 만들 기본 설정 파일.
   - `AskUserQuestion`으로 승인 요청 (`Yes` / `No`). **No** → "취소합니다." 출력 후 종료.

4. **작성**
   - 플로우 yml과 빠진 기본 설정 파일을 만든다.
   - `testID`는 문구로 찾기 어려운 요소에만, 형식 `화면-요소(-상태)` (`code_style.md`).

5. **실행 환경 확인** (읽기 전용 명령만)
   - `maestro --version`
   - iOS: `xcrun simctl list devices booted` · `xcrun simctl get_app_container booted host.exp.Exponent` / Android: `adb devices` · `adb shell pm path host.exp.exponent`
   - 하나라도 없으면 실행하지 않는다. 작성한 파일은 두고, 무엇을 준비해야 하는지만 안내하고 종료 (Maestro 설치는 testing_guide, 소셜 로그인은 시뮬레이터에서 직접).

6. **실행**
   - Metro가 꺼져 있으면(`curl -s localhost:8081/status`) `npx expo start`를 `run_in_background`로 켠다.
   - 위 "실행 명령"을 실행한다. 끝나면 직접 켠 Metro는 끈다.

7. **결과**
   - 통과: 통과한 플로우 이름만 한 줄로 출력.
   - 실패: 원인(셀렉터 · 타이밍 · 로그인 상태 · 실제 버그)을 보고하고, **고치기 전에 사용자에게 확인**한다.

## 시나리오 기준

**포함**

- 화면 진입 → 주요 사용자 동작 → 결과 표시 또는 다음 화면 이동 (정상 흐름)
- 화면 사양의 [확정] 동작

**제외**

- 로딩 · 에러 · 빈 상태처럼 서버 응답을 조작해야 하는 경우 (API 모킹 방식 미정)
- 소셜 로그인 자체 (자동화 불가 — 로그인한 상태로 시작)
- [미정] · [임시] 동작

## 금지

- 사용자 승인 없이 파일 작성 금지.
- `clearState` 사용 금지 (토큰이 지워진다).
- E2E를 위한 빌드(EAS · `expo run:*`) 실행 · 안내 금지 (EAS 빌드 횟수 제한) — Expo Go로 실행한다.
- 실패 상태로 완료 선언 금지.
- 관련 없는 파일 수정 금지.
