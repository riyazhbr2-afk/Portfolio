# Claude skills

This branch only holds Claude Code skills and memory. It doesn't contain the portfolio site's code.

- `install.sh` reinstalls 9 website skills from the guide "9 Claude skills for websites that don't look AI-made", plus the custom `threeui` skill and the memory file.
  - The Claude cloud environment's setup script runs it at the start of every session.
- `skills/threeui/` is a catalogue of the 43 ThreeUI Community components (github.com/MengTo/threeui, MIT), built for Claude. Each component has its own reference page and preview screenshot.
- `CLAUDE-memory.md` is copied into `~/.claude/CLAUDE.md`.

To use it on your own computer:

```bash
git clone -b claude-skills https://github.com/riyazhbr2-afk/Portfolio claude-skills
bash claude-skills/install.sh
```
