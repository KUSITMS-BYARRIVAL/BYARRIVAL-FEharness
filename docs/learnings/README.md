# Learnings

디버깅·조사 과정에서 밝혀진 원인과 결론의 기록. 각 파일이 원본이고, 이 README가 유일한 색인이다.

**디버깅 전에 아래 「증상」 표를 먼저 훑는다.** 걸리는 항목이 있으면 그 파일만 읽고, 없으면 새로 조사한다 — 표에 없다는 건 아직 아무도 겪지 않은 문제라는 뜻이다.

## 증상 — 다시 마주칠 수 있는 문제

| 증상 | 기록 |
| --- | --- |
| iOS 입력창(TextInput)에서 영문 g·j·p·y 아래꼬리가 잘림 (한글은 정상) | [ios_textinput_line_height_clipping.md](ios_textinput_line_height_clipping.md) |
| Android에서 달·페이지를 넘긴 뒤 반복 칸(캘린더 등)의 둥근 모서리가 사라지고 직각으로 보임 (처음 렌더링은 정상) | [nativewind_reused_view_loses_radius.md](nativewind_reused_view_loses_radius.md) |
| Android에서 짧은 한글 텍스트(탭 라벨 등)의 끝 글자가 잘림 — 줄바꿈 없이 '보관함'이 '보관'으로 보임 (iOS는 정상) | [android_text_last_char_clipped.md](android_text_last_char_clipped.md) |
| `npx expo run:ios`가 시뮬레이터를 골랐는데도 "No code signing certificates are available" / "build onto physical iOS devices"로 실패 | [ios_local_simulator_build.md](ios_local_simulator_build.md) |
| 네이티브 설정을 바꾼 뒤 `run:ios`의 pod install이 "[react-native-firebase] SPM + static linkage is not supported"로 실패 | [ios_local_simulator_build.md](ios_local_simulator_build.md) |
| Xcode·xcodebuild에서 "Could not resolve package dependencies" — `app-check` 버전 없음 또는 `KakaoSDKFriendCore` binary target 매핑 실패 | [ios_local_simulator_build.md](ios_local_simulator_build.md) |
| `eas update`가 "Published!"로 끝났는데 출력된 Runtime version이 스토어 빌드 Runtime과 달라 OTA가 적용되지 않음 (이전 OTA는 정상) | [ota_fingerprint_stale_node_modules.md](ota_fingerprint_stale_node_modules.md) |
| iOS 앱 시작 화면에 예전 버전의 스플래시 이미지가 계속 보임 — 재설치·재부팅해도 남고, 빌드 안의 이미지는 새것 | [ios_splash_cached_image_name.md](ios_splash_cached_image_name.md) |

## 패턴 — 구현·설계 시 참고

| 주제 | 기록 |
| --- | --- |
| | |

## 보관 — 환경·스택 변경으로 더 이상 해당 없음

이력 보존용. 디버깅 중에는 읽지 않는다.

| 기록 | 무효 사유 |
| --- | --- |
| | |

## 새 기록 추가

`/learnings` 스킬이 처리한다. 수동으로 쓸 때도 규칙은 같다.

1. `docs/learnings/{snake_case_topic}.md` 생성. **파일명에 날짜를 넣지 않는다** — 날짜는 파일 상단 `> 작성일:` 줄에 적는다
2. **위 표 중 하나에 한 줄 추가** — 이 단계를 빠뜨리면 기록이 없는 것과 같다
3. 자동 주입되는 룰로 승격할 내용(코딩 스타일·테스트·보안)이면 `.claude/rules/`의 해당 파일에도 1~2줄로 압축해 함께 추가

「증상」 표의 문장은 파일 제목이 아니라 **겪게 될 현상**으로 쓴다. 원인을 모르는 상태에서 매칭돼야 하기 때문이다.

같은 주제를 다시 겪으면 파일이 이미 있다는 뜻이므로, 새로 만들지 말고 **기존 파일을 갱신**한다.
