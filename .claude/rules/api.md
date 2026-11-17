---
description: API 연동 규칙 (서비스 · Query 훅 · API 타입 · axios/QueryClient 작성 시)
paths:
  - 'src/apis/**'
  - 'src/hooks/queries/**'
  - 'src/hooks/mutations/**'
  - 'src/types/**'
  - 'src/lib/api-client.ts'
  - 'src/lib/query-client.ts'
---

# API

> 이 파일: API 코드를 읽고 쓸 때 지킬 규칙. 파일 배치·이름은 `code_style.md`, 코드 예시와 연동 순서는 [api_integration.md](../../docs/api_integration.md).

## 작성 전

- API 함수를 쓰기 전에 Swagger(`/v3/api-docs`)에서 해당 API의 경로 · 요청 · 응답 스키마를 확인한다. 기억이나 추측으로 쓰지 않는다 (주소는 api_integration.md)
- Swagger에 없는 API는 만들지 않는다 — 화면은 `mocks/`로 두고 사용자에게 알린다

## axios (`lib/api-client.ts`)

- 인스턴스는 `baseApi` 하나만 쓴다. 서비스에서 `axios`를 직접 import 금지
- 인터셉터에서 토스트 · 화면 이동 같은 UI 처리 금지. 에러는 `toApiError()`로 `ApiError`로 바꿔 reject만 한다
- 401 → 토큰 재발급(`POST /auth/reissue`) 후 원래 요청 재시도. 동시에 여러 요청이 401이어도 재발급은 1번만

## 서비스 (`apis/`)

- 서비스 함수는 `res.data.data`만 반환한다. `data`가 없는 응답은 `ApiResponse<null>`
- 서버 응답 형식: `{ success, code, message, data }`. 실패 시 `data` 없음

## Query 훅 (`hooks/queries` · `hooks/mutations`)

- 에러 타입은 `ApiError`로 전역 등록돼 있다 — `useQuery<User>`처럼 **데이터 타입만** 적는다
- 쿼리 키는 따로 모으지 않고 훅 안에 `['도메인 코드', 'API 이름', 파라미터]`로 직접 쓴다. 무효화할 때 같은 배열을 써야 하므로 형식을 지킨다
- mutation 성공 후 관련 데이터는 `invalidateQueries`로 갱신한다

## 에러 처리 위치

| 위치 | 처리 |
| --- | --- |
| `lib/api-client.ts` | 모든 에러를 `ApiError`로 변환 (UI 처리 X) |
| `lib/query-client.ts` | 조회 · mutation 실패 → 기본 토스트 / 네트워크 · 5xx만 재시도 |
| 화면 | 에러 화면 · 다른 모양이 필요한 조회 · mutation → `meta: { skipToast: true }` 후 직접 표시 ([임시] 에러 화면 디자인 전까지 조회 실패는 토스트만) |
