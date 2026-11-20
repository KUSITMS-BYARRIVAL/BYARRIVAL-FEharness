# 화면 사양 — 오늘의 퀴즈 (`(app)/quiz/`)

> 표기: **[확정]** 팀 논의로 확정 · **[미정]** 구현 시 임의로 정하지 말고 확인 · **[임시]** 적힌 용도에만 쓰는 잠정안. 현재 상태만 유지하고 과거는 덮어쓴다.

도착 화면의 '오늘 읽은 기사, 잘 기억하는지 확인해보기'로 들어온다. 오늘 노선에서 완독한 기사로 3지선다 퀴즈를 최대 3문제 푼다.

## 공통

- **[확정]** `routeId`는 `GET /routes/today`의 `route.routeId`로 받는다 (탑승 화면과 같은 쿼리 키 `['ride', 'getToday']`)
- **[확정]** 서비스일(KST 04:00)이 지나면 서버가 `ROUTE_EXPIRED`, 도착 전이면 `ROUTE_INVALID_STATUS` — 전역 토스트

## 퀴즈 (`index.tsx`)

사용 API: `GET /routes/today` · `GET /routes/{routeId}/quizzes` · `POST /routes/{routeId}/quizzes/{quizId}/answers`

- **[확정]** 다시 들어오면 서버가 알려준 `nextQuizOrder`부터 이어서 푼다
- **[확정]** 보기를 누르면 서버가 채점한다. 한 번 답하면 바꿀 수 없다 (서버도 처음 낸 답만 저장). 정답 보기는 초록, 고른 오답은 흐리게, 오답이면 서버 해설
- **[확정]** 낼 문제가 없거나(`progress.total` 0) 이미 다 풀었으면(`nextQuizOrder` null) 결과 화면으로 (replace)
- **[임시]** 오늘 노선이 없거나 조회에 실패하면 '지금은 풀 수 있는 퀴즈가 없어요' — 시안 없음
- **[임시]** 마지막 문제 버튼은 '결과 보기' — 시안 없음

## 결과 (`result.tsx`)

사용 API: `GET /routes/today` · `GET /routes/{routeId}/quizzes/result`

- **[확정]** 맞힌 수 / 전체 문제 수와 완주 캐릭터. '홈으로 돌아가기'는 탑승·도착·퀴즈를 모두 닫고 홈으로
- **[임시]** 문구 — 모두 맞힘 '모두 맞혔어요!' / 일부 'N문제 맞혔어요!' / 문제 없음 '오늘은 풀 퀴즈가 없어요' (시안은 모두 맞힌 경우만)
