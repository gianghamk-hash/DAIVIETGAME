# GEMINI.md - DAIVIETGAME Agent Instructions

Follow all rules, architecture conventions, and release gates defined in `./AGENTS.md`.

## Quick Operational Checklist
1. Never push or commit code unless `node scripts/release_gate.mjs` passes **20/20 QA suites with 0 errors and 0 warnings**.
2. Keep `APP_VERSION` in `src/main.js`, `SHELL_CACHE` in `sw.js`, and `?v=` query tags in `index.html` strictly synchronized.
3. Always respond to the user in clear, direct Vietnamese.
4. When shipping changes from PC (`C:\wuxia-push\DAIVIETGAME`) or Termux (`~/DAIVIETGAME`), prefer:
   ```bash
   node scripts/agent_ship.mjs "vX.Y.Z: Mô tả ngắn gọn thay đổi"
   ```
