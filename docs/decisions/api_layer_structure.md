# API 레이어 구조 — 서비스는 도메인 단위, 훅은 API 단위

> 작성일: 2026-11-16

## 맥락

UT 이후 퍼블리싱과 API 연동을 병렬로 진행하게 되면서 `apis/` 파일 이름, Query 훅 배치, 도메인 타입 위치를 정해야 했다. Swagger는 API가 하나씩 추가되는 중이고, 태그(13개)가 기획의 기능 카테고리(9개)와 1:1로 맞지 않는다. 팀 연동 컨벤션(노션)이 있다.

## 결정

- 서비스 객체는 도메인당 1개(`apis/{도메인 코드}-service.ts`), Query 훅은 API당 1개(`hooks/queries` · `hooks/mutations`)
- 도메인은 기능 카테고리 기준이고, Swagger 태그 하나는 통째로 한 도메인에 배정한다 (plan_spec §2 표)
- 쿼리 키는 팩토리로 모으지 않고 훅 안에 `['도메인 코드', 'API 이름', 파라미터]`로 직접 쓴다
- 문서에서 API는 `METHOD 경로`로 부르고, 서비스 메서드 이름은 Swagger operationId를 쓴다

## 근거

- 훅을 API 단위로 나누면 화면이 필요한 훅만 import하고, 파일 이름만으로 어떤 API인지 찾을 수 있다
- 태그 단위 배정은 API마다 판단할 필요가 없어 새 API가 추가돼도 규칙이 흔들리지 않는다
- 쿼리 키 팩토리는 API 수가 적은 지금은 파일만 하나 늘린다. 대신 무효화할 때 같은 배열을 손으로 맞춰야 한다 (감수)
- `METHOD 경로`는 Swagger에서 바로 검색되고, operationId는 `create` · `read`처럼 태그끼리 겹친다

## 버린 대안

- Swagger 태그마다 서비스 파일 1개 — 기능 카테고리(기획 · 목데이터 이름)와 어긋나고 파일이 잘게 쪼개진다
- API별 예외 배정 (예: `PUT /users/me/notification-permission`을 알림 도메인으로) — 노션 표와는 맞지만 규칙에 예외가 생긴다
- 노션 API ID(`ROUTE-01` 등)로 부르기 — Swagger에 없어 대조표가 필요하다
- 쿼리 키 팩토리(`queryKeys.user.me()`) — 위 근거 참고. 무효화 누락이 반복되면 재검토

## 영향

- `.claude/rules/code_style.md` 「네이밍」 · 「파일·폴더 구조」, `.claude/rules/api.md`
- 도메인 배정 표: [plan_spec.md](../plan_spec.md) §2 / 연동 순서 · 예시: [api_integration.md](../api_integration.md)
