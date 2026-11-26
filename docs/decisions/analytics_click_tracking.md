# 클릭 이벤트 수집 — PostHog 자동 클릭(captureTouches) 대신 코드(track)

> 작성일: 2026-11-26

## 맥락

기획 이벤트 명세에서 9개 이벤트(`card_add` · `card_remove` · `article_open` 등)가 「클릭 자동」이다. PostHog `autocapture.captureTouches: true`를 켜고 버튼에 `ph-label`을 붙여 수집하고, 값이 필요하면 `capture` 한 줄을 더하는 방식이다. `posthog-react-native` 4.87.2 코드로 동작을 확인했다.

## 결정

- `captureTouches`를 켜지 않는다. 클릭 이벤트도 발생 지점에 `track()` 한 줄로 보낸다
- 따라서 `ph-label` · `ph-no-capture` · `data-ph-capture-attribute-*`는 쓰지 않는다

## 근거

- **앱의 모든 터치가 수집된다.** `ph-label`을 붙인 버튼만이 아니라 전 화면 터치가 기록되고, 누른 글자(`$el_text`)와 `accessibilityLabel` · `testID`가 함께 간다. 기사 제목 · 닉네임 등을 막으려면 누를 수 있는 모든 요소에 `ph-no-capture`를 빠짐없이 붙여야 하고, 화면을 추가할 때마다 다시 확인해야 한다. 하나 놓치면 그대로 새어 나간다
- **탭과 실제 결과가 다르다.** 후보 카드는 같은 탭이 담기 · 빼기 · 한도 초과 토스트로 갈리고, 처리 중 무시된 탭 · API 실패도 자동 수집에서는 "눌렀다"로 잡힌다. 코드는 성공 콜백에서 보내 실제 결과만 센다
- **어차피 코드가 필요하다.** 9개 중 대부분이 `article_id` 같은 값을 요구한다 (기획도 "값이 필요하면 capture 1줄"). 자동 수집은 `data-ph-capture-attribute-*`로 값을 붙일 수 있지만 그 값을 버튼 컴포넌트까지 props로 내려야 해, 핸들러 안 `track()` 한 줄보다 길다
- 감수: 기획이 PostHog 화면에서 새 클릭을 Action으로 바로 정의할 수 없다. 새 이벤트는 개발에 요청해 OTA로 추가한다

## 버린 대안

- **자동 클릭 + `ph-no-capture`로 민감 요소 제외** — 제외 목록 관리 비용 · 누락 위험 (위 근거 1)
- **조건이 맞는 버튼만 자동 클릭** (한 가지 일만 하고 · 서버 결과와 무관하고 · 민감 글자 없는 버튼, 예: [원문 보기]) — `captureTouches`는 앱 전체 스위치라 일부만 켤 수 없다. 켜는 순간 위 근거 1이 그대로 적용된다

## 영향

- 클릭 이벤트도 「이벤트 목록」 방식은 `코드`. 넣을 위치는 버튼의 `onPress` 핸들러, 서버 결과가 있으면 그 `onSuccess`
- `PostHogProvider` `autocapture`: `captureTouches: false`(기본값) · `captureScreens: false`
- 이벤트 명세: [analytics_events.md](../analytics_events.md)
