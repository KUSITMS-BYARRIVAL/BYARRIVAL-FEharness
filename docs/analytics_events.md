# 이벤트 수집 (PostHog)

> 이 파일: 이벤트 수집 방식과 이벤트 명세. **이벤트를 추가·수정하거나 분석 코드를 건드릴 때만** 읽는다. 기획 요청을 이벤트 하나씩 확정하면서 이 문서를 채운다 — 「이벤트 목록」에 없는 이벤트는 코드에 넣지 않는다.

## 수집 방식

### SDK

- `posthog-react-native` 하나만 쓴다. 빌드 없이 OTA로 1.0에 반영할 수 있다
  - 설치 전후 fingerprint 동일 (iOS · Android), 필요한 네이티브 모듈(`expo-file-system` · `expo-application` · `expo-device`)은 이미 빌드에 있음
  - `expo-localization`은 빌드에 없다 → `$locale` · `$timezone` 속성만 빠진다. **추가 설치 금지** (fingerprint가 바뀌어 OTA가 막힌다)
- 세션 리플레이(`posthog-react-native-session-replay`) · `@posthog/react-native-plugin`은 네이티브라 새 빌드가 필요하다 → 1.0에서는 쓰지 않는다
- 웹 스니펫이 아니라 `PostHogProvider`로 앱 전체(`src/app/_layout.tsx`)를 감싼다
- 호스트: US 클라우드 (`https://us.i.posthog.com`, `src/lib/analytics.ts`에 고정)

### 프로젝트 키 — dev · prod 분리

- **dev · prod 키를 나눈다.** 처음에는 "백엔드 서버가 하나라 서버 이벤트를 환경별로 나눌 수 없다"는 이유로 키 하나였는데, 기획의 「서버」 이벤트도 앱이 보내기로 바뀌어([근거](decisions/analytics_server_events_from_app.md)) 나눌 수 있게 됐다
  - dev 키: 로컬 `npx expo start`(`.env`) · EAS `development` 빌드 → 개발 중 누른 이벤트가 운영 데이터에 섞이지 않는다
  - prod 키: EAS `production` 빌드(TestFlight · App Store) · `production` 채널 OTA
  - TestFlight도 `production` 빌드라 팀원 테스트 데이터는 prod에 섞인다 → 보드에서 필터
- 키: `EXPO_PUBLIC_POSTHOG_KEY` (앱에 들어가는 공개 키라 `EXPO_PUBLIC_` 허용). OTA에 포함되도록 EAS 환경 변수에도 등록
- 테스트 데이터 구분: PostHog 보드에서 필터해서 본다 (기획 결정). **개발 처리 없음** — 앱은 이메일을 PostHog에 보내지 않는다

### 화면 기록

- `autocapture.captureScreens: false` — 기본값이 `true`라 **명시적으로 끈다**. Expo Router에서 화면 이름과 시점을 직접 관리하기 위함
- 화면 진입은 `posthog.screen(화면 이름)`으로 직접 기록
- `screen()`을 부르면 그 이름이 `$screen_name`으로 이후 모든 이벤트에 자동으로 붙는다 → 이벤트 속성에 화면 이름을 따로 넣지 않아도 된다
- 루트 레이아웃 한 곳에서 경로가 바뀔 때마다 아래 표로 이름을 찾아 `screen()`. 표에 없는 경로는 경로 그대로 보낸다 (새 화면을 빠뜨려도 기록은 됨 → 표에 추가)
- 지금 열린 그룹(비로그인 · 온보딩 · 홈)이 아닌 경로는 건너뛴다 — 가드가 그룹을 닫으면 이동 직전 경로가 그 그룹의 첫 화면(로그아웃 `/`, 로그인 `/sign-in`)으로 한 번 잡혀 가짜 진입이 기록된다
- 이름 규칙: `snake_case` · `{영역}_{화면}`. 온보딩과 마이 설정은 같은 항목이면 뒷부분을 맞춘다 (`onboarding_job` ↔ `my_job`). 기획 카드에 이름이 있으면 그 이름을 쓴다. 피그마 ID(`screen_id`)는 이름과 1:1이라 보내지 않는다

#### 화면 이름

출처: `기획` = 기획 카드의 `screen_name` / `개발` = 기획 카드에 없어 규칙에 맞춰 개발이 확정 (기획에 통보)

| 경로 | 화면 (피그마 ID) | 이름 | 출처 |
| --- | --- | --- | --- |
| `/sign-in` | 로그인 (ON-02) | `onboarding_login` | 기획 |
| `/terms` | 약관 동의 | `onboarding_terms` | 개발 |
| `/nickname` | 닉네임 | `onboarding_nickname` | 개발 — 온보딩 완료율 분모 |
| `/user-type` | 이동 유형 | `onboarding_situation` | 개발 |
| `/departure-time` | 출발 시각 (ONB-06) | `onboarding_commute_start` | 개발 |
| `/travel-time` | 이동 시간 | `onboarding_commute_time` | 개발 |
| `/interests` | 관심 카테고리 | `onboarding_category` | 개발 |
| `/job-group` | 직군 | `onboarding_job` | 개발 |
| `/region` | 지역 | `onboarding_region` | 개발 |
| `/complete` | 온보딩 완료 (F2) | `onboarding_complete` | 개발 |
| `/` | 홈 (HM-01 · HM-02) | `home` | 기획 |
| `/notifications` | 알림함 (HM-05) | `notifications` | 기획 |
| `/trending` | 트렌딩 전체보기 | `top10` | 개발 — `home_aggregating_view`의 `screen` 값과 맞춤 |
| `/smalltalk` | 스몰토크 목록 (ED-01) | `smalltalk` | 개발 |
| `/ride/condition` | 컨디션 (RD-01) | `route_condition` | 기획 |
| `/ride/select` | 카드 선택 (RD-02) | `route_pick_cards` | 기획 |
| `/ride/boarding-pass` | 탑승권 (RD-05) | `route_boarding_pass` | 기획 |
| `/ride/stop` | 정거장 (RD-06) | `route_stop` | 개발 — 정거장이 바뀌어도 경로가 같아 진입 1회 |
| `/ride/arrival` | 도착 (RD-07) | `arrival` | 기획 |
| `/quiz` | 퀴즈 | `quiz` | 개발 — 퀴즈 완료율 분모 |
| `/quiz/result` | 퀴즈 결과 (RD-10) | `quiz_result` | 기획 |
| `/archive` | 보관함 기사 탭 | `saved_article` | 개발 |
| `/archive` (`tab=smalltalk`) | 보관함 스몰토크 탭 (BX-02) | `saved_smalltalk` | 기획 — 탭은 경로가 같아 `tab` 값으로 나눈다 |
| `/my` | 마이 | `my` | 개발 |
| `/profile` | 프로필 · 설정 | `my_settings` | 개발 |
| `/profile/edit` | 프로필 수정 | `/profile/edit` (경로 그대로) | 개발 |
| `/profile/travel-time` | 요일별 이동 시간 (MY-03) | `my_commute_time` | 기획 |
| `/profile/departure-time` | 요일별 출근 시간 (MY-04 · MY-05 시트) | `my_commute_start` | 기획 |
| `/profile/user-type` | 이동 상황 (MY-06) | `my_situation` | 기획 |
| `/profile/job-group` | 직군 (MY-07) | `my_job` | 기획 |
| `/profile/region` | 근무 지역 (MY-08) | `my_region` | 기획 |
| `/profile/interests` | 관심 카테고리 (MY-09) | `my_category` | 기획 |

### 사용자 식별

- 로그인 성공 시 `identify(서버 유저 ID)` — PostHog의 익명 ID를 DB 유저와 연결한다 (기기를 바꾸거나 재설치해도 같은 사람으로 묶이고, DB와 대조할 수 있다). `login_complete`보다 먼저 부른다
- 앱을 켤 때 이미 로그인 상태면 내 정보(`/users/me`)의 `userId`로도 `identify` — PostHog OTA 전에 로그인한 사용자는 로그인 화면을 다시 거치지 않아 익명으로 남는다. 같은 ID로 여러 번 불러도 된다
- 로그아웃 · 회원 탈퇴 시 `reset()`
- 사용자 속성은 1차에서 넣지 않는다 (`identify`는 ID만). 기획 요청 `job` · `region` · `commute_band` · `acq_source` · `route_mode`는 정의가 정리되면 추가 — 추가 전에 쌓인 이벤트는 그 속성으로 나눠 볼 때 빈칸일 수 있다

### 개인정보 숨기기

- 터치 자동 수집(`captureTouches`)을 켜지 않으므로 `ph-no-capture`는 쓰지 않는다 — 켜면 누른 글자가 함께 기록된다 ([근거](decisions/analytics_click_tracking.md))
- 이벤트 속성에 개인정보 · 기사 제목을 넣지 않는다

### 이벤트 종류별 방법

| 방식 | 방법 |
| --- | --- |
| 자동 | `captureAppLifecycleEvents: true`(기본값) → `Application Installed` · `Opened` · `Became Active` · `Backgrounded` 자동 기록 |
| 코드 | `track()` 래퍼 함수(내부에서 `posthog.capture`) 1개를 두고 발생 지점마다 한 줄. 기획의 「클릭 자동」도 코드로 한다 — `captureTouches`는 켜지 않음 ([근거](decisions/analytics_click_tracking.md)). 기획의 「서버」도 앱이 API 성공 응답을 받은 직후 코드로 보낸다 — 백엔드 수정 없음 ([근거](decisions/analytics_server_events_from_app.md)) |

### 에러 수집

- JS 에러를 PostHog `$exception` 이벤트로 보낸다 (Error tracking 화면에서 확인)
  - 화면을 그리다 난 에러: 루트 `PostHogErrorBoundary`(`src/app/_layout.tsx`)가 잡아 보내고 에러 화면(`screens/_components/error-fallback.tsx`)을 보여준다. 「다시 시도」는 바운더리를 초기화해 다시 그린다
  - 그 밖의 처리되지 않은 에러 · Promise rejection: `errorTracking.autocapture`(`src/lib/analytics.ts`)
  - console 수집은 켜지 않는다 — 켜면 바운더리가 잡은 에러가 두 번 수집된다
- 앱 키가 가리키는 PostHog 프로젝트마다 Error tracking 설정의 「Enable exception autocapture」를 켜야 한다. 꺼져 있으면 remote config가 자동 수집을 막는다
- 범위 밖 (네이티브 빌드 필요): 네이티브 크래시(`@posthog/react-native-plugin` + `nativeCrashes`), 소스맵 업로드. 그 전까지 스택은 번들 기준으로 보인다

### 배포 후 확인

- App Store Connect 「앱이 수집하는 개인정보」를 수집 항목에 맞게 갱신 (빌드 없이 수정 가능)
- 개발 빌드에서 PostHog 대시보드 Activity에 이벤트가 들어오는지 확인한 뒤 OTA 배포

## 이벤트 목록

기획 요청을 하나씩 확정해 채운다. 상태: `요청` (기획 목록에 있음) → `확정` (명세 합의) → `구현` (코드 반영) → `확인` (대시보드에서 수신 확인). `보류` = 화면이 아직 없음.

| 이벤트 | 방식 | 발생 시점 | 넣을 위치 | 속성 | 상태 |
| --- | --- | --- | --- | --- | --- |
| first_open | 자동 (`Application Installed`) | 설치 후 PostHog가 처음 실행될 때 (지운 뒤 재설치도 포함) | `PostHogProvider` 옵션 `captureAppLifecycleEvents` (기본값 `true`, 추가 코드 없음) | — | 구현 |
| push_open | 코드 | OS 푸시를 눌러 앱이 열릴 때 (꺼진 상태 · 백그라운드). 앱을 보고 있을 때 온 푸시는 OS 알림이 안 떠 해당 없음 | `screens/notifications/_hooks/use-open-push-notification.ts` `onPushOpened` 콜백 | `push_type` = 푸시 `data.type` 그대로 (`ROUTE_READY` · `ROUTE_INCOMPLETE` · `STREAK_BREAK` · `STREAK_MILESTONE` · `SMALLTALK` · `POPULAR_ARTICLE` · `SERVICE_NOTICE`). 유형별 클릭 수만 본다 (예: `ROUTE_READY` 푸시를 10명이 눌렀다). 발송 대비 비율은 보지 않음 | 구현 |
| card_add | 코드 | 후보 카드 담기 API 성공 직후 (빼기 · 한도 초과 토스트 · 실패는 제외). 추천 수용률의 분자 (분모는 `route_candidates_view`) | `screens/ride/select.tsx` `toggle`의 `addCard` `onSuccess` | `article_id` (number) = `articleId`, `category` (string) = `categoryName`. 기사 제목은 보내지 않음. 다시 담으면 또 기록되며 `card_remove`로 보정 | 구현 |
| card_remove | 코드 | 담은 카드 빼기 API 성공 직후. 담았다 뺀 비율(`card_remove` / `card_add`) · 추천 수용률 보정용 | `screens/ride/select.tsx` `toggle`의 `removeCard`에 `onSuccess` 추가 | `article_id` (number) = `articleId`, `category` (string) = `categoryName` | 구현 |
| article_open | 코드 | 운행 중 정거장의 [원문 보기] 탭 직후 (원문 열기 실패해도 기록). **원문 이동률은 운행 중 기준** — 홈 · 도착 · 트렌딩 · 인기 기사 푸시에서 원문을 여는 건 포함하지 않음. **현재 [원문 보기]를 눌러야 [다음 정거장]이 활성화**되므로, 다음으로 넘어간 정거장은 모두 기록된다 (서버 완독 `readStop`과 같은 시점) | `screens/ride/stop.tsx` `handleOriginalPress` | `route_id` (number) = `routeId`, `article_id` (number) = `stop.articleId` | 구현 |
| article_feedback | 코드 | [도움돼요] / [별로예요] 탭 직후. **화면 없음** — 버튼 디자인 확정 후 연결 | [미정] | `article_id` (number), `value` (string) = `helpful` \| `not_helpful` | 보류 |
| article_save | 코드 | 북마크 저장 API 성공 직후 (같은 아이콘의 해제는 이벤트 없음). 홈(HM-01)에는 북마크 버튼 없음. **기사 저장과 스몰토크 저장이 한 이벤트에 섞인다** — 분석 시 `talk_id` 유무로 나눠 본다 | 운행 정거장(RD-06): `screens/ride/stop.tsx` `handleBookmarkPress`의 `saveArticle` `onSuccess` / 스몰토크(ED-01): `screens/smalltalk/smalltalk.tsx` `toggleBookmark`의 저장(`saveSmalltalk`)에 `onSuccess` 추가 (화면은 먼저 바뀌는 낙관적 업데이트라, 성공 시점에 보낸다) | 운행: `article_id` (number) = `stop.articleId` / 스몰토크: `talk_id` (number) = `smalltalkId` (`article_id` 없음) | 구현 |
| share_click | 코드 | 공유 버튼 탭 직후. 실제 공유 여부는 알 수 없다 (iOS 공유 시트는 공유 · 닫기를 알려주지 않고, 정거장은 링크 복사만 함) → 공유 의도까지만 센다 | 운행 정거장(RD-06): `screens/ride/stop.tsx` `handleSharePress` / 도착(RD-07): `screens/ride/arrival.tsx` `handleShare`의 연타 방지 다음 | `share_type` (string) = `article_link` (정거장: 기사 링크 복사) \| `arrival_card` (도착: 결과 카드 이미지 공유) | 구현 |
| notification_item_click | 코드 | 알림함(HM-05) 항목 탭 직후 | `screens/notifications/notifications.tsx` 항목 `onPress` | `type` (string) = 서버 알림 `item.type` 그대로 (`push_open`의 `push_type`과 같은 값 — 푸시 vs 알림함 비교 가능) | 구현 |
| smalltalk_card_click | 코드 | 스몰토크 카드 탭 직후 (연결 뉴스 원문을 연다. 원문 열기 실패해도 기록) | 홈 에디터픽: `screens/home/home.tsx` `onSmalltalkPress` / 스몰토크 목록(ED-01): `screens/smalltalk/smalltalk.tsx` 카드 `onPress` | `talk_id` (number) = `smalltalkId`, `source` (string) = `home` \| `smalltalk_list` — 기획의 `editor_pick`은 두 화면이 모두 에디터픽이라 구분이 안 돼 화면 기준으로 바꿈 | 구현 |
| saved_item_open | 코드 | 보관함(BX-02) 항목 탭 직후 (원문을 연다. 원문 열기 실패해도 기록). 기사 · 스몰토크 탭 모두 | `screens/archive/_components/archive-list.tsx` 기사 카드 · 스몰토크 카드 `onPress` | `tab` (string) = `article` \| `smalltalk`, 기사 탭 `article_id` (number) = `articleId` / 스몰토크 탭 `talk_id` (number) = `smalltalkId` — 기획 `item_id` 대신 `article_save`와 같은 이름 | 구현 |
| onboarding_complete | 코드 | 온보딩 완료(F2) [출근길 시작하기] → 완료 API 성공 직후 (필수값 누락 실패는 제외). 완료 비율의 분모는 첫 화면 `onboarding_nickname` 화면 진입 수 — 별도 시작 이벤트 없음 | `screens/onboarding/complete.tsx` 버튼 `mutate`의 `onSuccess` (`setOnboarded()` 전) | `duration_sec` (number) = 온보딩 첫 화면(약관 또는 닉네임) 진입 ~ 완료 성공. 시작 시각은 메모리에만 있어, 중간에 앱을 껐다 다시 오면 다시 들어온 시각부터 잰다 (실제보다 짧을 수 있음) | 구현 |
| push_permission_result | 코드 | 권한 요청 결과가 나온 직후. 온보딩(ONB-06): 안내 다이얼로그 [알림 받기] → OS 팝업 응답, 또는 다이얼로그에서 넘김 / 프로필 알림 토글: 켤 때 OS 팝업 응답 (이미 거부해 설정으로 보내는 경우는 제외). 팝업 허용률용 — 현재 권한 보유 비율은 휴대폰 설정 변경이 이벤트로 안 잡히므로 서버 저장값으로 본다 | `screens/onboarding/departure-time.tsx` `allowNotification` · 다이얼로그 `onCancel` / `screens/profile/_hooks/use-notification-toggle.ts` `toggle`의 `requestNotificationPermission` 다음 | `result` (string) = `granted` \| `denied` \| `skipped`(온보딩 다이얼로그에서 넘김), `source` (string) = `onboarding` \| `profile` | 구현 |
| condition_select | 코드 | 컨디션(RD-01) [시작하기] → 노선 생성 성공 시 1회 (카드 탭마다 X — 최종값만). 기사가 없는 빈 노선(`EMPTY`)은 제외. 카드 선택 화면에서 돌아와 다시 고르면 또 기록된다 | `screens/ride/condition.tsx` `handleStart`의 `onSuccess` (`EMPTY` 분기 전) | `condition` (string) = 서버 값 그대로 `SUNNY` \| `NORMAL` \| `CLOUDY` \| `RAINY`, `time_to_select_sec` (number) = 화면 진입 ~ [시작하기], `is_default` (boolean) = 최종 선택이 미리 선택된 맑음인지 (다른 카드를 눌렀다 맑음으로 돌아와도 `true`) | 구현 |
| quiz_complete | 코드 | 마지막 문제 채점 성공으로 응답 `progress.finished`가 처음 `true`가 된 순간 1회 (결과 화면 진입 기준이 아님 — 결과 화면은 다시 보기 · 문제 없음으로도 다시 들어가 중복된다). 결과 화면을 안 보고 나가도 기록. 완료율 분모는 `quiz` 화면 진입 수 | `screens/quiz/quiz.tsx` `pick`의 `answerQuiz` `onSuccess` (이미 푼 문제 다시 보기에서는 채점 요청이 없음) | `score` (number) = `progress.correctCount`, `total` (number) = `progress.total` | 구현 |
| route_exit | 코드 | 운행 정거장에서 "운행을 멈출까요?" 다이얼로그 [멈추기] 탭 직후. 헤더 뒤로가기 · iOS 스와이프 · Android 뒤로가 모두 이 다이얼로그를 거친다 ([취소]는 제외, 완주 → 도착은 이탈 아님). 앱 강제 종료 · 백그라운드에서 안 돌아옴은 안 잡힘 → DB 미완주 노선으로 보완 | `screens/ride/stop.tsx` `confirmStop`의 `onConfirm` | `route_id` (number) = `routeId`, `station_index` (number) = `stopNumber` (1부터), `opened_count` (number) = 정거장 응답 `progress.readCount` (이전 진입 포함 · 원문을 열어야 다음으로 가므로 거의 `station_index - 1` + 현재 정거장 열람 여부), `elapsed_sec` (number) = **이번에 정거장 화면에 들어온 뒤** 경과 초 — 앱에 출발 시각이 없어 탑승 후 경과가 아님. 예: 1번 → 3번에서 멈춤 = 1~3번 전체 시간 / 홈에 나갔다 3번부터 이어 타면 3번 재진입부터 (앞서 보낸 시간 제외) | 구현 |
| home_aggregating_view | 코드 | '데이터를 집계중입니다'(서버 `status: "AGGREGATING"`)가 화면에 처음 보일 때, 화면 진입당 1회. 홈 · 트렌딩은 칩마다 집계중 여부가 달라 진입 시점이 아니라 집계중 칩이 보일 때 보낸다. 집계중 기준(사용자 30명 미만 등)은 백엔드가 정하고 세 화면 모두 같은 서버 값을 쓴다 | 홈 트렌딩 섹션 `screens/home/_components/trending-section.tsx` / 트렌딩 전체보기 `screens/trending/trending.tsx` / 도착 TOP 3 `screens/ride/arrival.tsx` | `screen` (string) = `home` \| `top10` \| `arrival`, `chip` (string) = 집계중인 칩의 직군 값 · 전체는 `all` (도착은 칩 없음 → 보내지 않음) | 구현 |
| error_view | 코드 | API 실패 전역 토스트가 보일 때 (모든 화면 공통). 오류 안내 화면은 아직 없어 토스트만. 화면이 직접 처리하는 오류(`meta.skipToast`, 예: 닉네임 중복)와 API가 아닌 토스트(원문 열기 · 공유 실패 등)는 제외. 조회 재시도(최대 2번)가 다 실패한 뒤 1회 | `lib/query-client.ts` `QueryCache` · `MutationCache` `onError`의 `skipToast` 확인 다음 | `code` (string) = `ApiError.code` (서버 코드 그대로, 네트워크 끊김 `NETWORK_ERROR`, 그 외 `UNKNOWN`). `screen`은 안 보냄 — `posthog.screen()`이 `$screen_name`을 이후 이벤트에 자동으로 붙인다 | 구현 |
| login_complete | 코드 | 소셜 로그인 API 성공 직후 (`identify` 다음). SDK 실패 · 사용자 취소 · API 실패는 `onSuccess`까지 오지 않아 제외. 자동 로그인(앱 재실행)은 해당 없음 | `hooks/mutations/use-social-login.ts` `onSuccess` (`startSession` 전). 세션이 저장되면 로그인 화면이 닫혀 화면 쪽 `mutate` 콜백은 불리지 않을 수 있다 | `method` (string) = 요청 `provider` 그대로 `KAKAO` \| `APPLE`, `is_new_user` (boolean) = 응답 `isNewUser` | 구현 |
| route_candidates_view | 코드 | 카드 선택(RD-02)에서 노선(후보 목록)을 받은 뒤 화면 진입당 1회. 홈에 나갔다 다시 들어오거나 컨디션을 다시 고르면 같은 노선도 또 기록된다 → 추천 수용률 분모는 `route_id`로 노선당 1번만 센다. 캐러셀이라 받은 카드를 다 본 건 아님. 빈 노선(`EMPTY`)은 이 화면에 오지 않아 기록 안 됨 (카드 0장인 날은 여기서 안 잡힘) | `screens/ride/select.tsx` `SelectContent` 처음 그려질 때 (노선을 받은 뒤에 마운트됨) | `route_id` (number) = `routeId`, `candidate_count` (number) = `cards.length` (받은 후보 수) | 구현 |
| route_start | 코드 | 탑승권(RD-05) [출발하기] → 출발 API(`POST /routes/{routeId}/departure`) 성공 직후. 기획의 "노선 생성 성공"은 컨디션 [시작하기]의 다른 API라 출발 API로 바로잡음. 연타는 `hasSentDepartRef`가 막아 1건. 완주율의 분모 | `screens/ride/boarding-pass.tsx` `handleDepart`의 `depart` `onSuccess` | `route_id` (number) = `routeId`, `article_count` (number) = `cart.count`, `expected_min` (number) = `cart.totalMinutes`, `available_min` (number) = `targetMinutes`, `condition` (string) = `route.condition` (컨디션별 완주율 분모용, 기획에 없던 값). `route_mode`(A/B 그룹)는 앱 · 응답에 없어 보류 | 구현 |
| route_complete | 코드 | 도착(RD-07) 진입 시 완주 API(`POST /routes/{routeId}/arrival`) 성공 직후, **호출 전 오늘 노선 상태가 `COMPLETED`가 아닐 때만** (운행 중 → 완주). 완주 API는 이미 완주했어도 같은 결과로 성공하고, 완주 후 홈 탑승 버튼으로 도착 화면에 다시 들어오면 또 불리므로 재전송을 막는다. DB 완주 수와 5% 넘게 다르면 누락 의심 (기획) | `screens/ride/arrival.tsx` `arrive` 호출 `useEffect` — 호출 전 `today.route.status` 확인 후 `onSuccess` | `route_id` (number) = `arrival.routeId`, `opened_count` (number) = `arrival.readCount` (원문을 열어야 완독이라 원문 이동 수와 같음), `duration_min` (number) = `arrival.usedMinutes` (출발~도착 분, 올림 — 기획 `duration_sec` 대신. 응답이 분 단위라 초로 바꾸면 정밀해 보이는 오해), `condition` (string) = `route.condition` (`route_start`와 짝, 컨디션별 완주율용, 기획에 없던 값) | 구현 |
| satisfaction_submit | 코드 | '오늘 뉴스 만족스러웠나요?' 응답 제출 직후. **화면 없음** — UI 디자인 확정 후 연결 | [미정] | `score` (number) 1~5, `trigger` (string) = `first_complete` \| `week2`, `replaced_activity` (string) = `short_form` \| `sns` \| `music` \| `sleep` \| `work` \| `other` \| `none` | 보류 |
| setting_change | 코드 | 마이 설정에서 값 저장 API 성공 직후. 설정 화면은 누르는 즉시(이동 시간은 −/+ 후 잠깐 기다렸다) 저장해 한 번 들어가서도 여러 번 기록될 수 있다 → 지표 "설정 변경 사용자 비율"은 사람 수로 센다. MY-04(요일별 출근 시간)는 이벤트 없음 — MY-05 시트에서 저장 | `screens/profile/` — `travel-time.tsx` `saveBase` · `saveWeekly` / `departure-time.tsx` `save` / `user-type.tsx` / `job-group.tsx` / `region.tsx` / `interests.tsx` `save`의 각 `mutate` `onSuccess` | `field` (string) = `commute_time`(MY-03 이동 시간) \| `commute_start`(MY-05 출근 시각) \| `situation`(MY-06 이동 상황) \| `job`(MY-07 직군) \| `region`(MY-08 지역) \| `category`(MY-09 관심 카테고리). 바꾼 값은 보내지 않음 | 구현 |

## 기획 명세와 다른 점

앱 동작 기준으로 확정했고 기획에 공유했다. 이벤트별 상세는 위 표.

- 수집 방식: 「클릭 자동」 · 「서버」도 모두 앱 코드로 보낸다 ([근거1](decisions/analytics_click_tracking.md) · [근거2](decisions/analytics_server_events_from_app.md)). PostHog Action 정의 · `ph-label` 없음
- 사용자 속성 5개 보류, 화면 이름은 `$pageview`가 아니라 `screen()` + 위 「화면 이름」 표 (`screen_id` 안 보냄)
- `first_open`: 1.0 설치 후 OTA 적용 전에 실행한 사용자는 실제 첫 실행보다 늦게 잡힌다
- **1.0은 OTA로 넣어 설치 후 첫 사용은 수집되지 않는다.** 스토어 바이너리에는 PostHog가 없고, 첫 실행 때 OTA를 받아 앱을 완전히 껐다 다시 켤 때부터 수집된다 → 초기 `onboarding_complete` · `login_complete` · 첫 운행 이벤트가 실제보다 적게 잡힌다. 1.0.1 빌드부터 해소
- `home_aggregating_view` (`screen=home`): 홈은 탭이라 마운트된 채 남아 「화면 진입당」이 아니라 앱을 다시 켤 때까지 1번 기록된다
- 지표 해석 주의: `article_open`은 [원문 보기]를 눌러야 다음으로 가서 거의 100% · `saved_item_open` 재열람률은 PostHog 도입 전 저장분 때문에 초기에 높다 · `setting_change` · `route_candidates_view`는 한 사람 · 한 노선에서 여러 번 기록돼 사람 · `route_id` 기준으로 센다
- 컨디션별 완주율 = `route_complete` ÷ `route_start`를 각 `condition`으로 나눠 본다 (`condition_select`는 다시 고른 경우가 섞여 분모로 쓰지 않음)
- 앱에 값이 없어 바꾼 것: `route_exit` `elapsed_sec`은 이번 진입 기준, `route_complete`는 `duration_min`(분)
- 백엔드가 정하는 것: 집계중 기준(도착 TOP 3 포함), 알림 유형 값
- 보류: `article_feedback` · `satisfaction_submit` (화면 없음)
