#!/usr/bin/env node
// Stop: 이번 세션의 파일 변경을 보고 리뷰 스킬 실행을 지시한다.
//
// stdout/exit 0이 아니라 stderr/exit 2를 쓴다. Stop 이벤트의 exit 0 stdout은 debug log로만 가고
// 사용자도 Claude도 보지 못한다 (컨텍스트에 들어가는 건 UserPromptSubmit·SessionStart 계열뿐).
// exit 2여야 "멈춤을 막고 stderr를 Claude에게 전달"이 된다.
//
// 무한루프 방지가 이 훅의 핵심 제약이다. 이중 방어:
//  1) 조건 자체가 해소됨 — test는 테스트 파일, e2e는 플로우 파일이 생기면 사라지고, security · e2e는 스킬이 돌면 사라짐
//  2) 백스톱 — 발동 시 gate 마커를 남겨 세션당 kind별 1회만 발동 (Claude가 지시를 무시해도 반복 없음)
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { readSession, markGate } from './session-state.mjs';

// ── 프로젝트 설정 (폴더 구조가 바뀌면 아래 패턴들과 CLAUDE.md 「자동 리뷰 게이트」를 함께 수정) ──
const SECURITY_PATTERN = /([\\/]src[\\/]apis[\\/]|auth|\.env)/i;
const TEST_TARGET_PATTERN =
  /[\\/]src[\\/]((components|hooks|stores|utils|lib)[\\/]|screens[\\/](.+[\\/])?_components[\\/]).*\.tsx?$/;
// 화면 파일 src/screens/{도메인}/{화면}.tsx — `_`로 시작하는 폴더·파일(_components, _constants)은 제외. 캡처 1 = 도메인
const SCREEN_PATTERN = /[\\/]src[\\/]screens[\\/]([^_\\/][^\\/]*)[\\/][^_\\/][^\\/]*\.tsx$/;
// API 연동된 화면 = Query 훅을 import한다
const API_HOOK_IMPORT = /from\s+["']@\/hooks\/(queries|mutations)\//;
const E2E_FLOW_DIR = '.maestro/flows';
// ──────────────────────────────────────────────────────

// 테스트·타입 파일, barrel export(index.ts)는 테스트 작성 대상이 아니다
const NOT_A_TARGET = /(\.(test|spec|d|types)\.tsx?|[\\/]index\.tsx?)$/;

let payload;
try {
  payload = JSON.parse(readFileSync(0, 'utf8'));
} catch {
  process.exit(0);
}

const { files, skills, gates } = readSession(payload?.session_id);
if (files.length === 0) process.exit(0);

// 소스 파일에 대응하는 테스트 파일이 디스크에 있는지 (세션 이전에 작성된 테스트도 인정)
function hasTest(src) {
  const dir = dirname(src);
  const base = basename(src).replace(/\.tsx?$/, '');
  return ['ts', 'tsx'].some(
    (ext) =>
      existsSync(join(dir, `${base}.test.${ext}`)) ||
      existsSync(join(dir, '__tests__', `${base}.test.${ext}`))
  );
}

const messages = [];

if (!gates.includes('test')) {
  const untested = [...new Set(files)].filter(
    (p) => TEST_TARGET_PATTERN.test(p) && !NOT_A_TARGET.test(p) && !hasTest(p)
  );
  if (untested.length > 0) {
    messages.push(
      `[review gate] 대응 단위 테스트가 없는 변경: ${untested.join(', ')} — /test 를 실행할 것.`
    );
    markGate(payload.session_id, 'test');
  }
}

if (!gates.includes('security') && !skills.includes('security-review')) {
  const sensitive = [...new Set(files)].filter((p) => SECURITY_PATTERN.test(p));
  if (sensitive.length > 0) {
    messages.push(
      `[review gate] 인증·API·환경변수 관련 변경: ${sensitive.join(', ')} — /security-review 를 실행할 것.`
    );
    markGate(payload.session_id, 'security');
  }
}

// 도메인 이름으로 시작하는 플로우({도메인}-*-flow.yml)가 하나라도 있으면 E2E가 있는 것으로 본다
function hasFlow(domain) {
  const dir = join(process.env.CLAUDE_PROJECT_DIR ?? process.cwd(), E2E_FLOW_DIR);
  if (!existsSync(dir)) return false;
  return readdirSync(dir).some((f) => f.startsWith(`${domain}-`) && f.endsWith('-flow.yml'));
}

function usesApiHooks(src) {
  try {
    return API_HOOK_IMPORT.test(readFileSync(src, 'utf8'));
  } catch {
    return false; // 삭제된 파일
  }
}

if (!gates.includes('e2e') && !skills.includes('e2e')) {
  const noFlow = [...new Set(files)].filter((p) => {
    const m = SCREEN_PATTERN.exec(p);
    return m && usesApiHooks(p) && !hasFlow(m[1]);
  });
  if (noFlow.length > 0) {
    messages.push(
      `[review gate] API 연동 화면에 E2E 플로우가 없음: ${noFlow.join(', ')} — /e2e <화면 파일> 을 실행할 것.`
    );
    markGate(payload.session_id, 'e2e');
  }
}

if (messages.length === 0) process.exit(0);

process.stderr.write(messages.join('\n') + '\n');
process.exit(2);
