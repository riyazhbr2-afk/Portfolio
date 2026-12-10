#!/usr/bin/env bash
# Reinstalls the website-building skills and memory for Claude Code.
# Run by the cloud environment's setup script at the start of every new session.
# Every step is allowed to fail on its own, so one broken upstream repo never blocks a session.
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
SKILLS_DIR="$HOME/.claude/skills"
mkdir -p "$SKILLS_DIR"
cd "$HOME"   # outside any project, so skills install globally

add() {
  echo "==> skills add $*"
  timeout 300 npx -y skills@latest add "$@" -g -a claude-code -y >/tmp/skills-install.log 2>&1 \
    && echo "    ok" || echo "    FAILED (see /tmp/skills-install.log)"
}

# 1-4 The designer
add anthropics/skills --skill frontend-design
add Leonxlnx/taste-skill --skill design-taste-frontend
add pbakaus/impeccable            # its own installer needs impeccable.style, which this network blocks
add nextlevelbuilder/ui-ux-pro-max-skill
# 5-7 The animator
add greensock/gsap-skills
add emilkowalski/skills
add cloudai-x/threejs-skills
# 9 The library (8, ThreeUI, is an npm package; the threeui skill below covers it)
add MengTo/Skills
# unslop: turns AI-looking UI into a designed interface (heydamir/unslop)
add heydamir/unslop --skill unslop

# Custom skills kept in this branch
for d in "$HERE"/skills/*/; do
  name="$(basename "$d")"
  rm -rf "${SKILLS_DIR:?}/$name" && cp -r "$d" "$SKILLS_DIR/$name" && echo "==> copied skill $name"
done

# Memory: user-level CLAUDE.md, loaded in every session
MEM="$HOME/.claude/CLAUDE.md"
if [ ! -f "$MEM" ] || ! grep -q "## Website-building setup" "$MEM"; then
  [ -f "$MEM" ] && printf '\n' >> "$MEM"
  cat "$HERE/CLAUDE-memory.md" >> "$MEM" && echo "==> memory written to $MEM"
fi

echo "==> $(ls "$SKILLS_DIR" | wc -l) skills in $SKILLS_DIR"
exit 0
