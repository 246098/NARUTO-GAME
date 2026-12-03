# 《忍界大人》 — 经典竖屏策略卡牌小游戏（抖音小游戏适配版）

致敬 2013～2015 年经典竖版火影策略卡牌手游《火影大人》核心玩法体验的现代复刻工程。  
采用 **TypeScript + React + HTML5 Canvas + Vite** 开发，浏览器开箱即玩，同时内置 **抖音小游戏（Douyin Mini Game）** 适配层与打包脚本。

---

## 核心已还原玩法（9成+经典体系）

1. **抽卡招募系统（`src/engine/gacha.ts`）**
   - 下忍招募（银币）/ 百里挑一（元宝）/ 万里挑一（元宝 & 招募令）
   - 十连必出四星+、50抽五星保底机制、高星重复卡自动转化碎片与兵粮丸
2. **阵容与缘分羁绊（`src/data/bonds.ts` & `src/engine/stats.ts`）**
   - 6 人接力出战位，支持【新生七班】【宿命双雄】【五影会谈】【赤云暗潮】等 16 组忍者羁绊与 10 组专属装备羁绊实时点亮
   - 四大属性：攻、防、生命、查克拉，支持一键穿戴最优忍具与银币强化
3. **50级满级转生突破（`src/engine/progression.ts`）**
   - 吃兵粮丸或吞噬多余卡牌升至 Lv.50
   - 消耗【转生丹】与银币进行转生（+1 ~ +5），永久提升 `+28%` 基础成长与 `+7%` 忍术触发率
4. **Canvas 卡片接力碰撞战斗（`src/engine/battle.ts` & `src/components/BattleCanvas.tsx`）**
   - 攻/防/查克拉先手判定、五行克制（火>风>雷>土>水>火）、奥义切入横幅（Cut-In）、粒子爆发与震屏、1x/2x 加速与跳过
5. **推图历练（`src/data/chapters.ts`）**
   - 6 大章节 × 30 关卡、BOSS 掉落碎片/神装、三星扫荡与章节星级宝箱
6. **夺宝抢碎片 & 切磋竞技场（`src/engine/treasure.ts`）**
   - 尾兽札记/秘传印记四印合成、极高/较高/一般爆率对手、4小时免战牌、离线被抢战报与复仇
   - 切磋天梯爬榜，刷新历史最高排名领元宝奖励
7. **五大忍村国战系统（`src/engine/nationalWar.ts`）**
   - 选择效力忍村（木叶/砂隐/云隐/雾隐/岩隐）享专属BUFF
   - 10 座战略关隘攻防、连斩功勋翻倍、7 阶官职（见习下忍 → 一村之影）每日领元宝与转生丹俸禄、功勋军需阁兑换五星碎片

---

## 本地运行与测试（位于 `D:\shinobi-lord-mini`）

```bash
# 安装依赖
npm install

# 启动本地网页试玩
npm run dev

# 运行核心引擎单元测试
npm test

# 构建生产包
npm run build

# 打包抖音小游戏目录 (生成 dist-douyin/)
npm run build:douyin
```

---

## 自定义替换立绘与配置指南

本项目将数值与素材完全解耦：
- **替换卡牌立绘**：将你的图片按忍者 ID 放入 `public/assets/cards/` 目录（例如 `flame_fox.jpg`、`crimson_raven.jpg`、`shadow_strategist.png` 等，完整 ID 列表见 `src/data/ninjas.ts`），无需修改核心逻辑即可生效。
- **替换战斗背景**：替换 `public/assets/bg/battle_arena.jpg`。
- **调整数值与羁绊**：直接编辑 `src/data/ninjas.ts`、`src/data/skills.ts`、`src/data/bonds.ts`。

---

## 抖音小游戏发布与合规提示

- 运行 `npm run build:douyin` 后，使用**抖音开发者工具**导入 `dist-douyin/` 目录即可真机调试。
- `src/platform/douyin.ts` 已自动兼容 `tt.getStorageSync` / `tt.setStorageSync` 本地存储、`tt.createRewardedVideoAd` 激励视频与 `tt.shareAppMessage`。
- **上架合规提示**：抖音小游戏上架需通过版权与软著审核。当前内置的全部名称、立绘与技能均为原创和风忍者设定，**可直接用于学习/测试与合规改造上架**；若你在本地自行替换受版权保护的美术/文字素材，请仅限个人本地怀旧体验，切勿公开发布上架。
