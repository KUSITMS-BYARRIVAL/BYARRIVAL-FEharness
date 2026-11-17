# 화면 사양 — 인증 (`(auth)/`)

> 표기: **[확정]** 팀 논의로 확정 · **[미정]** 구현 시 임의로 정하지 말고 확인 · **[임시]** 적힌 용도에만 쓰는 잠정안. 현재 상태만 유지하고 과거는 덮어쓴다.

## 인트로 (`intro.tsx`)

- **[확정]** 배경 일러스트 · 로고 · '오늘의 컨디션에 맞게 딱 맞는 뉴스를 큐레이션해드려요'
- **[확정]** 버튼 없이 화면 전체를 누르면 로그인(`sign-in`)으로 이동한다 (replace)
- **[임시]** 배경은 정적 이미지. 디자인에서 Lottie 애니메이션을 받으면 교체한다
- 자동 이동 · 최소 노출 시간은 plan_spec §5 (인트로 작업 시에만 확인)
- **[확정]** 저장된 세션이 있으면 인트로 · 로그인을 건너뛰고 온보딩 / 홈으로 (plan_spec §4)

## 로그인 (`sign-in.tsx`)

사용 API: `POST /auth/login`

- **[확정]** 히어로 이미지 · '반가워요!' · '도착까지와 함께 이동길을 더 가치있게 보내요.' · Apple / 카카오 로그인 버튼
- **[확정]** 소셜 SDK로 받은 토큰(카카오 access token · Apple identity token)을 `POST /auth/login`으로 보내 서비스 토큰을 받는다
- **[확정]** 응답에 따라 이동 — 약관 미동의 → 약관 / 온보딩 미완료 → 온보딩 / 둘 다 완료 → 홈
- **[임시]** 약관 화면이 없어 약관 미동의도 온보딩(`nickname`)으로 보낸다. 온보딩 완료 회원은 홈으로 (replace)
- **[확정]** SDK — Apple `expo-apple-authentication` · 카카오 `@react-native-kakao` ([decisions/social_login_sdk.md](../decisions/social_login_sdk.md)). Apple 버튼은 iOS에서만 보인다
- **[확정]** 카카오는 카카오톡 앱이 설치돼 있으면 앱으로 로그인하고, 없거나 앱 로그인이 실패하면 카카오계정(웹) 로그인으로 넘어간다 (SDK `login()` 기본 동작)
- **[확정]** 소셜 로그인 창을 닫으면 아무 안내 없이 머문다. SDK 오류는 토스트, 서버 오류(`SOCIAL_AUTH_FAILED` 등)는 서버 문구로 토스트
- **[미정]** 약관 화면 — 라우트 · 디자인 없음 (`GET /terms` · `POST /terms/agreements`)
- **[확정]** 온보딩 중간에 나갔다가 다시 로그인하면 저장된 값으로 이어서 진행한다 (`GET /users/me/onboarding`)
- **[임시]** 개발 빌드(`__DEV__`) 전용 DEV 토큰 로그인 버튼 (`_components/dev-token-login.tsx`, 화면 오른쪽 아래) — 소셜 로그인 없이 백엔드에서 받은 access · refresh token을 붙여넣어 로그인한다. 소셜 로그인이 시뮬레이터에서 동작하거나 테스트 로그인 API가 생기면 **출시 전 삭제** (컴포넌트 · `sign-in.tsx`의 `{__DEV__ && <DevTokenLogin />}` · 테스트)
