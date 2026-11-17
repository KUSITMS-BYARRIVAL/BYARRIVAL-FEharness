# 소셜 로그인 SDK — Apple은 expo-apple-authentication, 카카오는 @react-native-kakao

> 작성일: 2026-11-17

## 맥락

`POST /auth/login`은 카카오 access token 또는 Apple identity token을 받아 서비스 토큰을 발급한다. 토큰을 얻는 소셜 SDK는 프론트가 고른다. Expo SDK 58 · RN 0.88 · New Architecture 환경이고, 네이티브 설정은 CNG(config plugin)로만 한다.

## 결정

- Apple: `expo-apple-authentication` (Expo 공식 모듈). iOS에서만 버튼을 보인다 (`isAvailableAsync`)
- 카카오: `@react-native-kakao/core` + `@react-native-kakao/user` (3.2.x)
- SDK 호출은 `src/lib/social-auth.ts`에서만 한다. 사용자가 취소하면 에러가 아니라 `null`
- 카카오 네이티브 앱 키는 `EXPO_PUBLIC_KAKAO_NATIVE_APP_KEY`. `app.config.ts`가 키가 있을 때만 카카오 플러그인을 넣는다

## 근거

- Expo 공식 모듈 우선 (CLAUDE.md). Apple은 공식 모듈이 있다
- 카카오는 공식 Expo 모듈이 없다. `@react-native-kakao`는 Expo config plugin을 내장하고 New Architecture를 지원하며 최근(2026-11)까지 릴리스된다
- 카카오 플러그인은 키가 없으면 에러를 던져, 키를 받지 않은 팀원 · CI의 `expo start`가 깨지지 않게 조건부로 넣는다
- 네이티브 앱 키는 앱 번들 · URL scheme에 들어가는 공개 클라이언트 키라 `EXPO_PUBLIC_`로 둬도 된다 (security.md의 "공개돼도 되는 값")

## 버린 대안

- `@react-native-seoul/kakao-login` — 널리 쓰였지만 Expo 플러그인 설정이 별도이고 릴리스가 더 오래됐다
- `expo-auth-session`으로 카카오 웹 OAuth — 서버가 access token을 받으므로 앱에서 code를 토큰으로 바꿔야 하고, 카카오톡 앱 로그인을 쓸 수 없다
- Apple `AppleAuthenticationButton` — 디자인 시안의 공통 버튼(`SocialLoginButton`)을 쓴다. HIG 가이드를 따르는 커스텀 버튼은 허용된다

## 영향

- 둘 다 네이티브 모듈이라 Expo Go에서 동작하지 않고 development build를 다시 만들어야 한다
- 카카오 디벨로퍼스에 iOS 번들 ID · Android 패키지명과 키 해시를 등록해야 실제 로그인된다
