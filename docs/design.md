# Design

> 이 파일: UI 스타일의 단일 출처 — 색·타이포·둥글기·간격을 어떤 클래스로 쓰는지. 새 컴포넌트/UI 작성 시 읽는다.

## 토큰 원칙

- 디자인 토큰 원본은 `src/theme/`(Figma 토큰: `colors.js` · `typography.js` · `radius.js`)이고, `tailwind.config.js`에 등록돼 클래스로 쓴다.
- **토큰 값 추가·수정은 팀 결정 사항이다.** 필요한 토큰이 없으면 임의로 추가하지 말고 사용자에게 먼저 확인한다.
- 클래스는 항상 `cn()`([src/lib/cn.ts](../src/lib/cn.ts))으로 합친다 — 타이포 토큰끼리 충돌할 때 `cn()`이 정리한다.
- 색상 hex·폰트 크기 등 값을 컴포넌트에 하드코딩하지 않는다. className을 쓸 수 없는 prop(`placeholderTextColor`, `ActivityIndicator`의 `color` 등)은 `@/theme/colors`의 `SEMANTIC` · `PALETTE` 값을 import해서 넘긴다.

## 색상

Tailwind 기본 색(`blue-500` 등)은 제거돼 있고 우리 팔레트만 존재한다.

- **시맨틱 토큰 우선** — 용도에 맞는 접두사에서만 쓴다.

| 용도 | 예시 |
| --- | --- |
| 글자 | `text-strong`, `text-primary`, `text-secondary`, `text-tertiary`, `text-brand`, `text-danger`, `text-on-fill-default` |
| 배경 | `bg-default`, `bg-white`, `bg-btn-brand`, `bg-btn-disabled`, `bg-card-white`, `bg-category-tech` |
| 테두리 | `border-*` (`src/theme/colors.js`의 `SEMANTIC.border`) |

- 맞는 시맨틱 토큰이 없을 때만 팔레트(`bg-green-500`, `text-grey-700` 등)를 쓴다.
- 전체 목록은 `src/theme/colors.js`의 `SEMANTIC`(시맨틱) · `PALETTE`(팔레트).

## 타이포그래피

- `text-{토큰}`(예: `text-body1-r`) 하나로 크기·행간·굵기가 함께 적용되므로 `text-[16px]` · `font-bold` · `leading-*`를 따로 쓰지 않는다.
- 전체 목록은 `src/theme/typography.js`의 `TYPOGRAPHY`.

## 둥글기

Tailwind 기본 radius도 교체돼 아래만 존재한다 (`rounded-lg` 등은 없음).

| 클래스 | 값 |
| --- | --- |
| `rounded-none` | 0 |
| `rounded-sm` | 8px |
| `rounded-md` | 16px |
| `rounded` | 20px |
| `rounded-xl` | 24px |
| `rounded-full` | 999px |

## 간격

- Tailwind 기본 스케일을 쓴다. Figma 값이 스케일에 정확히 일치하면 이름 있는 클래스(`p-4`, `gap-2.5`), 없으면 arbitrary(`p-[18px]`).
- 가까운 스케일로 근사하지 않는다.
- 화면 하단 여백은 iOS·Android 안전 영역을 함께 고려한다 (`bottom` = `useSafeAreaInsets()`).
  - Figma 여백이 인디케이터 영역을 포함하면 (하단 고정 버튼 등): `paddingBottom: Math.max(bottom, Figma 여백)`
  - 인디케이터 영역이 따로 있으면 (탭바·바텀시트): `paddingBottom: bottom + 인디케이터 위 여백`

## 아이콘

- Figma SVG를 `assets/icons/{name}.svg`로 두고, `assets/icons/index.ts`에 `파일명 PascalCase + Icon` 이름으로 export한다. 아이콘 라이브러리는 쓰지 않는다.
  - 사용: `import { ArrowLeftSIcon } from "@/assets/icons";` (`.svg` 직접 import는 ESLint가 막는다)
- 색·크기는 사용처에서 prop으로 정한다: `<ArrowLeftSIcon color={SEMANTIC.icon.brand} width={32} height={32} />`. 색·크기별로 파일을 나누지 않는다.
  - SVG의 `stroke`/`fill`은 `currentColor`로 바꾸고, `viewBox`는 지우지 않는다 (지우면 크기 조절이 안 된다).
  - 예외: Figma에서 크기별로 그림(비율·선 굵기)이 다르면 파일을 나눈다 (`arrow-left-s.svg`·`arrow-left-l.svg`).
- Jest에서는 `.svg`가 `SvgMock`으로 대체된다 (`__mocks__/svg-mock.js`).

## 미정

정해지기 전까지 임의로 결정하지 말고 사용자에게 확인한다.

- 그림자(shadow) 토큰
