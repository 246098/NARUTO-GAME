import { WAR_VILLAGES } from '../../data/nationalWar';
import {
  CROSS_HONOUR_SHOP,
  ORG_ADOPT_BEASTS,
  ORG_SHOP_ITEMS,
  ORG_TECHS,
  PRESET_ORGS,
  RIVAL_ORGS,
} from '../../data/socialWar';
import { VillageId } from '../../data/types';
import {
  BORDER_DAILY_LIMIT,
  ORG_BEAST_DAILY_LIMIT,
  ORG_DONATE_DAILY_LIMIT,
  ORG_WAR_DAILY_LIMIT,
  TREASURY_DAILY_LIMIT,
  adoptOrgBeast,
  buyCrossHonourItem,
  buyOrgShopItem,
  challengeOrgBeast,
  claimBorderDailyReward,
  createOrganization,
  donateToOrg,
  ensureSocialDailyReset,
  executeBorderWarAction,
  fightCrossServerRound,
  fightOrgWar,
  getBorderLeaderboard,
  healBorderHp,
  joinOrganization,
  leaveOrganization,
  orgExpToNext,
  registerCrossServer,
  setBorderWarMode,
  snatchCountryTreasury,
  startNewCrossServerSeason,
  switchVillage,
  upgradeOrgTech,
} from '../../engine/socialWar';
import { computeTeamCombatPower } from '../../engine/stats';
import { RuntimeSurface } from '../platformAdapter';
import { DouyinAppContext, SocialSubTab } from '../types';
import {
  FONT_FAMILY,
  HitBox,
  addHitBox,
  drawButton,
  fillRoundRect,
  fitText,
} from '../uiPrimitives';
import {
  drawBorderMonumentVector,
  drawCrossTrophyVector,
  drawOrgEmblemVector,
  drawSocialGlyph,
  drawTreasuryChestVector,
  drawWorldBossVector,
} from '../vectorArt';

const SOCIAL_TABS: Array<{ id: SocialSubTab; label: string }> = [
  { id: 'org', label: '组织' },
  { id: 'orgBattle', label: '团战' },
  { id: 'border', label: '边境' },
  { id: 'cross', label: '跨服' },
  { id: 'treasury', label: '国库' },
];

export function renderSocialWarContent(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  y0: number,
  now: number
): number {
  const X = 10;
  const CW = surface.width - 20;
  let y = y0;

  const synced = ensureSocialDailyReset(app.state);
  if (synced !== app.state) {
    app.setState(synced);
  }

  // 5 compact sub-tabs
  const gap = 5;
  const tw = (CW - gap * 4) / 5;
  SOCIAL_TABS.forEach((t, idx) => {
    const tx = X + idx * (tw + gap);
    const active = app.socialSubTab === t.id;
    fillRoundRect(
      ctx,
      tx,
      y,
      tw,
      34,
      8,
      active ? '#991b1b' : '#1d162c',
      active ? '#fde047' : 'rgba(255,255,255,0.12)',
      1.2
    );
    drawSocialGlyph(ctx, t.id, tx + 13, y + 17, 14, active ? '#fef08a' : '#94a3b8');
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = active ? '#fffbeb' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + 23, y + 17.5);
    addHitBox(hits, `soc_tab_${t.id}`, tx, y, tw, 34, () => {
      app.setSocialSubTab(t.id);
    });
  });
  y += 42;

  if (app.socialSubTab === 'org') return renderOrgTab(ctx, app, hits, X, CW, y);
  if (app.socialSubTab === 'orgBattle') return renderOrgBattleTab(ctx, app, hits, X, CW, y, now);
  if (app.socialSubTab === 'border') return renderBorderTab(ctx, app, hits, X, CW, y, now);
  if (app.socialSubTab === 'cross') return renderCrossTab(ctx, app, hits, X, CW, y, now);
  return renderTreasuryTab(ctx, app, hits, X, CW, y);
}

/* ==================== 1. 组织（创建 / 加入 / 捐献 / 科技 / 商店） ==================== */

function renderOrgTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  const { org } = state.social;
  let y = y0;

  if (!org.orgId) {
    fillRoundRect(ctx, X, y, CW, 92, 12, '#24182e', '#ef4444', 1.3);
    drawOrgEmblemVector(ctx, X + 42, y + 46, 60, 1);
    ctx.font = `900 13.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('尚未加入忍界组织', X + 82, y + 22);
    ctx.font = `600 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText('加入或创立组织，开启科技全队加成与尾兽团战！', X + 82, y + 41);
    drawButton(ctx, hits, {
      id: 'org_create_btn',
      x: X + 82,
      y: y + 54,
      w: CW - 94,
      h: 28,
      label: '创立新组织【木叶·新星忍盟】(100元宝)',
      variant: 'gold',
      fontSize: 10.5,
      onTap: () => {
        const res = createOrganization(app.state, `${app.state.playerName.split('·')[0]}忍盟`);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast('成功创立忍界组织，晋升首领！');
        }
      },
    });
    y += 102;

    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fde68a';
    ctx.fillText('推荐热门组织（点击即刻加入）', X + 2, y + 10);
    y += 22;

    PRESET_ORGS.forEach((p) => {
      fillRoundRect(ctx, X, y, CW, 62, 10, '#1d162c', 'rgba(255,255,255,0.12)', 1);
      drawOrgEmblemVector(ctx, X + 30, y + 31, 42, p.level);
      ctx.font = `800 12.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'left';
      ctx.fillText(`${p.name} (Lv.${p.level})`, X + 58, y + 20);
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(fitText(ctx, p.notice, CW - 140, ctx.font), X + 58, y + 41);
      drawButton(ctx, hits, {
        id: `org_join_${p.id}`,
        x: X + CW - 74,
        y: y + 16,
        w: 64,
        h: 30,
        label: '加入',
        variant: 'green',
        onTap: () => {
          const res = joinOrganization(app.state, p.id);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.showToast(`已加入【${p.name}】！`);
          }
        },
      });
      y += 68;
    });
    return y + 10;
  }

  // Joined Org Header
  const expNeed = orgExpToNext(org.level);
  fillRoundRect(ctx, X, y, CW, 128, 12, '#24182e', '#ef4444', 1.3);
  drawOrgEmblemVector(ctx, X + 40, y + 42, 58, org.level);
  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${org.name} · Lv.${org.level}`, X + 78, y + 20);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`个人贡献：${org.contribution} · 成员：${org.members.length}人`, X + 78, y + 40);
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(
    `组织经验：${org.exp}/${expNeed} · 今日捐献 ${ORG_DONATE_DAILY_LIMIT - org.donationsToday}/${ORG_DONATE_DAILY_LIMIT}`,
    X + 78,
    y + 58
  );

  drawButton(ctx, hits, {
    id: 'org_leave',
    x: X + CW - 66,
    y: y + 10,
    w: 56,
    h: 24,
    label: '退出',
    variant: 'ghost',
    fontSize: 10,
    onTap: () => {
      const res = leaveOrganization(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('已退出组织');
      }
    },
  });

  const hw = (CW - 26) / 2;
  drawButton(ctx, hits, {
    id: 'org_don_silver',
    x: X + 10,
    y: y + 82,
    w: hw,
    h: 34,
    label: '银币捐献 (+80贡献)',
    variant: 'green',
    fontSize: 10.5,
    onTap: () => {
      const res = donateToOrg(app.state, 'silver');
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`捐献成功！贡献+${res.contributionGained}${res.leveledUp ? '，组织升级！' : ''}`);
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'org_don_yb',
    x: X + 16 + hw,
    y: y + 82,
    w: hw,
    h: 34,
    label: '元宝捐献 (50元/+220)',
    variant: 'gold',
    fontSize: 10.5,
    onTap: () => {
      const res = donateToOrg(app.state, 'yuanbao');
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`至尊捐献！贡献+${res.contributionGained}${res.leveledUp ? '，组织升级！' : ''}`);
      }
    },
  });
  y += 136;

  // Org Techs
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('组织科技（每级永久提升全队对应属性 +2%）', X + 2, y + 10);
  y += 22;

  ORG_TECHS.forEach((tc) => {
    const lv = org.techLevels[tc.stat] ?? 0;
    const cost = 60 + lv * 35;
    fillRoundRect(ctx, X, y, CW, 46, 9, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(`${tc.name} Lv.${lv}/10 (+${lv * tc.bonusPerLvPct}%)`, X + 10, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`${tc.desc} · 升级需 ${cost} 贡献`, X + 10, y + 33);
    drawButton(ctx, hits, {
      id: `org_tech_${tc.stat}`,
      x: X + CW - 72,
      y: y + 8,
      w: 62,
      h: 30,
      label: lv >= 10 ? '满级' : '升级',
      variant: lv >= 10 ? 'ghost' : 'gold',
      disabled: lv >= 10,
      onTap: () => {
        const res = upgradeOrgTech(app.state, tc.stat);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`${tc.name} 升至 Lv.${lv + 1}，全队战力提升！`);
        }
      },
    });
    y += 52;
  });

  y += 6;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('组织成员名录', X + 2, y + 10);
  y += 22;

  org.members.slice(0, 4).forEach((m) => {
    fillRoundRect(
      ctx,
      X,
      y,
      CW,
      32,
      7,
      m.isPlayer ? '#2b1d40' : '#171124',
      m.isPlayer ? '#fbbf24' : 'rgba(255,255,255,0.08)',
      1
    );
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = m.isPlayer ? '#4ade80' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText(`[${m.role}] ${m.name}`, X + 10, y + 16);
    ctx.textAlign = 'right';
    ctx.fillText(`贡献 ${m.contribution}`, X + CW - 10, y + 16);
    y += 37;
  });

  y += 6;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText(`组织贡献商店（当前贡献：${org.contribution}）`, X + 2, y + 10);
  y += 22;

  ORG_SHOP_ITEMS.forEach((it) => {
    fillRoundRect(ctx, X, y, CW, 46, 9, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(it.name, X + 10, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(it.desc, X + 10, y + 33);
    drawButton(ctx, hits, {
      id: `org_shop_${it.id}`,
      x: X + CW - 84,
      y: y + 8,
      w: 74,
      h: 30,
      label: `${it.cost} 贡献`,
      variant: 'gold',
      fontSize: 10.5,
      onTap: () => {
        const res = buyOrgShopItem(app.state, it.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`兑换成功：【${res.note}】`);
        }
      },
    });
    y += 52;
  });

  return y + 10;
}

/* ==================== 2. 尾兽领养战 & 组织战 ==================== */

function renderOrgBattleTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { org } = app.state.social;
  let y = y0;

  if (!org.orgId) {
    fillRoundRect(ctx, X, y, CW, 80, 12, '#24182e', '#ef4444', 1.2);
    ctx.font = `800 12.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('需先加入或创立组织才可参与尾兽领养与组织战', X + CW / 2, y + 26);
    drawButton(ctx, hits, {
      id: 'orgb_go_join',
      x: X + CW / 2 - 64,
      y: y + 42,
      w: 128,
      h: 28,
      label: '前往组织大厅',
      variant: 'gold',
      onTap: () => app.setSocialSubTab('org'),
    });
    return y + 90;
  }

  // 1. Org Adopt Beast
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText(`组织尾兽领养战（今日讨伐次数 ${ORG_BEAST_DAILY_LIMIT - org.beastChallengesToday}/${ORG_BEAST_DAILY_LIMIT}）`, X + 2, y + 10);
  y += 22;

  if (!org.adoptedBeastId) {
    ORG_ADOPT_BEASTS.forEach((b) => {
      fillRoundRect(ctx, X, y, CW, 56, 10, '#1d162c', b.accentColor, 1.1);
      drawWorldBossVector(ctx, b.id === 'beast_kurama' ? 'boss_nine_tails' : 'boss_ten_husk', X + 28, y + 28, 42, now);
      ctx.font = `800 12px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(`${b.name} · ${b.title}`, X + 56, y + 18);
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`血量 ${b.maxHp.toLocaleString()} · 击杀必得元宝与通灵碎片`, X + 56, y + 37);
      drawButton(ctx, hits, {
        id: `adopt_${b.id}`,
        x: X + CW - 84,
        y: y + 13,
        w: 74,
        h: 30,
        label: '领养 (5000银)',
        variant: 'gold',
        fontSize: 10,
        onTap: () => {
          const res = adoptOrgBeast(app.state, b.id);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.showToast(`成功领养【${b.name}】，快召集组织讨伐！`);
          }
        },
      });
      y += 62;
    });
  } else {
    const beast = ORG_ADOPT_BEASTS.find((b) => b.id === org.adoptedBeastId) ?? ORG_ADOPT_BEASTS[0];
    const pct = Math.max(0, Math.min(1, org.adoptedBeastHp / Math.max(1, org.adoptedBeastMaxHp)));
    fillRoundRect(ctx, X, y, CW, 114, 12, '#24182e', beast.accentColor, 1.3);
    drawWorldBossVector(ctx, beast.id === 'beast_kurama' ? 'boss_nine_tails' : 'boss_ten_husk', X + 44, y + 57, 70, now);
    const rx = X + 88;
    const rw = CW - 98;
    ctx.font = `900 13.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(beast.name, rx, y + 20);
    fillRoundRect(ctx, rx, y + 34, rw, 14, 6, '#1a101a', beast.accentColor, 1);
    fillRoundRect(ctx, rx + 1, y + 35, Math.max(4, (rw - 2) * pct), 12, 5, beast.accentColor);
    ctx.font = `800 9.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(`${org.adoptedBeastHp.toLocaleString()} / ${org.adoptedBeastMaxHp.toLocaleString()}`, rx + rw / 2, y + 41.5);
    ctx.textAlign = 'left';
    drawButton(ctx, hits, {
      id: 'org_beast_fight',
      x: rx,
      y: y + 62,
      w: rw,
      h: 36,
      label: '讨伐组织尾兽',
      variant: 'red',
      disabled: org.beastChallengesToday >= ORG_BEAST_DAILY_LIMIT,
      onTap: () => {
        const res = challengeOrgBeast(app.state);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.startBattle(`组织尾兽 · ${beast.name}`, res.battle, res.loot);
        }
      },
    });
    y += 122;
  }

  y += 6;
  // 2. Org War
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText(
    `组织争霸战（胜场 ${org.orgWarWins} · 积分 ${org.orgWarScore} · 剩余 ${ORG_WAR_DAILY_LIMIT - org.orgWarAttemptsToday}/${ORG_WAR_DAILY_LIMIT}）`,
    X + 2,
    y + 10
  );
  y += 22;

  RIVAL_ORGS.forEach((rv, idx) => {
    fillRoundRect(ctx, X, y, CW, 50, 9, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(rv.name, X + 10, y + 17);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`参考战力 ${rv.power.toLocaleString()} · 奖励贡献/忍魂/元宝`, X + 10, y + 35);
    drawButton(ctx, hits, {
      id: `org_war_${idx}`,
      x: X + CW - 74,
      y: y + 10,
      w: 64,
      h: 30,
      label: '出战',
      variant: 'red',
      disabled: org.orgWarAttemptsToday >= ORG_WAR_DAILY_LIMIT,
      onTap: () => {
        const res = fightOrgWar(app.state, idx);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.startBattle(`组织战 · ${rv.name}`, res.battle, res.loot);
        }
      },
    });
    y += 56;
  });

  return y + 10;
}

/* ==================== 3. 边境战（边界碑） ==================== */

function renderBorderTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { state } = app;
  const bw = state.social.borderWar;
  let y = y0;

  fillRoundRect(ctx, X, y, CW, 174, 12, '#24182e', '#38bdf8', 1.3);
  drawBorderMonumentVector(ctx, X + 44, y + 52, 72, bw.mode, now);

  const rx = X + 88;
  const rw = CW - 98;
  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('忍界边界碑 · 边境攻防', rx, y + 18);

  const hpPct = Math.max(0, Math.min(1, bw.hp / bw.maxHp));
  fillRoundRect(ctx, rx, y + 32, rw, 13, 6, '#1a1520', '#4ade80', 1);
  fillRoundRect(ctx, rx + 1, y + 33, Math.max(3, (rw - 2) * hpPct), 11, 5, '#22c55e');
  ctx.font = `700 9.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(`阵线耐久 ${bw.hp}/${bw.maxHp}`, rx + rw / 2, y + 38.5);
  ctx.textAlign = 'left';

  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`击敌：${bw.kills} · 积分：${bw.score} · 剩余 ${BORDER_DAILY_LIMIT - bw.actionsToday}/${BORDER_DAILY_LIMIT}`, rx, y + 58);

  // Mode buttons
  const mw = (rw - 8) / 3;
  const modes: Array<{ id: 'peace' | 'provoke' | 'wander'; label: string }> = [
    { id: 'peace', label: '和平' },
    { id: 'provoke', label: '挑衅(高分)' },
    { id: 'wander', label: '游荡(回血)' },
  ];
  modes.forEach((m, i) => {
    drawButton(ctx, hits, {
      id: `bw_mode_${m.id}`,
      x: rx + i * (mw + 4),
      y: y + 74,
      w: mw,
      h: 26,
      label: m.label,
      variant: bw.mode === m.id ? 'gold' : 'ghost',
      fontSize: 9.5,
      onTap: () => {
        const res = setBorderWarMode(app.state, m.id);
        if (!res.error) app.setState(res.nextState);
      },
    });
  });

  const aw = (CW - 28) / 3;
  drawButton(ctx, hits, {
    id: 'bw_heal',
    x: X + 10,
    y: y + 124,
    w: aw,
    h: 36,
    label: '修阵(3000银)',
    variant: 'ghost',
    fontSize: 10.5,
    disabled: bw.hp >= bw.maxHp,
    onTap: () => {
      const res = healBorderHp(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('边境阵线耐久已恢复至 100！');
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'bw_act',
    x: X + 14 + aw,
    y: y + 124,
    w: aw,
    h: 36,
    label: '巡战出击',
    variant: 'red',
    disabled: bw.actionsToday >= BORDER_DAILY_LIMIT,
    onTap: () => {
      const res = executeBorderWarAction(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.startBattle('边境巡战', res.battle, res.loot);
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'bw_claim',
    x: X + 18 + aw * 2,
    y: y + 124,
    w: aw,
    h: 36,
    label: bw.claimedDailyReward ? '已领军功' : '领军功奖',
    variant: bw.claimedDailyReward ? 'ghost' : 'gold',
    fontSize: 10.5,
    disabled: bw.claimedDailyReward,
    onTap: () => {
      const res = claimBorderDailyReward(app.state);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`领取边境军功奖！元宝+${res.yuanbaoGained}、突破石+6`);
      }
    },
  });
  y += 184;

  // Leaderboard
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('边境击敌风云榜', X + 2, y + 10);
  y += 22;

  getBorderLeaderboard(state).slice(0, 6).forEach((row, idx) => {
    fillRoundRect(
      ctx,
      X,
      y,
      CW,
      32,
      7,
      row.isPlayer ? '#2b1d40' : '#171124',
      row.isPlayer ? '#fbbf24' : 'rgba(255,255,255,0.08)',
      1
    );
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = row.isPlayer ? '#4ade80' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText(`#${idx + 1} ${row.name} (${row.kills}杀)`, X + 10, y + 16);
    ctx.textAlign = 'right';
    ctx.fillText(`${row.score} 分`, X + CW - 10, y + 16);
    y += 37;
  });

  return y + 10;
}

/* ==================== 4. 跨服武道大会 ==================== */

function renderCrossTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { state } = app;
  const cs = state.social.crossServer;
  const myPower = computeTeamCombatPower(state);
  let y = y0;

  const finished = cs.eliminated || (cs.registered && cs.currentRound >= cs.matches.length);
  fillRoundRect(ctx, X, y, CW, 128, 12, '#24182e', '#fbbf24', 1.3);
  drawCrossTrophyVector(ctx, X + 44, y + 54, 68, now);

  const rx = X + 88;
  const rw = CW - 98;
  ctx.font = `900 14px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`跨服武道大会 · 第 ${cs.season} 赛季`, rx, y + 20);
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`夺冠次数：${cs.championCount} 次 · 跨服荣誉：${cs.honourPoints}`, rx, y + 40);
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`我方战力：${myPower.toLocaleString()} · 4轮淘汰制夺冠`, rx, y + 58);

  if (!cs.registered) {
    drawButton(ctx, hits, {
      id: 'cs_reg',
      x: rx,
      y: y + 76,
      w: rw,
      h: 36,
      label: '报名本届跨服大会 (5000银币)',
      variant: 'gold',
      onTap: () => {
        const res = registerCrossServer(app.state);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast('报名成功！已生成16强淘汰赛对阵表');
        }
      },
    });
  } else if (!finished) {
    const match = cs.matches[cs.currentRound];
    drawButton(ctx, hits, {
      id: 'cs_fight',
      x: rx,
      y: y + 76,
      w: rw,
      h: 36,
      label: `出战 ${match?.roundName ?? '下一轮'}`,
      variant: 'red',
      onTap: () => {
        const res = fightCrossServerRound(app.state);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.startBattle(`跨服 · ${match?.roundName ?? ''}`, res.battle, res.loot);
        }
      },
    });
  } else {
    drawButton(ctx, hits, {
      id: 'cs_new_season',
      x: rx,
      y: y + 76,
      w: rw,
      h: 36,
      label: '开启新赛季再战 (50元宝)',
      variant: 'gold',
      onTap: () => {
        const res = startNewCrossServerSeason(app.state);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast('新赛季已开启，请报名参赛！');
        }
      },
    });
  }
  y += 136;

  // Bracket rounds
  if (cs.matches.length > 0) {
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fde68a';
    ctx.fillText('本届淘汰赛对阵晋级表', X + 2, y + 10);
    y += 22;

    cs.matches.forEach((m, idx) => {
      const isCur = idx === cs.currentRound && !finished;
      const borderCol =
        m.result === 'win'
          ? '#4ade80'
          : m.result === 'lose'
            ? '#ef4444'
            : isCur
              ? '#fbbf24'
              : 'rgba(255,255,255,0.1)';
      fillRoundRect(ctx, X, y, CW, 46, 9, '#1d162c', borderCol, 1.2);
      ctx.font = `800 11.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(`${m.roundName} · vs ${m.opponentName} (${m.opponentServer})`, X + 10, y + 16);
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText(`对手战力 ${m.opponentPower.toLocaleString()}`, X + 10, y + 33);
      ctx.font = `800 10.5px ${FONT_FAMILY}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = m.result === 'win' ? '#4ade80' : m.result === 'lose' ? '#f87171' : '#fbbf24';
      ctx.fillText(
        m.result === 'win' ? '胜出晋级' : m.result === 'lose' ? '止步本轮' : isCur ? '待出战' : '未开启',
        X + CW - 10,
        y + 23
      );
      ctx.textAlign = 'left';
      y += 52;
    });
  }

  y += 6;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText(`跨服荣誉兑换阁（荣誉点：${cs.honourPoints}）`, X + 2, y + 10);
  y += 22;

  CROSS_HONOUR_SHOP.forEach((it) => {
    fillRoundRect(ctx, X, y, CW, 46, 9, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(it.name, X + 10, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(it.desc, X + 10, y + 33);
    drawButton(ctx, hits, {
      id: `ch_buy_${it.id}`,
      x: X + CW - 84,
      y: y + 8,
      w: 74,
      h: 30,
      label: `${it.cost} 荣誉`,
      variant: 'gold',
      fontSize: 10.5,
      onTap: () => {
        const res = buyCrossHonourItem(app.state, it.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`兑换成功：【${res.note}】`);
        }
      },
    });
    y += 52;
  });

  return y + 10;
}

/* ==================== 5. 国库夺宝 & 转国系统 ==================== */

function renderTreasuryTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  const tr = state.social.treasury;
  let y = y0;

  fillRoundRect(ctx, X, y, CW, 82, 12, '#24182e', '#fbbf24', 1.3);
  drawTreasuryChestVector(ctx, X + 40, y + 41, 56);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('忍村国库夺宝 · 敌境奇袭', X + 78, y + 22);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`今日奇袭次数：${TREASURY_DAILY_LIMIT - tr.snatchesToday}/${TREASURY_DAILY_LIMIT}（每次2精力）`, X + 78, y + 42);
  ctx.fillStyle = '#4ade80';
  ctx.fillText(`累计劫掠银币：${tr.totalLootedSilver.toLocaleString()}`, X + 78, y + 60);
  y += 92;

  const villages = Object.keys(WAR_VILLAGES) as VillageId[];
  if (!state.village) {
    fillRoundRect(ctx, X, y, CW, 62, 10, '#1d162c', '#ef4444', 1);
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fca5a5';
    ctx.textAlign = 'center';
    ctx.fillText('请先选择下方任一忍村宣誓效力，即可攻打其余敌国国库！', X + CW / 2, y + 31);
    y += 70;
  } else {
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'left';
    ctx.fillText('选择敌国国库奇袭（赢取12,000银币、180功勋、60元宝）', X + 2, y + 10);
    y += 22;

    villages
      .filter((vid) => vid !== state.village)
      .forEach((vid) => {
        const v = WAR_VILLAGES[vid];
        fillRoundRect(ctx, X, y, CW, 48, 9, '#1d162c', v.color, 1.1);
        ctx.font = `800 12px ${FONT_FAMILY}`;
        ctx.fillStyle = '#fef3c7';
        ctx.fillText(`${v.name} 国库`, X + 12, y + 16);
        ctx.font = `600 10px ${FONT_FAMILY}`;
        ctx.fillStyle = '#94a3b8';
        ctx.fillText(`守军强敌 · 胜利可获重赏与突破石`, X + 12, y + 34);
        drawButton(ctx, hits, {
          id: `tr_raid_${vid}`,
          x: X + CW - 78,
          y: y + 9,
          w: 68,
          h: 30,
          label: '奇袭',
          variant: 'red',
          disabled: tr.snatchesToday >= TREASURY_DAILY_LIMIT,
          onTap: () => {
            const res = snatchCountryTreasury(app.state, vid);
            if (res.error) app.showToast(res.error);
            else {
              app.setState(res.nextState);
              app.startBattle(`国库夺宝 · ${v.name}`, res.battle, res.loot);
            }
          },
        });
        y += 54;
      });
  }

  y += 6;
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText('转国系统 · 更换效忠忍村（转国需消耗 200 元宝）', X + 2, y + 10);
  y += 22;

  villages.forEach((vid) => {
    const v = WAR_VILLAGES[vid];
    const isCurrent = state.village === vid;
    fillRoundRect(ctx, X, y, CW, 48, 9, isCurrent ? '#2b1d40' : '#1d162c', v.color, 1.1);
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(`${v.name}（${v.shortName}）`, X + 12, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(v.perkLabel, X + 12, y + 34);
    drawButton(ctx, hits, {
      id: `sw_v_${vid}`,
      x: X + CW - 86,
      y: y + 9,
      w: 76,
      h: 30,
      label: isCurrent ? '当前效力' : state.village ? '转国(200元)' : '免费加入',
      variant: isCurrent ? 'ghost' : 'gold',
      fontSize: 10,
      disabled: isCurrent,
      onTap: () => {
        const res = switchVillage(app.state, vid);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`已效忠【${v.name}】！`);
        }
      },
    });
    y += 54;
  });

  return y + 10;
}
