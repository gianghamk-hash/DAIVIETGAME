#!/usr/bin/env node
/**
 * DAIVIETGAME v2.46.0 — Director-General Release Gate (Cổng Kiểm Duyệt Xuất Bản)
 * Runs ALL 20 QA suites in scripts/qa_debug_assistant.mjs.
 * STRICT POLICY: If ANY error OR warning is detected in ANY suite,
 * the release is IMMEDIATELY REJECTED and must be fixed before zipping!
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

console.log('===================================================================');
console.log('  GIÁM ĐỐC KIỂM DUYỆT (QA_DEBUG_ASSISTANT) — CỔNG DUYỆT XUẤT BẢN');
console.log('===================================================================');

const res = spawnSync(process.execPath, [path.join(ROOT, 'scripts/qa_debug_assistant.mjs')], {
  cwd: ROOT,
  encoding: 'utf-8',
});

process.stdout.write(res.stdout || '');
if (res.stderr) process.stderr.write(res.stderr);

const warnMatch = (res.stdout || '').match(/"warningCount"\s*:\s*(\d+)/);
const errMatch = (res.stdout || '').match(/"errorCount"\s*:\s*(\d+)/);
const warnCount = warnMatch ? Number(warnMatch[1]) : 0;
const errCount = errMatch ? Number(errMatch[1]) : (res.status === 0 ? 0 : 1);

if (res.status !== 0 || errCount > 0 || warnCount > 0) {
  console.error('\n[GIÁM ĐỐC KIỂM DUYỆT: TỪ CHỐI XUẤT BẢN — YÊU CẦU LÀM LẠI NGAY]');
  console.error(`Phát hiện ${errCount} lỗi và ${warnCount} cảnh báo. Cấm đóng gói file ZIP cho đến khi sửa sạch 100%!`);
  process.exit(1);
}

console.log('\n[GIÁM ĐỐC KIỂM DUYỆT: ĐÃ DUYỆT XUẤT BẢN — 20/20 BỘ KIỂM THỬ ĐẠT 0 LỖI, 0 CẢNH BÁO]');
console.log('Đủ điều kiện đóng gói file ZIP cập nhật gửi người chơi.');
