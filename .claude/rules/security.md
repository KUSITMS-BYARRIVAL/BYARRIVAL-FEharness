---
description: 보안 규칙 (API 통신·환경변수 취급 시)
paths:
  - 'src/apis/**'
  - 'src/lib/api-client.ts'
  - 'src/stores/auth-store.ts'
  - '.env*'
---

# Security

> 이 파일: API 코드나 `.env`를 다룰 때 지킬 보안 규칙 (환경변수, 키 노출, 인증 정보).

## .env 파일 처리

- `.env.example` 외 `.env.*` 직접 수정 절대 금지.
- 변경이 필요하면 변경값과 키 이름만 사용자에게 알리고, 사용자가 직접 편집한다.
- `.env*` 파일을 커밋에 포함시키지 말 것.

## API Key 노출

앱 코드에서 읽는 환경변수는 `EXPO_PUBLIC_` 접두사가 붙어 **앱 번들에 그대로 들어간다** — 앱을 디컴파일하면 누구나 볼 수 있으므로 "앱 안에 숨긴 키"는 없다.

- `EXPO_PUBLIC_`으로 둬도 되는 값: API base URL처럼 공개돼도 문제없는 값만.
- 시크릿 키가 필요한 외부 API는 앱에서 직접 호출하지 않는다 (백엔드를 거친다). 필요하면 구현 전에 사용자에게 먼저 확인한다.

## 인증 정보

- 인증: 소셜 로그인(`POST /auth/login`) → access · refresh 토큰. 401이면 `POST /auth/reissue`로 재발급
- 토큰은 `expo-secure-store`에만 저장한다. AsyncStorage · Zustand persist 등 평문 저장소 금지 (Zustand `auth-store`는 메모리 상태만)
- 토큰 · 개인정보를 `console.log` · 에러 메시지 · 토스트에 남기지 않는다
- 로그아웃 · 재발급 실패 시 토큰 삭제 + `queryClient.clear()`로 캐시를 비운다 (이전 사용자 데이터가 남지 않게)
