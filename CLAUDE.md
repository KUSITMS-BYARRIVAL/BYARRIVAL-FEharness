# BYARRIVAL

대중교통 이동 시간에 맞춰 컨디션에 맞는 뉴스를 가볍게 읽고 성취를 쌓는 자기계발 앱 (Expo / React Native)

> 이 파일: 매 세션 항상 읽히는 프로젝트 전역 지침 (작업 원칙, 스택, 폴더 구조, 검증, 금지 사항). 파일 유형별 세부 규칙은 `.claude/rules/`.

## Engineering Guidelines

가정하지 말 것. 혼란은 숨기지 말고 표면화할 것. **트레이드오프:** 속도보다 신중함 우선 — 사소한 작업은 판단에 맡김.

작업 중 상태 업데이트를 포함한 모든 텍스트 응답은 한국어로 작성할 것 (최종 보고뿐 아니라 중간 진행 멘트도 포함).

**1. Think Before Coding** — 불확실하면 가정을 명시하고 질문. 해석이 여러 개면 나열, 임의로 고르지 않음. 더 단순한 대안이 있으면 제안. 비트리비얼 작업은 Plan Mode로 승인받은 후 구현 시작.

**2. Simplicity First** — 요청한 것만 구현. 미사용 추상화·유연성·에러 핸들링 금지. "시니어가 보면 과하다 할까?"가 판단 기준.

**3. Surgical Changes** — 건드린 코드만 수정, 인접 코드/포맷은 그대로. 발견한 dead code는 삭제 대신 언급. 내 변경으로 생긴 미사용 import/변수만 정리.

**4. Goal-Driven Execution** — 작업을 검증 가능한 목표로 전환 (예: "버그 수정" → "재현 테스트 작성 후 통과시키기"). 멀티스텝 작업은 단계별 계획 + 검증 방법을 먼저 제시.

---

## Expo는 계속 바뀐다 — 학습 데이터를 믿지 말 것

Expo는 SDK마다 breaking change가 있다. Expo · EAS · React Native API를 쓰는 코드를 작성하기 전에:

1. `package.json`의 `expo` 메이저 버전 확인 (현재 SDK 58)
2. 해당 버전 문서 확인: `https://docs.expo.dev/versions/v58.0.0/`
3. 그 외는 https://docs.expo.dev/llms.txt 색인에서 해당 페이지를 찾아 읽을 것. 기억으로 답하지 말 것

## 기술 스택

- Expo SDK 58 · React Native 0.88 · React 19 · TypeScript (strict)
- 라우팅: Expo Router
- 스타일: NativeWind v4 (Tailwind 3) + `cn()` ([src/lib/cn.ts](src/lib/cn.ts)), 디자인 토큰은 `src/theme/`
- 서버 상태: TanStack Query + Axios / 전역 상태: Zustand
- 인앱 브라우저: `expo-web-browser` (기사 원문 보기)
- 토큰 저장: `expo-secure-store`
- 이벤트 수집: PostHog (`posthog-react-native`) — 빌드 없이 OTA로 반영 가능한 범위만 사용
- 소셜 로그인: `expo-apple-authentication` · `@react-native-kakao/core`·`user` ([근거](docs/decisions/social_login_sdk.md)) — 네이티브 모듈이라 development build 필요
- 테스트: Jest (`jest-expo`) + React Native Testing Library
- 품질: ESLint (`eslint-config-expo`) · Prettier · Husky + lint-staged
- 패키지 매니저: npm / 빌드·배포: EAS

## 폴더 구조

```
src/
├ app/          # 경로 연결 (Expo Router) — 라우트 파일만. 컴포넌트·훅·유틸 두지 않음
├ screens/      # {도메인}/ 화면 + {도메인}/_components/ 도메인 전용 · {도메인}/_constants.ts 도메인 상수, _components/ · _constants.ts 도메인 간 공용
├ components/   # 도메인을 모르는 공통 컴포넌트
├ apis/         # {도메인 코드}-service.ts 도메인별 서비스 객체
├ stores/       # Zustand 스토어
├ hooks/        # queries/ GET 훅 · mutations/ 그 외 API 훅 (API 1개당 1개), 공통 커스텀 훅
├ lib/          # 외부 라이브러리 설정, 감싼 코드 (cn, api-client, query-client)
├ utils/        # 직접 만든 유틸 함수 (formatDate 등)
├ theme/        # 디자인 토큰 (colors, radius, typography)
├ mocks/        # API 연결 전 목데이터 ({도메인 코드}.ts)
└ types/        # api.ts 공통 API 타입 · {도메인 코드}/ 요청·응답 타입, 앱 전체 공통 타입
```

## 현재 단계: 퍼블리싱 · API 연동 병렬

UT가 끝나고 출시용 화면 퍼블리싱과 API 연동을 함께 진행하는 단계. 모든 화면이 API로 연결되면 이 섹션을 지운다.

- 화면 범위는 [docs/plan_spec.md](docs/plan_spec.md) 「화면 사양」 표에 있는 화면
- Swagger에 API가 있는 화면 → API 연동 ([docs/api_integration.md](docs/api_integration.md)) / 아직 없는 화면 → `mocks/`로 퍼블리싱하고 API가 나오면 교체
- Zustand 스토어는 화면 간 공유 상태 · 전역 UI(모달 · 토스트) · 인증(`auth-store`)에만 쓴다. 서버 데이터는 넣지 않는다
- 화면 안 UI 상태(선택한 칩, 입력값)는 `useState`로만 처리
- 세션·가드(`Stack.Protected`)로 첫 화면을 고른다 — 비로그인 → 로그인 / 약관 · 온보딩 미완료 → 온보딩 / 완료 → 홈 ([plan_spec.md](docs/plan_spec.md) §4)

## Expo 규칙

- 패키지 추가는 `npx expo install <package>` — npm install 금지 (SDK 호환 버전 자동 선택)
- `Link` · `router` · `useLocalSearchParams`는 `expo-router`에서 import
- `ios/` · `android/`는 CNG로 생성된다. 직접 만들거나 수정하지 말고 `app.json` · config plugin으로 설정
- 네이티브 코드가 있는 라이브러리를 추가하면 Expo Go가 아니라 development build 필요
- 서드파티보다 Expo 공식 모듈 우선

## 읽기 규칙

- 단순 질문 · 설명 요청 → 아래 **상황별 확인** 목록의 파일을 읽지 말 것. 단, 이 프로젝트의 도메인·라우트에 대한 질문이면 [docs/plan_spec.md](docs/plan_spec.md)만, 특정 화면에 대한 질문이면 `docs/screens/{도메인}.md`만 읽는다.
- 코드 작성 · 수정 작업 → 해당하는 항목만 Read로 읽고 시작.
- `.claude/rules/`의 룰은 매칭 파일을 **읽을 때** 자동 주입된다. 따라서 **새 파일을 처음 만들 때는** 주입이 늦으므로 [code_style.md](.claude/rules/code_style.md)를 먼저 직접 Read할 것. 새 테스트 파일을 만들 때는 [testing_guide.md](.claude/rules/testing_guide.md)도 먼저 Read할 것.

## 상황별 확인

- 새 기능 설계 · 도메인 판단 · 라우트 추가 시 → [docs/plan_spec.md](docs/plan_spec.md) 해당 섹션
- 기술 선택·구조 결정의 근거가 필요할 때 → [docs/decisions/README.md](docs/decisions/README.md)의 「결정」 표를 훑고, 걸리는 항목의 파일만 읽을 것
- API 코드를 처음 만들거나 화면을 mocks → API로 바꿀 때 → [docs/api_integration.md](docs/api_integration.md) (규칙은 `.claude/rules/api.md`가 자동 주입)
- 화면 작업 시 → `docs/screens/{도메인}.md`만 (도메인 = `src/screens/` 폴더 이름. 예: 홈 화면 → `home.md`). plan_spec 전체를 읽지 말 것
- UI 작성 · 스타일(색·글꼴·간격·둥글기) 수정 시 → [docs/design.md](docs/design.md)
- 이벤트 수집 코드 추가 · 수정 시 → [docs/analytics_events.md](docs/analytics_events.md)
- Expo · RN API 사용 시 → 위 「Expo는 계속 바뀐다」의 문서 / 그 외 새로운·불확실한 라이브러리 API → context7 MCP
- 디버깅·이상 증상 발견 시 → [docs/learnings/README.md](docs/learnings/README.md)의 「증상」 표를 먼저 훑고, 걸리는 항목의 파일만 읽을 것
- 구현 패턴 참고가 필요할 때 → [docs/learnings/README.md](docs/learnings/README.md)의 「패턴」 표

## 작업 흔적

- 새로 알게 된 패턴 · 주의점 · 재현하기 까다로웠던 오류 기록 → [docs/learnings/](docs/learnings/) (`/learnings`). 파일 추가 시 같은 폴더 `README.md` 색인에 반드시 한 줄 추가
- 되돌리기 어렵거나 다시 논쟁날 결정 기록 → [docs/decisions/](docs/decisions/). 기록 대상 기준과 색인 규칙은 같은 폴더 `README.md` 참고
- 작업 중 임시 메모 (작업 종료 후 삭제 — 비어있는 게 정상 상태) → [.dev/scratchpad/](.dev/scratchpad/)
- `.dev/` 하위는 전부 git 미추적 로컬 전용 (세션 로그 · 스크래치패드)

## 산출물 / 검증

- 작업 완료 선언 전 반드시: `npm run lint` · `npm run typecheck` (CI `pr-check.yml`과 동일)
- 포맷: `npm run format:check` / 의존성·설정 진단: `npx expo-doctor` (SDK와 안 맞는 버전은 `npx expo install --fix`)
- 단위 테스트: `npm test` (Jest) — 대상 파일과 같은 폴더의 `__tests__/`에 co-location, `app/` 내부 제외. 자세한 규칙은 [testing_guide.md](.claude/rules/testing_guide.md)
- 빌드: 로컬 시뮬레이터 확인은 `npx expo prebuild --platform ios --clean` 후 Xcode ▶ Run (`run:ios`는 애플 로그인 권한 때문에 인증서 필요, [상세](docs/learnings/ios_local_simulator_build.md)) · 배포·공유 빌드는 EAS (`npx eas-cli@latest build`)
- 장시간 명령(`npm test` / `npm run lint` / `npm run typecheck`)은 `run_in_background: true`로 실행

## 자동 리뷰 게이트

훅이 아래를 강제한다. 차단 메시지를 받으면 우회하지 말고 해당 스킬을 실행할 것.

- `src/components/`·`src/hooks/`(`queries/`·`mutations/` 제외)·`src/stores/`·`src/utils/`·`src/lib/`·`src/screens/**/_components/` 변경에 대응 테스트가 없으면 턴 종료 시 `/test` 지시 (세션당 1회)
- `src/apis/`·인증·`.env` 변경 시 턴 종료 시 `/security-review` 지시 (세션당 1회)
- `/quality-review` 없이 `gh pr create`·`/pr` 실행 시 **차단**

## 영구 금지

- `git add -A` / `git add .` (민감 파일 우회 위험)
- `--no-verify`, `--amend`, `--no-gpg-sign`
- `.env.example` 제외 `.env.*` 직접 수정
- API key · 시크릿에 `EXPO_PUBLIC_` 접두사 (앱 번들에 그대로 포함됨)
- OMC `ralph` / `ralplan` 스킬 추천 · 실행 (토큰 비용)
