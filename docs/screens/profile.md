# 화면 사양 — 마이 · 프로필 설정 (`(app)/profile/`)

> 표기: **[확정]** 팀 논의로 확정 · **[미정]** 구현 시 임의로 정하지 말고 확인 · **[임시]** 적힌 용도에만 쓰는 잠정안. 현재 상태만 유지하고 과거는 덮어쓴다.

## 공통

사용 API: `GET /users/me` (모든 설정 화면이 이 응답을 원본으로 쓴다)

- **[확정]** 고르면 바로 저장한다. 저장 성공 응답(바뀐 내 정보 전체)으로 `GET /users/me` 캐시를 바꾼다
- **[확정]** 내 정보를 불러오는 중 · 실패(다시 시도) 상태를 보여준다
- **[확정]** 저장 실패는 전역 토스트

## 프로필 (`profile.tsx`)

사용 API: `GET /users/me` · `GET /categories` · `GET` · `PATCH /notification-settings` · `PUT /users/me/notification-permission` · `PUT` · `DELETE /users/me/profile-image` · `POST /auth/logout` · `DELETE /users/me`

- **[확정]** 닉네임 · 이동 상황 · 직군 · 근무 지역 · 관심 카테고리를 내 정보로 보여준다
- **[확정]** 로그아웃 · 회원 탈퇴는 확인 다이얼로그 후 실행하고 로그인 화면으로 (replace). 로그아웃은 서버 요청이 실패해도 기기 세션을 비운다
- **[확정]** 세션을 비울 때 토큰 · 쿼리 캐시 · 온보딩 초안을 모두 지운다
- **[임시]** 회원 탈퇴 진입점은 시안이 없어 기타 섹션 마지막 줄. 탈퇴해도 6개월 안에 같은 계정으로 로그인하면 복원된다 (서버 정책)
- **[임시]** 프로필 사진: 사진을 누르면 시트에서 '앨범에서 선택'(정사각형 자르기, `expo-image-picker`) · '기본 이미지로 변경'(사진 있을 때만). `PUT` · `DELETE /users/me/profile-image`, 성공 응답으로 내 정보 갱신. 시안이 나오면 교체
- **[임시]** '개인 설정'의 `알림` 줄은 이동 대신 토글 (동작은 notifications.md 「알림 권한」)
- **[미정]** 닉네임 수정 · 위젯 · 고객센터 · 개인정보 처리방침 — 시안 없음

## 이동 상황 (`user-type.tsx`)

사용 API: `PATCH /users/me` (travelType)

## 직군 (`job-group.tsx`)

사용 API: `PUT /users/me/job-groups`

- **[임시]** 1개만 고른다 (온보딩과 같음). 서버에 2개가 있으면 첫 번째를 선택 상태로 본다

## 근무 지역 (`region.tsx`)

사용 API: `GET /regions` · `PUT /users/me/region`

- **[확정]** 온보딩 근무지와 같은 검색 · 시/도 · 시/군/구 목록(`screens/_components/region-picker.tsx`). 시/도 전체 선택은 없다
- **[확정]** 서버에 근무 지역을 비우는 API가 없어 선택 칩에 삭제(X)가 없다

## 관심 카테고리 (`interests.tsx`)

사용 API: `GET /categories` · `PUT /users/me/interest-categories`

- **[확정]** 최소 1개. 마지막 하나는 뺄 수 없다
- **[임시]** 앱 선택지 이름과 `GET /categories` name을 맞춰 id로 바꾼다 (온보딩과 같음)

## 요일별 이동 시간 (`travel-time.tsx`)

사용 API: 기본 → `PATCH /users/me` (defaultCommuteMinutes) · 요일 → `PUT /users/me/weekly-commute`

- **[확정]** 0분이면 쉬는 날 (서버에 보내지 않는 요일). 5분 단위, 최대 90분 (서버는 120분까지 받음)
- **[확정]** +/- 를 누르는 동안은 화면에만 반영하고, 마지막 조작 0.6초 뒤 한 번 저장한다. 화면을 나가면 기다리던 저장을 바로 보낸다
- **[확정]** 서버는 이동하는 요일이 하루 이상이어야 받는다 — 모두 쉬는 날이면 저장하지 않고 토스트
- **[확정]** 쉬는 날을 이동하는 날로 바꾸면 출근 시각은 기본(가장 이른) 시각으로 채운다

## 요일별 출근 시간 (`departure-time.tsx`)

사용 API: `PUT /users/me/weekly-commute`

- **[확정]** 서버에 기본 출근 시각 필드가 없다. 기본 = 이동하는 요일 중 가장 이른 시각이고, 기본을 바꾸면 모든 요일 시각을 한 번에 바꾼다
- **[확정]** 쉬는 날은 흐리게 두고 누를 수 없다. 시간 시트에서 확인을 누르면 저장한다
