# AGENTS.md - DAIVIETGAME Autonomous Dev Agent Constitution

This file governs all AI coding agents (Antigravity CLI, Gemini CLI, or custom agents) working inside the `DAIVIETGAME` repository (`https://github.com/gianghamk-hash/DAIVIETGAME`).

## 1. Project Overview & Architecture
- **Genre:** 2D Top-Down Wuxia RPG + Auto-Battler Web App (HTML5 Canvas + Vanilla ES Modules, zero build step, PWA via `sw.js`).
- **Entry & Versioning:** `index.html`, `sw.js` (`SHELL_CACHE`), and `src/main.js` (`APP_VERSION`) MUST always share the exact same semantic version string when releasing.
- **Core Modules:**
  - `src/engine/BattleEngine.js`: Auto-battler combat, hero stat sync, Ch.1 Lv.1 duo fairness, and Ch.2-28 progressive story difficulty ramp.
  - `src/engine/OverworldEngine.js`: Top-down map rendering, uniform 256px chibi rendering (`?v=...` cache-buster), NPC/facility layout, and `gatherSpeakersForDialogue()`.
  - `src/engine/MapNavigation.js`: Walkable floor polygons (`walkablePolys`), obstacle blocks (`blockedPolys`), and map portals (`portals`).
  - `src/engine/SceneDirector.js` & `src/engine/directors/StudioHierarchyDirector.js`: Story scene choreography, strict story squads, and Rule 6 Overworld-to-Battle Faction Sync.
  - `src/data/EnemyFactionsData.js`: Canonical 6-faction roster and pinned episode factions.
  - `src/data/dai-viet/chapter*.js`: 28 chapters (530 episodes) of Vietnamese wuxia story content.
  - `scripts/qa_debug_assistant.mjs` & `scripts/release_gate.mjs`: 20-suite automated QA Director gate.

## 2. Non-Negotiable Game Rules
1. **Story Bible (Trần Phong):** 26-year-old modern MMA stuntman/cascadeur carrying a Zippo lighter & memory of his mother's text message. Grounded, pragmatic dialogue without cheesy slogans. Never spoil organizations or characters before they are introduced.
2. **Lôi Nam Canon:** Swordsman wielding `Lôi Minh Trường Kiếm` (NEVER a staff/côn). Keep `loiNamStaffLeaks === 0`.
3. **6 Canonical Enemy Factions (Zero Cross-Faction Leaks):**
   - `van_loi` (Thương Hội Vạn Lợi: `van_loi`, `ha_lap`, `trinh_nghiem`, `do_mau` / Đỗ Mậu)
   - `hac_anh` (Hắc Ảnh Minh: `hac_anh`, `thiet_dien_quy`)
   - `huyet_sat` (Huyết Sát Giáo: `huyet_sat_linh`, `huyet_sat_ton_gia`)
   - `bac_trieu` (Thiết Kỵ Bắc Triều: `thiet_ky`, `cao_le` / Cao Lệ)
   - `son_tac` (Sơn Tặc / Thủy Tặc Lục Lâm: `son_tac`)
   - `ngu_vien` (Ngũ Đại Võ Viện đối luyện: `ngu_vien` + named companions)
   - Never allow overworld chibi/name to disagree with battle enemies (`pureFactionMismatches === 0`).
4. **Uniform Chibi Height:** Every sprite in `assets/images/chibi/*.webp` must be tight-cropped to visible alpha (`alpha > 16`) and normalized to exact **256px height** (`hFill = 1.00`).
5. **Strict Walkability:** Never place NPCs, facilities, or portals on roofs, walls, beams, or bookshelves (`unwalkableNpcs === 0`, `unwalkablePortals === 0`).
6. **Ch.1 Fairness vs. Ch.2-28 Challenge:** Ch.1 final boss MUST remain winnable by Lv.1 Trần Phong + Kha Vân (`ch1BossLv1DuoWin === true`), and Hero Panel stats MUST match Battle HP/ATK/DEF 1:1 (`heroStatsSynced1to1 === true`).

## 3. Mandatory Workflow Before Any Commit or Push
1. Read target files carefully before editing; make minimal, surgical changes.
2. Bump version consistently across `index.html`, `sw.js`, and `src/main.js` when preparing a release.
3. Add or update regression checks in `scripts/qa_debug_assistant.mjs` (Suite 20) whenever fixing a bug.
4. Run the mandatory release gate:
   ```bash
   node scripts/release_gate.mjs
   ```
5. **HARD STOP RULE:** If `release_gate.mjs` exits non-zero or reports ANY error or warning (`errorCount > 0 || warningCount > 0`), **DO NOT commit or push**. Fix every issue and re-run until **20/20 suites pass with 0 errors and 0 warnings**.
6. Ship safely using the automated gate-protected push script:
   ```bash
   node scripts/agent_ship.mjs "vX.Y.Z: Concise summary of verified changes"
   ```
