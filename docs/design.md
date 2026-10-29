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

## 미정

정해지기 전까지 임의로 결정하지 말고 사용자에게 확인한다.

- 아이콘 사용 방식 (SVG · 아이콘 라이브러리 등) — 아이콘이 필요하면 임의로 라이브러리를 추가하지 말 것
- 그림자(shadow) 토큰
