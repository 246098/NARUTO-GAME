import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');
const douyinSrc = path.join(root, 'douyin');
const outDir = path.join(root, 'dist-douyin');

function copyRecursive(src, dest) {
  if (!fs.existsSync(src)) return;
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const item of fs.readdirSync(src)) {
      copyRecursive(path.join(src, item), path.join(dest, item));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

if (!fs.existsSync(distDir)) {
  console.error('[build:douyin] dist/ not found. Run vite build first.');
  process.exit(1);
}

fs.rmSync(outDir, { recursive: true, force: true });
copyRecursive(distDir, outDir);
copyRecursive(douyinSrc, outDir);

console.log('[build:douyin] 抖音小游戏发布目录已生成 -> dist-douyin/');
console.log('[build:douyin] 包含 game.json, project.config.json, game.js 与完整构建产物。');
