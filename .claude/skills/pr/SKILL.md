---
description: 현재 브랜치 커밋으로 PR 양식 초안 생성 (제목+본문 출력만, 생성은 사용자가)
---

현재 브랜치에서 한 작업을 모아 PR 양식(4섹션)에 맞춘 **제목과 본문 초안만 출력**한다. 토큰을 아끼는 게 우선이므로 아래 절차만 정확히 따른다. `gh pr create`, `git push`, 빌드/테스트/lint 등 부수 작업은 일체 금지.

## 프로젝트 설정

- 브랜치 이름 규칙: `{유형}/{Jira키}-{작업내용}` (예: `feat/DCK-109-design_tokens`) — 이슈 생성 시 Jira 워크플로우가 자동 생성
- base 브랜치 결정 규칙: `<current>` == `dev` 이면 base=`main`, 그 외 작업 브랜치는 base=`dev`
- PR 작성 불가 브랜치: `main`
- PR 양식 파일 경로: `.claude/skills/pr/template.md`
- 섹션 헤더 원본: `.github/PULL_REQUEST_TEMPLATE.md` (`###` + 이모지, 한국어 4섹션)
- 기타 공유 사항에 별도 언급할 스택 메이저 버전 예시: Expo SDK 58 / React Native 0.88 / NativeWind v4

## 절차

1. **현재 브랜치와 base 결정**
   - `git branch --show-current` 실행 → `<current>`.
   - 위 "base 브랜치 결정 규칙"에 따라 `<base>` 결정.
   - `<current>` 가 위 "PR 작성 불가 브랜치" 중 하나면 `PR 만들 작업 브랜치가 아닙니다.` 한 줄만 출력하고 종료.

2. **Jira 키 · 관련 이슈 번호 추출**
   - `<current>` 에 정규식 `^([a-z]+)/([A-Z]+)-(\d+)-` 매칭 → `<type>`, `<jiraProject>`, `<jiraNo>`. 매칭 실패면 셋 다 없음.
   - 매칭 실패(예: `dev`)면 이슈 검색 없이 `<issueNo>` = `?`.
   - 이슈 번호: Jira 워크플로우가 GitHub 이슈 댓글에 브랜치 이름을 남기므로 `gh issue list --state all --search '"<current>" in:comments' --json number --jq '.[0].number'` 실행.
   - 결과가 비었거나 명령이 실패하면 재시도 없이 `<issueNo>` = `?` (본문에 `#?` 로 노출 → 작성자가 수정).

3. **커밋 수집**
   - `git log <base>..HEAD --format="%h %s%n%b---" --no-merges` 실행.
   - 출력 0줄이면 ``PR로 만들 커밋 없음 (base=`<base>`)`` 한 줄만 출력하고 종료.
   - 본문에 포함된 `Co-Authored-By:` 푸터는 분석에서 무시한다.

4. **양식 로드**
   - 위 "PR 양식 파일 경로"를 Read 도구로 읽어 제목 형식, 4섹션 구조, 작성 규칙 확인.
   - 섹션 헤더(이모지 포함)는 위 "섹션 헤더 원본"을 그대로 사용.

5. **PR 제목 생성**
   - 형식: `[<TAG>-<jiraProject> <jiraNo>] 한국어 제목` (예: `[FEAT-DCK 109] 디자인 토큰 및 폰트 세팅`).
   - `<TAG>`: ① 브랜치 `<type>`을 대문자로(`feat` → `FEAT`) 우선, ② 매칭 실패면 수집된 커밋 제목의 `[TAG]` 중 가장 많은 것.
   - 2번에서 Jira 키를 못 찾았으면 `[<TAG>] 한국어 제목`.
   - 한국어 제목은 브랜치 주제 한 줄 요약 (70자 이내, AI 장황체 금지).

6. **본문 생성 (4섹션 고정 순서)**
   - 섹션 구조와 작성 규칙은 4번에서 읽은 템플릿을 그대로 따른다.
   - **작업 세부 내용**: 커밋 제목·본문을 의미 단위로 묶어 카테고리를 만든다. 분류 애매해도 사용자에게 묻지 말고 가장 가까운 그룹에 넣는다.

7. **출력**
   - 다음 형식 그대로 한 번에 출력하고 종료:

     ````
     base: <base> ← <current>  (이슈 #<issueNo>)

     ## 제목
     <생성한 제목>

     ## 본문
     ```markdown
     <4섹션 본문 전체>
     ```
     ````

   - 추가 안내 문구·`gh pr create` 예시 출력 금지 (PR은 사용자가 GitHub 웹에서 직접 생성).

## 금지

- `gh pr create`, `git push`, `git commit` 등 변경 작업 금지.
- 파일 쓰기 금지 (`PR_DRAFT.md` 같은 임시 파일도 만들지 말 것).
- 빌드/테스트/lint 부수 실행 금지.
- 카테고리 분류 애매하다고 사용자에게 묻지 말 것.
- 커밋 본문 불릿을 그대로 복붙하지 말 것 — 카테고리별로 통합·축약해 토큰 절약.
- `Co-Authored-By` 푸터를 본문에 포함하지 말 것.
