# 화면 사양 — 알림 (`(app)/notifications.tsx`)

> 표기: **[확정]** 팀 논의로 확정 · **[미정]** 구현 시 임의로 정하지 말고 확인 · **[임시]** 적힌 용도에만 쓰는 잠정안. 현재 상태만 유지하고 과거는 덮어쓴다.

홈 · 보관함 · 도착 화면의 알림 아이콘에서 진입한다.

사용 API: `GET /notifications` · `GET /notifications/unread-count` · `PATCH /notifications/{notificationId}/read` · `PATCH /notifications/read-all`

- **[확정]** 헤더 — 뒤로가기 · '알림' · '모두 읽음'
  - 뒤로가기 → 이전 화면
  - '모두 읽음' — 안 읽은 알림이 0개면 비활성(회색). 누르면 전부 읽음 처리하고 토스트 '모두 읽음 처리했어요'
- **[확정]** 기간 그룹 — 오늘 / 이번 주 / 이전(30일 이내) 3그룹, 최신순. 그룹에 알림이 없으면 라벨도 숨긴다
  - 서버는 그룹 없이 최신순 목록을 준다. 앱이 각 알림의 `createdAt`으로 그룹을 나눈다 (`_helpers.ts` — 이번 주 = 오늘 제외 최근 7일)
- **[확정]** 목록은 cursor 방식으로 20개씩 받고, 끝까지 스크롤하면 다음 페이지를 불러온다 (`nextCursor` · `hasNext`)
- **[확정]** 알림 항목 — 유형 아이콘 · 제목 · 본문 · 받은 시간
  - 안 읽음: 그린 틴트 배경 + 오른쪽 그린 점 / 읽음: 기본 배경, 점 없음
  - 누르면 읽음 처리(`PATCH …/read`) 후 유형별 화면으로 이동 (아래 표)
- **[확정]** 읽음 기준 — 알림 항목을 누르거나 '모두 읽음'을 눌렀을 때만 읽음이 된다. 알림함에 들어가기만 해서는 읽음이 되지 않는다
- **[확정]** 홈 · 보관함 · 도착 화면 알림 아이콘의 빨간 점은 안 읽은 알림이 1개 이상이면 표시한다 (`GET /notifications/unread-count`)
- **[미정]** OS 푸시 알림을 눌러 앱에 들어온 경우 그 알림을 읽음 처리할지 — 안: 앱이 알림함 항목을 누를 때와 같은 이동 함수에서 `PATCH …/read` (이미 읽어도 성공). 푸시 `data`에 `notificationId`가 와야 한다 — 백엔드 확인
- **[확정]** 제목 · 본문 문구는 서버가 내려준다 (연속 기록 알림의 출근길 / 등굣길 / 이동길 같은 유형별 문구 포함). 노선 알림 제목은 사용자 유형과 무관
- **[확정]** 알림은 30일 지나면 자동 삭제, 최대 100개까지 노출. 목록 하단에 '알림은 30일 동안 보관돼요.'

## 알림 유형과 이동 화면

| type | 알림 | 탭하면 이동 |
| --- | --- | --- |
| `TEST` | 테스트 푸시 | 홈 |
| `SERVICE_NOTICE` | 서비스 운영 안내 | 공지사항 상세 |
| `ROUTE_READY` | 오늘의 노선 준비 | 탑승 준비 화면 |
| `ROUTE_INCOMPLETE` | 미완주 노선 리마인드 | 노선 이어보기 |
| `STREAK_MILESTONE` | 연속 출근길 달성 | 마이 홈 (`my`) |
| `SMALLTALK` | 오늘의 스몰토크 | 스몰토크 목록 (`smalltalk`) |
| `STREAK_BREAK` | 스트릭 이탈 리마인드 | 진행 전: 탑승 준비 / 진행 중: 노선 이어보기 |
| `POPULAR_ARTICLE` | 직군·지역 인기 기사 | 기사 상세 |

- **[확정]** 퀴즈 알림은 없다 (화면설계서의 퀴즈 알림은 제외)
- **[임시]** `POPULAR_ARTICLE` — 홈으로 이동한다. 기사 상세 이동은 `params` 키 확정 후. 아이콘은 `popular-article.svg`
- **[미정]** 알림마다 오는 `params`(이동에 필요한 값, 예: 노선 ID)의 키 — Swagger는 `Record<string, string>`만 정의하고 유형별 키는 없다. 유형별 키 · 푸시 `data`에 `type` · `params`가 오는지 백엔드 확인
- **[임시]** `SERVICE_NOTICE` — 공지사항 페이지가 없어 홈으로 이동한다
- **[임시]** `ROUTE_READY` — 탑승권(`ride/boarding-pass`)으로 이동. 지난 노선이면 홈 + 토스트로 보내는 처리는 하지 않는다
- **[임시]** `ROUTE_INCOMPLETE` · `STREAK_BREAK` — 홈으로 이동한다. 이어보기 · 탑승 준비 분기는 홈 탑승 버튼이 처리한다. 아이콘은 각각 지하철 노선 · 연속 기록 아이콘
- **[임시]** `TEST` — 점검 아이콘. 앱이 모르는 유형이 오면 `TEST`처럼 보여준다
- **[임시]** 상태 화면 — 빈 화면은 '아직 받은 알림이 없어요' 문구만 있다 ([알림 설정하기]는 이동 위치 [미정]). 로딩 중에는 목록을 비워 두고(스켈레톤 3줄 미구현), 에러는 전역 토스트로만 알린다(인라인 에러 + [다시 시도] 미구현)

## 푸시 알림

사용 API: `PUT` · `DELETE /devices` · `PUT /users/me/notification-permission` · `POST /notifications/test`(개발 · QA용)

- 네이티브 설정은 DCK-193에서 추가 (`@react-native-firebase/app` · `messaging` · `expo-notifications` 플러그인 · Firebase 설정 파일). FCM은 iOS 시뮬레이터에서 동작하지 않아 실기기 빌드(`development-device`)로 확인한다
- **[확정]** 서버는 iOS · Android 모두 FCM으로 보낸다. 토큰은 `@react-native-firebase/messaging`의 `getToken()` (iOS도 FCM 토큰), Firebase에 APNs 키 연결 완료
- **[확정]** 기기 토큰은 로그인 직후 · 앱 실행 시 · 토큰이 바뀔 때 `PUT /devices`로 등록한다 (같은 토큰을 다시 보내도 된다)
- **[확정]** 토큰 등록 · 로그아웃 시 토큰 삭제는 알림 작업에서 한다. 로그아웃은 `POST /auth/logout`에 `fcmToken`을 함께 보내면 서버가 이 기기 토큰도 지운다 (`DELETE /devices` 따로 부르지 않음)

### 알림 권한

사용 API: `PUT /users/me/notification-permission` · `GET` · `PATCH /notification-settings`

- **[확정]** OS 권한은 온보딩(`departure-time.tsx`) 사전 안내 다이얼로그의 [알림 받기]와 마이 프로필의 알림 토글에서 요청한다. 결과는 서버에 저장한다
- **[임시]** 알림 설정은 시안이 없어 별도 화면 없이 프로필 '개인 설정'의 `알림` 줄 토글로 둔다 (`screens/profile/_hooks/use-notification-toggle.ts`)
  - 켜짐 = 서버에 저장된 OS 권한이 `GRANTED`이고 `ACTIVITY`가 켜져 있을 때 (`GET /notification-settings`가 둘 다 준다)
  - 끄기 → `PATCH /notification-settings` `ACTIVITY` 끄기만. OS 권한은 그대로
  - 켜기 → `ACTIVITY`를 켜고 OS 권한 확인: 허용이면 끝 / 아직 묻지 않았으면 권한 팝업 후 결과 저장 / 다시 물을 수 없으면(iOS 한 번, Android 13+ 두 번 거부) 다이얼로그('알림 권한이 꺼져 있어요' · [이동] / [취소]) → [이동]이면 휴대폰 설정(`Linking.openSettings()`)
  - 설정을 꺼도 기기 토큰은 지우지 않는다 (수신 설정과 `DELETE /devices`는 별개, 토큰은 앱 실행마다 다시 등록)
- **[확정]** 프로필 화면에 올 때 · 앱이 다시 앞으로 올 때 OS 권한이 서버 값과 다르면 `PUT /users/me/notification-permission`으로 저장한다 (휴대폰 설정에서 바꾸고 돌아온 경우)
- **[미정]** 알림함 빈 화면의 [알림 설정하기] 버튼 — 시안에 없어 넣지 않았다
