#!/usr/bin/env node
// UserPromptSubmit: 사용자가 `/스킬명`을 직접 입력한 경우를 세션 로그에 skill로 기록한다.
//
// 직접 입력한 슬래시 커맨드는 Skill 도구 호출을 거치지 않아 log-tool.mjs가 기록하지 못한다.
// 그러면 리뷰 게이트가 "스킬 미실행"으로 오판하므로 여기서 보완한다. 프롬프트 본문은 저장하지 않는다.
// `/pr`은 quality-review 기록이 없으면 입력 자체를 차단한다 (pre-pr-gate.mjs의 직접 입력 버전).
import { existsSync, mkdirSync, appendFileSync, readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { logPath, readSession } from './session-state.mjs';

let payload;
try {
  payload = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}

// VS Code 확장은 열린 파일·선택 영역을 <ide_*> 태그로 프롬프트 앞에 붙이므로 떼고 검사한다
const prompt = (payload?.prompt ?? '').replace(/^(\s*<(ide_\w+)>[\s\S]*?<\/\2>)*/, '');
const match = prompt.trimStart().match(/^\/([\w:-]+)/);
if (!match) process.exit(0);
const skill = match[1];

if (skill === 'pr' && !readSession(payload.session_id).skills.includes('quality-review')) {
  process.stderr.write(
    '[pr gate] 차단: 이번 세션에 /quality-review 미실행 — 먼저 실행해 지적사항을 처리한 뒤 /pr을 입력할 것.\n'
  );
  process.exit(2);
}

const log = logPath(payload.session_id);
if (!existsSync(dirname(log))) mkdirSync(dirname(log), { recursive: true });
appendFileSync(
  log,
  JSON.stringify({ ts: new Date().toISOString(), type: 'skill', skill }) + '\n',
  'utf8'
);
