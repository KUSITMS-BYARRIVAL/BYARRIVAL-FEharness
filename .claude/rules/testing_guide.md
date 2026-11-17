---
description: 테스트 작성 규칙 (단위·E2E)
paths:
  - 'src/**/*.test.ts'
  - 'src/**/*.test.tsx'
  - 'src/**/__tests__/**'
  - '.maestro/**'
---

# Testing Guide

> 이 파일: 테스트를 읽고 쓸 때 지킬 규칙 (도구, 위치, 작성 방식, 금지 사항). 파일 이름 규칙은 `code_style.md`.

## 스택

- **Jest** (`jest-expo` 프리셋) — 단위 테스트. 설정은 `package.json`의 `jest` 블록. 실행은 `npm test`.
  - `describe` / `it` / `expect` / `jest`는 import 없이 쓴다.
- **React Native Testing Library** (`@testing-library/react-native`) — 컴포넌트 렌더 테스트. API는 설치된 버전 문서를 확인할 것.
- **Maestro** — E2E 전용. Jest로 E2E 작성 금지. 레포 의존성(`package.json`)이 아니라 각자 Mac에 설치한다
  - Java 17+: `brew install openjdk@17` 후 `~/.zshrc`에 `export PATH="/opt/homebrew/opt/openjdk@17/bin:$PATH"`
  - Maestro: `curl -Ls "https://get.maestro.mobile.dev" | bash` → 새 셸에서 `maestro --version`

## 작성 규칙

- **위치**: 대상 파일과 같은 폴더의 `__tests__/`에 co-location (리뷰 게이트 훅이 이 위치에서만 테스트를 찾는다).
  - 예: `src/lib/__tests__/cn.test.ts`, `src/components/calendar-section/__tests__/calendar-section.test.tsx`
  - **`src/app/` 안에는 테스트를 두지 않는다** — Expo Router가 `app/`의 파일을 전부 라우트로 인식한다.
- **대상**: `components` / `hooks` / `stores` / `utils` / `lib` / `screens/**/_components`.
  - 화면 파일(`screens/{도메인}/{화면}.tsx`, 예: `ride/condition.tsx`)은 단위 테스트 대상이 아니다 — 조립·화면 이동은 E2E(Maestro)로 확인한다.
- **파일명**: 대상 파일명 + `.test.ts(x)` (예: `use-debounce.test.ts`).
- 구현 세부사항(내부 state, 훅 호출 순서)이 아니라 **실제 동작과 결과**를 검증한다.
- `describe` / `it` 설명 문구는 **한국어**로 작성한다.
- E2E 플로우는 API 연동을 마친 화면에 `/e2e`로 추가한다 (리뷰 게이트가 지시한다). 작성 규칙은 아래 「Maestro」.

## Maestro

```
.maestro/
├── android-config.yml       # flows: ['flows/*', 'flows/android/*']
├── ios-config.yml           # flows: ['flows/*', 'flows/ios/*']
├── flows/
│   ├── {도메인}-{기능}-flow.yml   # Android·iOS 공통 (예: home-trending-flow.yml)
│   ├── android/             # 권한 팝업 · 시스템 UI처럼 플랫폼 차이가 있는 것만
│   └── ios/
└── subflows/
    └── {동작}.yml           # 재사용 동작 (예: go-home.yml). 단독 실행 X
```

- 파일명의 `{도메인}`은 `src/screens/` 폴더 이름이다 (예: `ride/condition.tsx` → `ride-condition-flow.yml`). 리뷰 게이트가 이 이름으로 플로우를 찾는다
- Maestro는 하위 폴더를 자동 실행하지 않는다 — 플랫폼별 config의 `flows`에 경로를 적는다
- Expo Go로만 확인한다 (빌드 금지 — EAS 빌드 횟수 제한) — `appId: "${maestro.platform == 'android' ? 'host.exp.exponent' : 'host.exp.Exponent'}"` (iOS·Android Expo Go 앱 ID 대소문자가 다름, `:` 때문에 따옴표 필수), `subflows/go-home.yml`이 `openLink: exp://127.0.0.1:8081`로 Metro에 붙는다. 실행 전 `npx expo start`를 켜 둔다
- 공통 준비는 플로우 맨 위 `onFlowStart`에 subflow로 연결한다
- 요소는 기본적으로 `text`(화면 문구)로 찾고, `testID`를 붙인 요소만 `id`로 찾는다 (`testID` 형식은 `code_style.md`)
- 소셜 로그인은 자동화할 수 없다 — 테스트 전 시뮬레이터에서 직접 로그인한 상태로 시작한다
  - `clearState` 사용 금지 (토큰이 지워진다)
  - 온보딩 테스트: 회원 탈퇴 → 직접 소셜 로그인 → 온보딩 플로우 실행 (온보딩을 수정했을 때만)
- 실행: `maestro test .maestro --config .maestro/android-config.yml` (iOS는 `ios-config.yml`). 셀렉터 찾기는 `maestro studio`
- Expo Go 주의
  - 탭 바 뒤에 가려진 요소도 '보인다'로 판단한다 → 화면 아래쪽 요소를 누를 땐 `scrollUntilVisible`에 `centerElement: true`
  - 실패하면 `~/.maestro/tests/<시각>/`의 스크린샷 · `screen-hierarchy`부터 본다

## 금지

- 단위 테스트에서 실제 백엔드 호출 금지 (E2E는 실제 서버를 쓴다).
- Query 훅(`hooks/queries` · `mutations`)은 단위 테스트 안 함 — E2E로 확인.
- `Date` / `Math.random` 직접 사용 금지 — `jest.useFakeTimers()` 또는 시드 고정.
- 테스트 안에 `console.log` 잔존 금지.
- `__tests__/` 밖에 단위 테스트 파일 생성 금지.

## 참고

- 기술 스택(테스트 도구 포함) → [CLAUDE.md](../../CLAUDE.md)의 「기술 스택」
- 테스트 대상 화면의 사양 → [docs/screens/{도메인}.md](../../docs/screens/) · 도메인 용어 → [docs/plan_spec.md](../../docs/plan_spec.md)
