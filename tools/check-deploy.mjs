// Refuse to deploy a build that has no Firebase config.
// A build made in a worktree has no .env, so sign-in and cloud sync are disabled on the live site.
// Usage: node tools/check-deploy.mjs   (after npm run build, before firebase deploy)
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const dir = 'dist/_astro';
if (!existsSync(dir)) {
  console.error('找不到 dist/_astro，請先執行 npm run build。');
  process.exit(1);
}
const scripts = readdirSync(dir).filter(name => name.endsWith('.js'));
// Firebase web API keys start with "AIza" and are 39 characters long.
const hasKey = scripts.some(name => /AIza[0-9A-Za-z_-]{35}/.test(readFileSync(`${dir}/${name}`, 'utf8')));
if (!hasKey) {
  console.error('這份建置沒有 Firebase 設定，部署後登入與雲端同步會停用。');
  console.error('請在有 .env 的主目錄重新執行 npm run build 再部署。');
  process.exit(1);
}
console.log(`建置含 Firebase 設定（檢查了 ${scripts.length} 個 JS 檔），可以部署。`);
