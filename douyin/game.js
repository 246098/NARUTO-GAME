// 抖音小游戏原生入口引导文件（导入抖音开发者工具时使用）
// 若以 Webview/H5 小游戏包或原生 Canvas 适配层运行，可直接挂载本工程产物。
if (typeof tt !== 'undefined') {
  const sys = tt.getSystemInfoSync ? tt.getSystemInfoSync() : { windowWidth: 390, windowHeight: 844 };
  const canvas = tt.createCanvas ? tt.createCanvas() : null;
  if (canvas) {
    canvas.width = sys.windowWidth;
    canvas.height = sys.windowHeight;
  }
  console.log('[Douyin MiniGame] 忍界大人 runtime ready:', sys.windowWidth, 'x', sys.windowHeight);
}
