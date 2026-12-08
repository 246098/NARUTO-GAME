import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import esbuild from 'esbuild';

const root = process.cwd();
const entryFile = path.join(root, 'src', 'douyin-game', 'entry.ts');
const douyinSrc = path.join(root, 'douyin');
const publicAssets = path.join(root, 'public', 'assets');
const outDir = path.join(root, 'dist-douyin');

function copyIfExists(src, dest) {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function getDirSizeBytes(dir) {
  let total = 0;
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name);
    if (item.isDirectory()) total += getDirSizeBytes(full);
    else total += fs.statSync(full).size;
  }
  return total;
}

async function run() {
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // 1. Bundle pure JS Douyin Mini Game entry (zero DOM/React)
  console.log('[build:douyin] Bundling src/douyin-game/entry.ts -> dist-douyin/game.js ...');
  await esbuild.build({
    entryPoints: [entryFile],
    outfile: path.join(outDir, 'game.js'),
    bundle: true,
    format: 'iife',
    target: ['es2019'],
    platform: 'neutral',
    mainFields: ['module', 'main'],
    minify: true,
    define: {
      'process.env.NODE_ENV': '"production"',
    },
  });

  // 2. Copy Douyin config files
  copyIfExists(path.join(douyinSrc, 'game.json'), path.join(outDir, 'game.json'));
  copyIfExists(path.join(douyinSrc, 'project.config.json'), path.join(outDir, 'project.config.json'));

  // 3. Compress assets under 4MB limit & generate 144x144 icon.png via PowerShell System.Drawing
  const outAssets = path.join(outDir, 'assets');
  fs.mkdirSync(outAssets, { recursive: true });

  const psScript = `
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

function Save-ResizedJpeg([string]$src, [string]$dest, [int]$maxW, [long]$quality) {
  $dir = Split-Path -Parent $dest
  if (!(Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
  $img = [System.Drawing.Image]::FromFile($src)
  try {
    $scale = if ($img.Width -gt $maxW) { $maxW / [double]$img.Width } else { 1.0 }
    $w = [Math]::Max(1, [int][Math]::Round($img.Width * $scale))
    $h = [Math]::Max(1, [int][Math]::Round($img.Height * $scale))
    $bmp = New-Object System.Drawing.Bitmap($w, $h)
    try {
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      try {
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
        $g.DrawImage($img, 0, 0, $w, $h)
      } finally { $g.Dispose() }
      $codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' } | Select-Object -First 1
      $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
      $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, $quality)
      $bmp.Save($dest, $codec, $ep)
    } finally { $bmp.Dispose() }
  } finally { $img.Dispose() }
}

$iconSrc = '${path.join(publicAssets, 'cards', 'flame_fox.jpg').replace(/'/g, "''")}'
$iconOut1 = '${path.join(outDir, 'icon.png').replace(/'/g, "''")}'
$iconOut2 = '${path.join(douyinSrc, 'icon.png').replace(/'/g, "''")}'
if (Test-Path $iconSrc) {
  $srcImg = [System.Drawing.Image]::FromFile($iconSrc)
  try {
    $side = [Math]::Min($srcImg.Width, $srcImg.Height)
    $sx = [int](($srcImg.Width - $side) / 2)
    $sy = [int](($srcImg.Height - $side) / 4)
    $bmp = New-Object System.Drawing.Bitmap(144, 144)
    try {
      $g = [System.Drawing.Graphics]::FromImage($bmp)
      try {
        $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
        $g.DrawImage($srcImg, (New-Object System.Drawing.Rectangle(0, 0, 144, 144)), $sx, $sy, $side, $side, [System.Drawing.GraphicsUnit]::Pixel)
      } finally { $g.Dispose() }
      $bmp.Save($iconOut1, [System.Drawing.Imaging.ImageFormat]::Png)
      $bmp.Save($iconOut2, [System.Drawing.Imaging.ImageFormat]::Png)
    } finally { $bmp.Dispose() }
  } finally { $srcImg.Dispose() }
}

$pubAssets = '${publicAssets.replace(/'/g, "''")}'
$dstAssets = '${outAssets.replace(/'/g, "''")}'
Get-ChildItem -Path $pubAssets -Recurse -File | ForEach-Object {
  $ext = $_.Extension.ToLowerInvariant()
  if ($ext -eq '.svg') { return }
  $rel = $_.FullName.Substring($pubAssets.Length + 1)
  if ($rel -eq 'bg\\home_village_day.jpg') { return }
  $target = Join-Path $dstAssets $rel
  if ($ext -eq '.jpg' -or $ext -eq '.jpeg') {
    if ($rel -like 'cards*') {
      Save-ResizedJpeg $_.FullName $target 360 76
    } else {
      Save-ResizedJpeg $_.FullName $target 720 78
    }
  } else {
    $tdir = Split-Path -Parent $target
    if (!(Test-Path $tdir)) { New-Item -ItemType Directory -Path $tdir -Force | Out-Null }
    Copy-Item $_.FullName $target -Force
  }
}
`;

  console.log('[build:douyin] Compressing assets and generating icon.png ...');
  execFileSync('powershell', ['-NoProfile', '-Command', psScript], { stdio: 'inherit' });

  const totalBytes = getDirSizeBytes(outDir);
  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2);
  console.log(`[build:douyin] 抖音小游戏发布目录已生成 -> dist-douyin/ (总大小: ${totalMB} MB)`);
  console.log('[build:douyin] 包含 game.js, game.json, project.config.json, icon.png 与压缩后的 assets/。');
  if (totalBytes > 4 * 1024 * 1024) {
    console.warn(`[build:douyin] 警告: 总包体 ${totalMB} MB 超过 4 MB 主包限制！`);
  }

  // 4. Sync bundled files into local 第一忍者/ workspace if present (preserving its project.config.json)
  const firstNinjaDir = path.join(root, '第一忍者');
  if (fs.existsSync(firstNinjaDir)) {
    for (const file of ['game.js', 'game.json', 'icon.png']) {
      copyIfExists(path.join(outDir, file), path.join(firstNinjaDir, file));
    }
    const targetAssets = path.join(firstNinjaDir, 'assets');
    fs.rmSync(targetAssets, { recursive: true, force: true });
    fs.cpSync(outAssets, targetAssets, { recursive: true });
    console.log('[build:douyin] 已自动同步 game.js, game.json, icon.png 与 assets/ 到 第一忍者/（保留原 project.config.json）。');
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
