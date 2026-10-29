#!/usr/bin/env bash
set -euo pipefail

HARNESS_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "${1:-$HARNESS_DIR/../BYARRIVAL}" && pwd)"

# .claude 안에 링크할 항목
CLAUDE_TARGETS=(hooks rules skills)
# 프로젝트 루트에 링크할 항목
ROOT_TARGETS=(docs CLAUDE.md)

link_item() {
  local src="$1" dest="$2"
  if [ ! -e "$src" ]; then
    echo "skip:   $src (하네스에 없음)"
    return
  fi
  if [ -L "$dest" ]; then
    rm "$dest"
  elif [ -e "$dest" ]; then
    echo "error:  $dest 가 실제 파일/폴더로 존재해요. 백업 후 지우고 다시 실행하세요."
    exit 1
  fi
  ln -s "$src" "$dest"
  echo "linked: $dest -> $src"
}

mkdir -p "$PROJECT_DIR/.claude"

for name in "${CLAUDE_TARGETS[@]}"; do
  link_item "$HARNESS_DIR/.claude/$name" "$PROJECT_DIR/.claude/$name"
done

for name in "${ROOT_TARGETS[@]}"; do
  link_item "$HARNESS_DIR/$name" "$PROJECT_DIR/$name"
done

# 하네스 settings.json → 프로젝트 settings.local.json (메인 레포 settings.json과 합쳐서 적용됨)
link_item "$HARNESS_DIR/.claude/settings.json" "$PROJECT_DIR/.claude/settings.local.json"

# 세션 로그·스크래치패드 폴더는 각자 로컬에 생성
mkdir -p "$PROJECT_DIR/.dev/session-logs" "$PROJECT_DIR/.dev/scratchpad"

echo "완료!"
