# API 연동

> 이 파일: API 연동 순서와 코드 예시. **API 코드를 처음 만들거나 화면을 mocks → API로 바꿀 때만** 읽는다. 항상 지킬 규칙은 [.claude/rules/api.md](../.claude/rules/api.md) · [code_style.md](../.claude/rules/code_style.md), 도메인 배정은 [plan_spec.md](plan_spec.md) §2.

## Swagger

- UI: `https://<BACKEND_HOST>/swagger-ui/index.html`
- OpenAPI JSON: `https://<BACKEND_HOST>/v3/api-docs` — 경로 · 요청 · 응답 스키마는 여기서 확인한다
- API는 하나씩 추가되는 중이다. 화면에 필요한 API가 없으면 `mocks/`로 두고 사용자에게 알린다
- 서버 base URL은 `.env`의 `EXPO_PUBLIC_API_BASE_URL` (값은 사용자가 직접 넣는다)

## 폴더

```
src/
  lib/
    api-client.ts            # 공통 axios 인스턴스 + 인터셉터
    query-client.ts          # QueryClient + 전역 에러 처리
  apis/
    {도메인 코드}-service.ts  # 도메인별 서비스 객체 (예: ride-service.ts)
  hooks/
    queries/use-get-xxx.ts   # GET API 1개당 훅 1개
    mutations/use-xxx.ts     # GET 외 API 1개당 훅 1개
  types/
    api.ts                   # ApiResponse · ApiError 등 공통 타입
    {도메인 코드}/{도메인 코드}.types.ts    # 도메인별 요청·응답 타입
    {도메인 코드}/{도메인 코드}.mappers.ts  # 요청·응답 형식 변환
  stores/
    auth-store.ts            # 토큰, 온보딩 완료 여부
```

## 화면 하나를 mocks → API로 바꾸는 순서

1. 화면 사양(`docs/screens/{도메인}.md`)에서 그 화면이 쓰는 API 확인 → Swagger에서 스키마 확인
2. `types/{도메인 코드}/{도메인 코드}.types.ts`에 요청·응답 타입 추가 (서버 형식이 화면에 안 맞으면 `.mappers.ts`)
3. `apis/{도메인 코드}-service.ts`에 메서드 추가 (이름 = Swagger operationId)
4. `hooks/queries/` 또는 `hooks/mutations/`에 훅 추가
5. 화면에서 `mocks/` import를 훅으로 교체 → 4가지 상태(로딩 · 에러 · 빈 데이터 · 정상) 처리
6. 그 화면만 쓰던 목데이터 삭제 (다른 화면이 아직 쓰면 남긴다)
7. 화면 사양의 "사용 API" · [임시] 항목 갱신

## 공통 코드

### axios 인스턴스

```tsx
// src/lib/api-client.ts
export const baseApi = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// 요청 인터셉터: 저장된 accessToken을 Authorization 헤더에 붙인다
baseApi.interceptors.request.use((config) => {
  ...
});

// 응답 인터셉터
// - 401: 토큰 재발급(POST /auth/reissue) 후 원래 요청 재시도 (동시 401이어도 재발급은 1번만)
// - 재발급 실패: 로그아웃 처리 → Stack.Protected가 (auth)로 이동
// - 그 외 에러: toApiError()로 변환해서 reject
baseApi.interceptors.response.use(
  (res) => res,
  async (error) => {
    ...
  },
);
```

### 공통 타입

```tsx
// src/types/api.ts
export type ApiResponse<T> = { success: boolean; code: string; message: string; data: T };

export class ApiError extends Error {
  status: number | null; // null = 네트워크/타임아웃
  code: string;          // 서버 code 그대로 (예: SOCIAL_AUTH_FAILED)
  ...
}

// axios 에러 → ApiError (서버 code·message를 꺼내 담는다)
export function toApiError(error: unknown): ApiError { ... }

// 모든 훅의 error를 ApiError 타입으로 지정 → error.code, error.message 바로 사용
declare module '@tanstack/react-query' {
  interface Register { defaultError: ApiError }
}
```

서버 응답 예:

```json
{ "success": true,  "code": "string", "message": "string", "data": { ... } }
{ "success": false, "code": "SOCIAL_AUTH_FAILED", "message": "소셜 로그인 인증에 실패했습니다." }
```

에러 응답 스키마는 Swagger에 없다. 위 형식을 기준으로 한다.

### Query 훅

```tsx
// src/hooks/queries/use-get-me.ts
export function useGetMe() {
  return useQuery<User>({
    queryKey: ['user', 'me'],
    queryFn: userService.getMe,
  });
}

// src/hooks/mutations/use-update-me.ts
export function useUpdateMe() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: userService.updateMe,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['user', 'me'] }),
  });
}
```

### 화면

```tsx
// 조회
const { data, isPending, isError, error, refetch } = useGetTrendingNews();

if (isPending) return <Loading />;
// 실패는 전역 토스트가 알린다. 에러 화면이 필요하면 훅에 meta: { skipToast: true } 후:
// if (isError) return <Error message={error.message} onRetry={refetch} />;
if (data.length === 0) return <Empty />;
return <TrendingList data={data} />;

// mutation — 토스트 대신 직접 표시할 땐 meta: { skipToast: true }
const { mutate, error } = useUpdateMe();
```

## 인증

- 토큰은 `expo-secure-store`에 저장한다 ([security.md](../.claude/rules/security.md))
- 로그아웃 시 토큰 삭제 + `queryClient.clear()`로 캐시도 비운다
- 세션 · 가드(`Stack.Protected`) 도입은 [plan_spec.md](plan_spec.md) §5
