---
description: 코드 스타일 규칙 (src 하위 TS/TSX 작성 시)
paths:
  - 'src/**/*.ts'
  - 'src/**/*.tsx'
---

# Code Style

> 이 파일: `src/` 코드를 읽고 쓸 때 지킬 스타일·구조 규칙 (네이밍, 폴더별 책임, import 금지, RN 작성 규칙). 디자인 값은 [design.md](../../docs/design.md), 테스트는 `testing_guide.md`.

## 타입 선언

- 객체 타입 선언 키워드는 `interface`가 아닌 `type`을 사용한다.

## 네이밍

### 파일 · 폴더

| 대상 | 컨벤션 | 예시 |
| --- | --- | --- |
| 폴더명, 파일명 | kebab-case | `calendar-section/`, `user-card.tsx`, `format-date.ts` |
| 훅 파일 | `use-` 접두사 | `use-debounce.ts` |
| 스토어 파일 | `-store` 접미사 | `auth-store.ts` |
| 타입 파일 | `.types` 접미사 | `boarding-record.types.ts` |
| 테스트 파일 | 대상 파일명 + `.test` | `user-card.test.tsx` |
| barrel export | `index.ts` | `components/index.ts` |
| `docs/` 문서 (`.md`) | snake_case | `plan_spec.md`, `auth_token_storage.md` |

### Expo Router (`app/`)

| 대상 | 컨벤션 | 예시 |
| --- | --- | --- |
| 라우트 파일 | kebab-case (URL이 됨) | `user-profile.tsx` → `/user-profile` |
| 동적 라우트 | 대괄호 | `[userId].tsx` |
| 레이아웃 | `_layout` | `_layout.tsx` |
| 라우트 그룹 | 소괄호 (URL에 포함 안 됨) | `(tabs)/`, `(auth)/` |

### 코드 안의 이름

| 대상 | 컨벤션 | 예시 |
| --- | --- | --- |
| 컴포넌트 | PascalCase | `UserCard` |
| 함수, 변수 | camelCase | `getUserInfo`, `selectedDate` |
| 훅 | camelCase + `use` 접두사 | `useDebounce` |
| 타입, 인터페이스 | PascalCase | `BoardingRecord`, `UserCardProps` |
| 상수 값 | UPPER_SNAKE_CASE | `MAX_RETRY_COUNT` |
| boolean | `is`, `has`, `can` 접두사 | `isLoading`, `hasError` |
| 이벤트 핸들러 | 정의는 `handle`, props는 `on` | `handlePress` / `onPress` |

## 주석

- 주석은 **한국어**로 작성.
- 기본은 주석 없음. WHY가 비자명할 때만 한 줄 — 숨은 제약, 미묘한 invariant, 특정 버그 워크어라운드.
- WHAT을 설명하는 주석 금지(잘 지은 식별자가 이미 설명).

## 함수 길이

- **40줄 초과** 시 분리 검토 (JSX 포함 시 60줄까지 허용).
- 분리 기준은 "한 함수 = 한 책임". 단순히 줄 수를 줄이려고 의미 없는 헬퍼를 만들지 말 것.
- 화면 컴포넌트 본문이 길어지면 도메인 로직을 같은 폴더 내 `helpers.ts`로 추출.

## 파일·폴더 구조

폴더 트리는 [CLAUDE.md](../../CLAUDE.md) 「폴더 구조」 참고. 아래는 폴더별 책임과 금지 사항.

- **`app/`**: 라우트 파일만. `screens/`의 화면을 import해 렌더링만 하고 UI·비즈니스 로직 작성 금지. `_layout.tsx`는 네비게이터 정의
- **`screens/{도메인}/`**: 화면 컴포넌트 `{화면}.tsx` (예: `ride/condition.tsx`). 도메인 단위는 [plan_spec.md](../../docs/plan_spec.md) §5 라우트 구조를 따른다. HTTP 요청은 반드시 `hooks`를 통한다
  - 서버에서 오지 않는 고정 문구·선택지(예: 컨디션 단계, 온보딩 단계 수)는 `screens/{도메인}/_constants.ts`에 co-location한다. 여러 도메인이 같이 쓰면 `screens/_constants.ts` (예: 사용자 유형별 문구 `COMMUTE_WORDS`)
  - 컴포넌트 배치 기준:

    | 상황 | 위치 |
    | --- | --- |
    | Button, Chip, TextField처럼 도메인을 모름 | `components/` (디자인 시스템) |
    | 한 도메인 안에서만 씀 (예: ride의 여러 단계) | `screens/{도메인}/_components/` |
    | 서로 다른 도메인이 같이 씀 | `screens/_components/` |
- **`components/`**: 도메인을 모르는 공통 UI. `apis`·`stores`·Query 훅·`screens` import 금지 — 데이터는 props로 받는다
  - 한 파일 안에 컴포넌트가 2개 이상이면 별도 파일로 분리
- **`hooks/`**: Query 훅 + 공통 커스텀 훅. `components`·`screens` import 금지
  - Query 훅 배치(조회/변경 분리 여부)는 **미정** — API 작업 시작 시 결정. 그 전에 Query 훅을 만들 일이 생기면 사용자에게 먼저 확인
- **`apis/`**: 서버와의 HTTP 통신. 도메인별 파일로 배치, 신규 작성 전 기존 파일 확인
  - 파일 이름 규칙은 **미정** — API 작업 시작 시 결정. 그 전에 새 파일이 필요하면 사용자에게 먼저 확인
- **`stores/`**: Zustand 스토어. 서버 데이터는 넣지 않는다(TanStack Query 담당). UI(`components`·`screens`) import 금지
- **`lib/`**: 외부 라이브러리 설정·래핑 코드 (`cn`, axios 인스턴스, `queryClient` 등)
- **`utils/`**: 직접 만든 순수 함수. React 상태·UI 로직 포함 금지
- **`theme/`**: 디자인 토큰. 색상·radius·타이포 값을 컴포넌트에 하드코딩하지 말고 토큰 기반 클래스를 쓴다 (자세한 건 [design.md](../../docs/design.md))
- **`mocks/`**: API 연결 전 퍼블리싱용 목데이터. 도메인별 파일 `{도메인}.ts` (예: `article.ts`). `screens`에서만 import — `components`는 props로 받는다. API 연결 후 삭제
  - API 연결 후에도 남는 실제 서비스 문구는 mocks가 아니라 `_constants.ts`에 둔다
- **`types/`**: 앱 전체 공통 타입. 도메인 타입 배치 규칙은 **미정** — 도메인 타입을 새로 만들 일이 생기면 사용자에게 먼저 확인

의존성 금지 요약: `apis → hooks/components/screens/stores`, `hooks → components/screens`, `components → apis/stores/Query 훅/screens`, `components`·`screens`에서 axios 직접 호출, `utils`에 React 코드.

## React Native

- HTML 태그(`div`, `span`, `img` 등) 금지 — `View`, `Text`, `Pressable` 등 RN 컴포넌트 사용. 이미지는 `expo-image`의 `Image`
- 문자열은 반드시 `<Text>` 안에 둔다 (RN은 `View`에 텍스트를 직접 넣으면 에러)
- 스타일은 NativeWind `className` + `cn()` 우선. `style` prop은 애니메이션 값 등 className으로 안 되는 경우에만
- `TextInput`에는 `text-body*` 같은 행간 포함 타이포 클래스 금지 — iOS에서 영문 아래꼬리가 잘린다. `font-pretendard-*` + `text-[Npx]`로 지정 ([상세](../../docs/learnings/ios_textinput_line_height_clipping.md))

## 컴포넌트 재사용

- 비슷한 UI가 필요하면 새 컴포넌트를 복사해 만들지 말고, 기존 컴포넌트에 props(variant / className 등)를 추가해 재사용할 수 있는지 먼저 검토한다

## 일반

- 들여쓰기·세미콜론·따옴표는 ESLint / Prettier 설정을 따른다 (수동 결정 금지).
- 사용하지 않는 import / 변수는 본인 변경이 만든 것만 제거. 인접 dead code는 손대지 말 것.
