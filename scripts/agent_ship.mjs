#!/usr/bin/env node
/**
 * DAIVIETGAME — Safe Autonomous Ship Script (PC & Termux)
 * Runs the 20-suite Release Gate first; only commits and pushes if 0 errors & 0 warnings.
 * Usage:
 *   node scripts/agent_ship.mjs "v2.52.0: Fix xyz"
 *   node scripts/agent_ship.mjs --dry-run "v2.52.0: Preview only"
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const commitMsg = args.filter((a) => a !== '--dry-run').join(' ').trim();

if (!commitMsg) {
  console.error('Lỗi: Vui lòng truyền nội dung commit. Ví dụ: node scripts/agent_ship.mjs "v2.52.0: Cập nhật cân bằng"');
  process.exit(1);
}

function run(cmd, cmdArgs) {
  const res = spawnSync(cmd, cmdArgs, { cwd: ROOT, stdio: 'inherit' });
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

console.log('\n[AGENT SHIP] Bước 1/3: Chạy Cổng Kiểm Duyệt 20 Bộ Test (release_gate.mjs)...');
run(process.execPath, [path.join(ROOT, 'scripts/release_gate.mjs')]);

console.log('\n[AGENT SHIP] Bước 2/3: Kiểm tra trạng thái Git...');
run('git', ['status', '-s']);

if (dryRun) {
  console.log(`\n[AGENT SHIP] --dry-run hoàn tất! Không commit/push. Commit dự kiến: "${commitMsg}"`);
  process.exit(0);
}

console.log('\n[AGENT SHIP] Bước 3/3: Đóng gói commit và đẩy lên GitHub (origin main)...');
run('git', ['add', '.']);
run('git', ['commit', '-m', commitMsg]);
run('git', ['push', 'origin', 'main']);
console.log('\n[AGENT SHIP] THÀNH CÔNG! Bản cập nhật đã qua 20/20 bộ test và đẩy lên GitHub.');
