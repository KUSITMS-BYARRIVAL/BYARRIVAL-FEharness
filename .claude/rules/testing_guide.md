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
- **Maestro** — E2E 전용. Jest로 E2E 작성 금지. (아직 미설치 — 처음 도입할 때 사용자와 함께 세팅)

## 작성 규칙

- **위치**: 대상 파일과 같은 폴더의 `__tests__/`에 co-location (리뷰 게이트 훅이 이 위치에서만 테스트를 찾는다).
  - 예: `src/lib/__tests__/cn.test.ts`, `src/components/calendar-section/__tests__/calendar-section.test.tsx`
  - **`src/app/` 안에는 테스트를 두지 않는다** — Expo Router가 `app/`의 파일을 전부 라우트로 인식한다.
- **대상**: `components` / `hooks` / `stores` / `utils` / `lib` / `screens/**/_components`.
  - 화면 파일(`screens/{도메인}/{화면}.tsx`, 예: `ride/condition.tsx`)은 단위 테스트 대상이 아니다 — 조립·화면 이동은 E2E(Maestro)로 확인한다.
- **파일명**: 대상 파일명 + `.test.ts(x)` (예: `use-debounce.test.ts`).
- 구현 세부사항(내부 state, 훅 호출 순서)이 아니라 **실제 동작과 결과**를 검증한다.
- `describe` / `it` 설명 문구는 **한국어**로 작성한다.
- E2E 플로우는 루트 `.maestro/`에 kebab-case `.yml` (예: `.maestro/login-flow.yml`). 기능 흐름이 완성된 뒤에 추가한다.

## 금지

- 실제 백엔드 호출 금지. API 모킹 방식은 **미정** — 모킹이 필요하면 사용자에게 먼저 확인.
- `Date` / `Math.random` 직접 사용 금지 — `jest.useFakeTimers()` 또는 시드 고정.
- 테스트 안에 `console.log` 잔존 금지.
- `__tests__/` 밖에 단위 테스트 파일 생성 금지.

## 참고

- 기술 스택(테스트 도구 포함) → [CLAUDE.md](../../CLAUDE.md)의 「기술 스택」
- 테스트 대상 화면의 사양 → [docs/screens/{도메인}.md](../../docs/screens/) · 도메인 용어 → [docs/plan_spec.md](../../docs/plan_spec.md)
