import {
  CULTIVATION_SUPPLIES,
  EIGHT_GATES,
  EQUIP_GRADES,
  EQUIP_SLOT_LABELS,
  GOD_CARD_RECIPES,
  MARK_MAP,
  PETS,
  PET_MAP,
} from '../../data/cultivation';
import { EQUIPMENT_MAP } from '../../data/equipments';
import { NINJA_MAP } from '../../data/ninjas';
import { SKILLS } from '../../data/skills';
import { MarkInstance, NinjaInstance, PetInstance } from '../../data/types';
import {
  MAX_BREAKTHROUGH,
  MAX_EIGHT_GATES,
  MAX_EQUIP_GRADE,
  MAX_MARK_TIER,
  MAX_PET_LEVEL,
  MAX_PET_RANK,
  MAX_PET_STAR,
  MAX_SKILL_LEVEL,
  advanceEquipment,
  advancePet,
  assignPetToPsychicSlot,
  breakthroughNinja,
  buyCultivationSupply,
  confirmNinjaPotential,
  equipMark,
  feedAttributeDan,
  fuseMarks,
  getBreakthroughCost,
  getMarkSetBonuses,
  getMarkStats,
  getMaxDanPerStat,
  getPetStats,
  getPsychicArrayBonuses,
  inheritNinja,
  levelUpPet,
  openEightGate,
  rollNinjaPotential,
  splitNinjaCard,
  synthesizeGodCard,
  synthesizePetFromFragments,
  trainPet,
  upgradeNinjaSkill,
} from '../../engine/cultivation';
import { computeNinjaStats } from '../../engine/stats';
import { RuntimeSurface } from '../platformAdapter';
import { CultivateSubTab, DouyinAppContext } from '../types';
import {
  FONT_FAMILY,
  HitBox,
  addHitBox,
  drawButton,
  drawNinjaCard,
  fillRoundRect,
  fitText,
} from '../uiPrimitives';
import {
  drawCultivationGlyph,
  drawEightGatesDiagram,
  drawEquipGradeVector,
  drawMarkVector,
  drawPetVector,
} from '../vectorArt';

const SUB_TABS: Array<{ id: CultivateSubTab; label: string }> = [
  { id: 'pet', label: '通灵' },
  { id: 'breakthrough', label: '突破' },
  { id: 'gates', label: '八门' },
  { id: 'forge', label: '锻造' },
  { id: 'inherit', label: '传承' },
];

export function renderCultivationContent(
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

  // Sub-tab bar (5 compact tabs with vector glyphs)
  const gap = 5;
  const tw = (CW - gap * 4) / 5;
  SUB_TABS.forEach((t, idx) => {
    const tx = X + idx * (tw + gap);
    const active = app.cultivateSubTab === t.id;
    fillRoundRect(
      ctx,
      tx,
      y,
      tw,
      34,
      8,
      active ? '#b45309' : '#1d162c',
      active ? '#fde047' : 'rgba(255,255,255,0.12)',
      1.2
    );
    drawCultivationGlyph(ctx, t.id, tx + 13, y + 17, 15, active ? '#fef08a' : '#94a3b8');
    ctx.font = `800 11px ${FONT_FAMILY}`;
    ctx.fillStyle = active ? '#fffbeb' : '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(t.label, tx + 23, y + 17.5);
    addHitBox(hits, `cult_tab_${t.id}`, tx, y, tw, 34, () => {
      app.setCultivateSubTab(t.id);
    });
  });
  y += 42;

  if (app.cultivateSubTab === 'pet') {
    return renderPetTab(ctx, surface, app, hits, X, CW, y, now);
  }
  if (app.cultivateSubTab === 'breakthrough') {
    return renderBreakthroughTab(ctx, surface, app, hits, X, CW, y);
  }
  if (app.cultivateSubTab === 'gates') {
    return renderGatesTab(ctx, surface, app, hits, X, CW, y, now);
  }
  if (app.cultivateSubTab === 'forge') {
    return renderForgeTab(ctx, app, hits, X, CW, y);
  }
  return renderInheritTab(ctx, surface, app, hits, X, CW, y);
}

/* ==================== Helpers ==================== */

function resolveTargetNinja(app: DouyinAppContext): NinjaInstance | undefined {
  const { state } = app;
  const found = state.ninjas.find((n) => n.uid === app.cultivateNinjaUid);
  if (found) return found;
  const firstLineupUid = state.lineup.find(Boolean);
  return state.ninjas.find((n) => n.uid === firstLineupUid) ?? state.ninjas[0];
}

function renderNinjaStrip(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y: number,
  activeNinja: NinjaInstance
): number {
  const { state } = app;
  // Prioritize lineup ninjas then others, up to 6
  const lineupSet = new Set(state.lineup.filter(Boolean) as string[]);
  const ordered = [
    ...state.ninjas.filter((n) => lineupSet.has(n.uid)),
    ...state.ninjas.filter((n) => !lineupSet.has(n.uid)),
  ].slice(0, 6);

  fillRoundRect(ctx, X, y, CW, 76, 10, '#1d162c', 'rgba(255,255,255,0.1)', 1);
  const sw = (CW - 16 - 5 * 5) / 6;
  ordered.forEach((nj, i) => {
    const tpl = NINJA_MAP[nj.templateId];
    if (!tpl) return;
    const sx = X + 8 + i * (sw + 5);
    const sy = y + 7;
    const isSel = nj.uid === activeNinja.uid;
    drawNinjaCard(ctx, surface, tpl, {
      x: sx,
      y: sy,
      w: sw,
      h: 48,
      level: nj.level,
      reincarnation: nj.reincarnation,
      selected: isSel,
      showStar: false,
    });
    ctx.font = `700 9px ${FONT_FAMILY}`;
    ctx.fillStyle = isSel ? '#fde047' : '#cbd5e1';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(fitText(ctx, tpl.name.split('·')[0], sw, ctx.font), sx + sw / 2, sy + 57);
    addHitBox(hits, `cult_pick_nj_${nj.uid}`, sx, sy, sw, 62, () => {
      app.setCultivateNinjaUid(nj.uid);
    });
  });

  return y + 84;
}

/* ==================== 1. 通灵兽与通灵阵 ==================== */

function renderPetTab(
  ctx: CanvasRenderingContext2D,
  _surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { state } = app;
  let y = y0;

  const petMap: Record<string, PetInstance> = {};
  for (const p of state.pets) petMap[p.uid] = p;

  const selectedPet = petMap[app.cultivatePetUid] ?? state.pets[0];
  const arrayBonus = getPsychicArrayBonuses(state);

  // 1. Psychic Array 6 slots
  fillRoundRect(ctx, X, y, CW, 128, 12, '#1d162c', '#f59e0b', 1.2);
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('通灵阵（1号主战出击 · 2~6号全队助阵）', X + 10, y + 16);

  ctx.font = `700 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#4ade80';
  ctx.fillText(
    `全队阵法加成：攻+${arrayBonus.atkBonus} 防+${arrayBonus.defBonus} 血+${arrayBonus.hpBonus} 查+${arrayBonus.chakraBonus}`,
    X + 10,
    y + 33
  );

  const sw = (CW - 20 - 5 * 5) / 6;
  for (let i = 0; i < 6; i++) {
    const sx = X + 10 + i * (sw + 5);
    const sy = y + 46;
    const uid = state.psychicArray[i] ?? null;
    const pet = uid ? petMap[uid] : undefined;
    const tpl = pet ? PET_MAP[pet.templateId] : undefined;
    const isMain = i === 0;

    fillRoundRect(
      ctx,
      sx,
      sy,
      sw,
      58,
      8,
      'rgba(0,0,0,0.38)',
      isMain ? '#f59e0b' : tpl ? '#38bdf8' : 'rgba(255,255,255,0.14)',
      isMain ? 1.5 : 1
    );

    if (tpl && pet) {
      drawPetVector(ctx, tpl.vectorKey, sx + sw / 2, sy + 26, sw * 0.78, tpl.accentColor, now);
      ctx.font = `700 9px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.fillText(`Lv.${pet.level}`, sx + sw / 2, sy + 50);
    } else {
      ctx.font = `800 14px ${FONT_FAMILY}`;
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText('+', sx + sw / 2, sy + 29);
    }
    ctx.font = `700 9px ${FONT_FAMILY}`;
    ctx.fillStyle = isMain ? '#fbbf24' : '#94a3b8';
    ctx.textAlign = 'center';
    ctx.fillText(isMain ? '主战' : `助${i}`, sx + sw / 2, sy + 69);

    addHitBox(hits, `psychic_slot_${i}`, sx, sy, sw, 74, () => {
      if (!selectedPet) {
        app.showToast('请先合成或获取通灵兽');
        return;
      }
      const nextUid = uid === selectedPet.uid ? null : selectedPet.uid;
      const res = assignPetToPsychicSlot(app.state, i, nextUid);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(nextUid ? `已将通灵兽配置至${isMain ? '主战' : `${i}号助阵`}位` : '已从通灵阵卸下');
      }
    });
  }
  y += 136;

  // 2. Selected Pet Detail & Actions
  if (selectedPet && PET_MAP[selectedPet.templateId]) {
    const tpl = PET_MAP[selectedPet.templateId];
    const st = getPetStats(selectedPet);
    fillRoundRect(ctx, X, y, CW, 212, 12, '#24182e', tpl.accentColor, 1.4);

    // Vector art box
    fillRoundRect(ctx, X + 10, y + 12, 86, 86, 10, 'rgba(0,0,0,0.42)', tpl.accentColor, 1.2);
    drawPetVector(ctx, tpl.vectorKey, X + 53, y + 55, 76, tpl.accentColor, now);

    const rx = X + 106;
    const rw = CW - 116;
    ctx.font = `900 14px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${tpl.name}${selectedPet.rank > 0 ? ` +${selectedPet.rank}` : ''}`, rx, y + 20);

    ctx.font = `700 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(
      `Lv.${selectedPet.level}/${MAX_PET_LEVEL} · ★${selectedPet.star}/${MAX_PET_STAR} (${selectedPet.starExp}/100)`,
      rx,
      y + 39
    );

    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      `攻${st.atk} 防${st.def} 血${st.hp} 查${st.chakra}`,
      rx,
      y + 57
    );
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(fitText(ctx, `奥义【${tpl.skillName}】· 口粮:${state.petFood} 进阶丹:${state.petAdvanceStones}`, rw, ctx.font), rx, y + 75);
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(fitText(ctx, tpl.skillDesc, rw, ctx.font), rx, y + 92);

    const bw = (CW - 26) / 2;
    drawButton(ctx, hits, {
      id: 'pet_lv_1',
      x: X + 10,
      y: y + 112,
      w: bw,
      h: 32,
      label: '口粮升级 +1',
      variant: 'green',
      onTap: () => {
        const res = levelUpPet(app.state, selectedPet.uid, 1);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`${tpl.name} 升至 Lv.${selectedPet.level + res.gained}`);
        }
      },
    });
    drawButton(ctx, hits, {
      id: 'pet_lv_5',
      x: X + 16 + bw,
      y: y + 112,
      w: bw,
      h: 32,
      label: '连升 5 级',
      variant: 'gold',
      onTap: () => {
        const res = levelUpPet(app.state, selectedPet.uid, 5);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`${tpl.name} 连升 ${res.gained} 级！`);
        }
      },
    });

    drawButton(ctx, hits, {
      id: 'pet_train_norm',
      x: X + 10,
      y: y + 150,
      w: bw,
      h: 32,
      label: '普通驯养 (3口粮)',
      variant: 'ghost',
      fontSize: 10.5,
      onTap: () => {
        const res = trainPet(app.state, selectedPet.uid, 'normal');
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(
            `${res.crit ? '暴击！' : ''}驯养成功${res.leveledStar ? '，星级提升！' : ''}`
          );
        }
      },
    });
    drawButton(ctx, hits, {
      id: 'pet_train_spec',
      x: X + 16 + bw,
      y: y + 150,
      w: bw,
      h: 32,
      label: '元宝特训 (35元宝)',
      variant: 'red',
      fontSize: 10.5,
      onTap: () => {
        const res = trainPet(app.state, selectedPet.uid, 'special');
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(
            `${res.crit ? '暴击！' : ''}特训成功${res.leveledStar ? '，星级提升！' : ''}`
          );
        }
      },
    });

    const reqStar = (selectedPet.rank + 1) * 2;
    const stoneCost = (selectedPet.rank + 1) * 4;
    drawButton(ctx, hits, {
      id: 'pet_adv',
      x: X + 10,
      y: y + 186,
      w: CW - 20,
      h: 22,
      label:
        selectedPet.rank >= MAX_PET_RANK
          ? '已达最高进阶 +5'
          : `通灵进阶 +${selectedPet.rank + 1}（需${reqStar}星 · ${stoneCost}进阶丹）`,
      variant: 'gold',
      fontSize: 10,
      disabled: selectedPet.rank >= MAX_PET_RANK,
      onTap: () => {
        const res = advancePet(app.state, selectedPet.uid);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`${tpl.name} 进阶成功 (+${selectedPet.rank + 1})！`);
        }
      },
    });

    y += 220;
  }

  // 3. Owned Pets + Pet Fragment Synthesis
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText('通灵兽列表与碎片召唤', X + 2, y + 12);
  y += 24;

  state.pets.forEach((pet) => {
    const tpl = PET_MAP[pet.templateId];
    if (!tpl) return;
    const isSel = selectedPet?.uid === pet.uid;
    const slotIdx = state.psychicArray.indexOf(pet.uid);
    fillRoundRect(ctx, X, y, CW, 50, 9, '#1d162c', isSel ? '#fbbf24' : 'rgba(255,255,255,0.1)', 1.2);
    drawPetVector(ctx, tpl.vectorKey, X + 26, y + 25, 38, tpl.accentColor);
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(`${tpl.name} Lv.${pet.level} · ★${pet.star}`, X + 52, y + 17);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = slotIdx >= 0 ? '#4ade80' : '#94a3b8';
    ctx.fillText(slotIdx === 0 ? '通灵阵 · 主战出击' : slotIdx > 0 ? `通灵阵 · ${slotIdx}号助阵` : '点击选中后点上方阵位上阵', X + 52, y + 35);
    addHitBox(hits, `pet_row_${pet.uid}`, X, y, CW, 50, () => {
      app.setCultivatePetUid(pet.uid);
    });
    y += 56;
  });

  PETS.forEach((tpl) => {
    const owned = state.pets.some((p) => p.templateId === tpl.id);
    if (owned) return;
    const frags = state.petFragments[tpl.id] ?? 0;
    fillRoundRect(ctx, X, y, CW, 48, 9, '#171124', 'rgba(255,255,255,0.08)', 1);
    drawPetVector(ctx, tpl.vectorKey, X + 26, y + 24, 34, tpl.accentColor);
    ctx.font = `800 12px ${FONT_FAMILY}`;
    ctx.fillStyle = '#cbd5e1';
    ctx.textAlign = 'left';
    ctx.fillText(`${tpl.name} (${tpl.rarity}★)`, X + 52, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`碎片进度：${frags} / ${tpl.fragmentsNeeded}`, X + 52, y + 34);
    drawButton(ctx, hits, {
      id: `pet_syn_${tpl.id}`,
      x: X + CW - 74,
      y: y + 10,
      w: 64,
      h: 28,
      label: '召唤',
      variant: frags >= tpl.fragmentsNeeded ? 'gold' : 'ghost',
      disabled: frags < tpl.fragmentsNeeded,
      onTap: () => {
        const res = synthesizePetFromFragments(app.state, tpl.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`成功召唤通灵兽【${tpl.name}】！`);
        }
      },
    });
    y += 54;
  });

  return y + 10;
}

/* ==================== 2. 突破 / 潜能洗炼 / 属性丹 ==================== */

function renderBreakthroughTab(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  const activeNinja = resolveTargetNinja(app);
  if (!activeNinja) return y0 + 40;
  const tpl = NINJA_MAP[activeNinja.templateId];
  let y = renderNinjaStrip(ctx, surface, app, hits, X, CW, y0, activeNinja);

  const stats = computeNinjaStats(activeNinja, state);
  const bt = activeNinja.breakthrough ?? 0;
  const btCost = getBreakthroughCost(activeNinja);

  // 1. Breakthrough Card
  fillRoundRect(ctx, X, y, CW, 92, 12, '#24182e', '#f59e0b', 1.2);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${tpl?.name ?? '忍者'} · 突破 +${bt}/${MAX_BREAKTHROUGH}`, X + 10, y + 18);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`当前全基础成长 +${bt * 10}% · 战力 ${stats.combatPower.toLocaleString()}`, X + 10, y + 38);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(
    bt >= MAX_BREAKTHROUGH
      ? '已达最高突破境界！'
      : `持有突破石：${state.breakthroughStones}（本次需 ${btCost.stones} 石 + ${btCost.silver} 银币）`,
    X + 10,
    y + 57
  );
  drawButton(ctx, hits, {
    id: 'nj_bt_btn',
    x: X + CW - 78,
    y: y + 14,
    w: 68,
    h: 32,
    label: bt >= MAX_BREAKTHROUGH ? '已满阶' : '突破',
    variant: 'gold',
    disabled: bt >= MAX_BREAKTHROUGH,
    onTap: () => {
      const res = breakthroughNinja(app.state, activeNinja.uid);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`突破成功！晋升至突破 +${bt + 1}`);
      }
    },
  });
  y += 100;

  // 2. Potential Wash Card
  const pot = activeNinja.potential ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const pend = activeNinja.pendingPotential ?? null;
  fillRoundRect(ctx, X, y, CW, pend ? 136 : 98, 12, '#1d162c', '#38bdf8', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.fillText(`潜能洗炼 · 持有洗炼丹 ${state.potentialPills} 颗`, X + 10, y + 17);
  ctx.font = `700 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(`当前潜能：攻+${pot.atk}  防+${pot.def}  血+${pot.hp}  查+${pot.chakra}`, X + 10, y + 36);

  const hw = (CW - 26) / 2;
  drawButton(ctx, hits, {
    id: 'pot_norm',
    x: X + 10,
    y: y + 52,
    w: hw,
    h: 30,
    label: '普通洗炼 (2丹+1000银)',
    variant: 'ghost',
    fontSize: 10,
    onTap: () => {
      const res = rollNinjaPotential(app.state, activeNinja.uid, 'normal');
      if (res.error) app.showToast(res.error);
      else app.setState(res.nextState);
    },
  });
  drawButton(ctx, hits, {
    id: 'pot_elite',
    x: X + 16 + hw,
    y: y + 52,
    w: hw,
    h: 30,
    label: '精英洗炼 (2丹+30元宝)',
    variant: 'red',
    fontSize: 10,
    onTap: () => {
      const res = rollNinjaPotential(app.state, activeNinja.uid, 'elite');
      if (res.error) app.showToast(res.error);
      else app.setState(res.nextState);
    },
  });

  if (pend) {
    ctx.font = `700 10.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fde047';
    ctx.fillText(
      `新潜能：攻+${pend.atk}(${pend.atk - pot.atk >= 0 ? '+' : ''}${pend.atk - pot.atk}) 防+${pend.def} 血+${pend.hp} 查+${pend.chakra}`,
      X + 10,
      y + 94
    );
    drawButton(ctx, hits, {
      id: 'pot_accept',
      x: X + 10,
      y: y + 104,
      w: hw,
      h: 26,
      label: '确认替换',
      variant: 'green',
      fontSize: 10.5,
      onTap: () => {
        const res = confirmNinjaPotential(app.state, activeNinja.uid, true);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast('已替换新潜能属性！');
        }
      },
    });
    drawButton(ctx, hits, {
      id: 'pot_discard',
      x: X + 16 + hw,
      y: y + 104,
      w: hw,
      h: 26,
      label: '放弃保留原属性',
      variant: 'ghost',
      fontSize: 10.5,
      onTap: () => {
        const res = confirmNinjaPotential(app.state, activeNinja.uid, false);
        if (res.error) app.showToast(res.error);
        else app.setState(res.nextState);
      },
    });
    y += 144;
  } else {
    y += 106;
  }

  // 3. Attribute Dans Card
  const danMap = activeNinja.danCount ?? { atk: 0, def: 0, hp: 0, chakra: 0 };
  const cap = getMaxDanPerStat(activeNinja);
  const danItems: Array<{ key: 'atk' | 'def' | 'hp' | 'chakra'; label: string; unit: number; col: string }> = [
    { key: 'atk', label: '攻击丹', unit: 18, col: '#f43f5e' },
    { key: 'def', label: '防御丹', unit: 14, col: '#38bdf8' },
    { key: 'hp', label: '生命丹', unit: 95, col: '#4ade80' },
    { key: 'chakra', label: '查克拉丹', unit: 16, col: '#c084fc' },
  ];

  fillRoundRect(ctx, X, y, CW, 196, 12, '#1d162c', 'rgba(255,255,255,0.12)', 1);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.fillText(`属性丹培养（单属性上限 ${cap} · 突破/转生提升上限）`, X + 10, y + 18);

  danItems.forEach((it, idx) => {
    const dy = y + 36 + idx * 38;
    const used = danMap[it.key];
    const bag = state.attrDans[it.key] ?? 0;
    fillRoundRect(ctx, X + 10, dy, CW - 20, 32, 7, 'rgba(0,0,0,0.35)', 'rgba(255,255,255,0.08)', 1);
    ctx.font = `700 11px ${FONT_FAMILY}`;
    ctx.fillStyle = it.col;
    ctx.textAlign = 'left';
    ctx.fillText(`${it.label} (${used}/${cap}) · +${used * it.unit}`, X + 18, dy + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'right';
    ctx.fillText(`背包:${bag}`, X + CW - 84, dy + 16);
    drawButton(ctx, hits, {
      id: `dan_feed_${it.key}`,
      x: X + CW - 76,
      y: dy + 4,
      w: 58,
      h: 24,
      label: '喂食+1',
      variant: bag > 0 && used < cap ? 'gold' : 'ghost',
      fontSize: 10,
      disabled: bag <= 0 || used >= cap,
      onTap: () => {
        const res = feedAttributeDan(app.state, activeNinja.uid, it.key, 1);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`${it.label} +${res.fed}！`);
        }
      },
    });
  });

  return y + 204;
}

/* ==================== 3. 八门遁甲 & 忍术升级 ==================== */

function renderGatesTab(
  ctx: CanvasRenderingContext2D,
  surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number,
  now: number
): number {
  const { state } = app;
  const activeNinja = resolveTargetNinja(app);
  if (!activeNinja) return y0 + 40;
  const tpl = NINJA_MAP[activeNinja.templateId];
  let y = renderNinjaStrip(ctx, surface, app, hits, X, CW, y0, activeNinja);

  const unlocked = activeNinja.eightGates ?? 0;
  const nextGate = unlocked < MAX_EIGHT_GATES ? EIGHT_GATES[unlocked] : null;

  // 1. Eight Gates Diagram Card
  fillRoundRect(ctx, X, y, CW, 178, 12, '#1d162c', '#38bdf8', 1.3);
  drawEightGatesDiagram(ctx, X + 78, y + 89, 54, unlocked, now);

  const rx = X + 154;
  const rw = CW - 164;
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`八门遁甲 · ${unlocked}/${MAX_EIGHT_GATES}`, rx, y + 22);

  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#38bdf8';
  ctx.fillText(`持有八门秘卷：${state.gateScrolls} 卷`, rx, y + 42);

  if (nextGate) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`下一门：【${nextGate.name}】`, rx, y + 62);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(
      fitText(
        ctx,
        `攻+${nextGate.atkBonus} 防+${nextGate.defBonus} 血+${nextGate.hpBonus} 触发+${nextGate.triggerBonusPct}%`,
        rw,
        ctx.font
      ),
      rx,
      y + 82
    );
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`消耗：${nextGate.scrollCost}秘卷 + ${nextGate.silverCost}银币`, rx, y + 102);
  } else {
    ctx.fillStyle = '#4ade80';
    ctx.fillText('八门全部贯通，战力达至巅峰！', rx, y + 72);
  }

  drawButton(ctx, hits, {
    id: 'gate_open_btn',
    x: rx,
    y: y + 124,
    w: rw,
    h: 36,
    label: nextGate ? `开启【${nextGate.name}】` : '八门已圆满',
    variant: nextGate ? 'gold' : 'ghost',
    disabled: !nextGate,
    onTap: () => {
      const res = openEightGate(app.state, activeNinja.uid);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`八门遁甲·【${res.openedGateName}】开启成功！`);
      }
    },
  });
  y += 186;

  // 2. Skill Upgrade Card
  const skillLv = activeNinja.skillLevel ?? 1;
  const skill = tpl ? SKILLS[tpl.skillId] : undefined;
  const stats = computeNinjaStats(activeNinja, state);
  const scrollCost = 1 + skillLv;
  const silverCost = 1500 * skillLv;

  fillRoundRect(ctx, X, y, CW, 120, 12, '#24182e', '#a855f7', 1.2);
  ctx.font = `900 13.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#f3e8ff';
  ctx.textAlign = 'left';
  ctx.fillText(`奥义忍术：【${skill?.name ?? '秘术'}】 Lv.${skillLv}/${MAX_SKILL_LEVEL}`, X + 10, y + 20);
  ctx.font = `600 10.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(
    `当前触发率 ${Math.round(stats.triggerRate * 100)}% · 技能威力加成 +${(skillLv - 1) * 8}%`,
    X + 10,
    y + 42
  );
  ctx.fillStyle = '#c084fc';
  ctx.fillText(
    skillLv >= MAX_SKILL_LEVEL
      ? '忍术奥义已臻化境！'
      : `持有忍术卷：${state.jutsuScrolls}（升级需 ${scrollCost} 卷 + ${silverCost} 银币）`,
    X + 10,
    y + 62
  );

  drawButton(ctx, hits, {
    id: 'skill_lv_btn',
    x: X + 10,
    y: y + 78,
    w: CW - 20,
    h: 32,
    label: skillLv >= MAX_SKILL_LEVEL ? '忍术已满级' : `研习奥义至 Lv.${skillLv + 1}`,
    variant: skillLv >= MAX_SKILL_LEVEL ? 'ghost' : 'red',
    disabled: skillLv >= MAX_SKILL_LEVEL,
    onTap: () => {
      const res = upgradeNinjaSkill(app.state, activeNinja.uid);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`奥义【${skill?.name ?? '秘术'}】升至 Lv.${skillLv + 1}！`);
      }
    },
  });

  return y + 128;
}

/* ==================== 4. 装备升阶 & 印记融合 ==================== */

function renderForgeTab(
  ctx: CanvasRenderingContext2D,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  let y = y0;

  // 1. Equipment Grade Advancement
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`装备升阶（凡品→仙器 · 持有淬炼精铁：${state.equipRefineStones}）`, X + 2, y + 12);
  y += 24;

  state.equipments.slice(0, 6).forEach((eq) => {
    const tpl = EQUIPMENT_MAP[eq.templateId];
    if (!tpl) return;
    const grade = eq.grade ?? 0;
    const gCfg = EQUIP_GRADES[grade];
    const nextCfg = grade < MAX_EQUIP_GRADE ? EQUIP_GRADES[grade + 1] : null;
    fillRoundRect(ctx, X, y, CW, 52, 9, '#1d162c', gCfg.color, 1.1);
    drawEquipGradeVector(ctx, tpl.slot, grade, X + 26, y + 26, 36);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = gCfg.color;
    ctx.textAlign = 'left';
    ctx.fillText(`[${gCfg.name}] ${tpl.name} Lv.${eq.level}`, X + 52, y + 17);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(
      nextCfg
        ? `${EQUIP_SLOT_LABELS[tpl.slot]} · 下阶[${nextCfg.name}]需 ${nextCfg.stoneCost}精铁`
        : `${EQUIP_SLOT_LABELS[tpl.slot]} · 已达仙器极境`,
      X + 52,
      y + 35
    );
    drawButton(ctx, hits, {
      id: `eq_adv_${eq.uid}`,
      x: X + CW - 74,
      y: y + 11,
      w: 64,
      h: 30,
      label: nextCfg ? '升阶' : '满阶',
      variant: nextCfg ? 'gold' : 'ghost',
      disabled: !nextCfg,
      onTap: () => {
        const res = advanceEquipment(app.state, eq.uid);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`【${tpl.name}】升阶为【${res.newGradeName}】！`);
        }
      },
    });
    y += 58;
  });

  y += 6;

  // 2. Mark Slots & Set Bonus Summary
  const markBonus = getMarkSetBonuses(state);
  fillRoundRect(ctx, X, y, CW, 128, 12, '#24182e', '#38bdf8', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fef3c7';
  ctx.textAlign = 'left';
  ctx.fillText('印记装配槽（点击选槽位 · 双击已装槽可卸下）', X + 10, y + 17);
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = markBonus.activeSetLabels.length > 0 ? '#4ade80' : '#94a3b8';
  ctx.fillText(
    markBonus.activeSetLabels.length > 0
      ? `激活套装：${markBonus.activeSetLabels.join(' / ')}`
      : '凑齐同系2枚/4枚印记激活全队套装光环',
    X + 10,
    y + 34
  );

  const markMap: Record<string, MarkInstance> = {};
  for (const m of state.marks) markMap[m.uid] = m;

  const mw = (CW - 20 - 3 * 8) / 4;
  for (let i = 0; i < 4; i++) {
    const mx = X + 10 + i * (mw + 8);
    const my = y + 48;
    const uid = state.equippedMarks[i] ?? null;
    const mk = uid ? markMap[uid] : undefined;
    const tpl = mk ? MARK_MAP[mk.templateId] : undefined;
    const selected = app.selectedMarkSlot === i;

    fillRoundRect(
      ctx,
      mx,
      my,
      mw,
      64,
      8,
      'rgba(0,0,0,0.4)',
      selected ? '#fbbf24' : tpl ? tpl.color : 'rgba(255,255,255,0.14)',
      selected ? 1.8 : 1
    );
    if (mk && tpl) {
      drawMarkVector(ctx, mk.templateId, mk.tier, mx + mw / 2, my + 24, 34);
      ctx.font = `700 9px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.textAlign = 'center';
      ctx.fillText(fitText(ctx, `${tpl.name.split('·')[1] ?? tpl.name} ${mk.tier}阶`, mw - 4, ctx.font), mx + mw / 2, my + 53);
    } else {
      ctx.font = `700 10px ${FONT_FAMILY}`;
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'center';
      ctx.fillText(`槽位${i + 1}`, mx + mw / 2, my + 32);
    }
    addHitBox(hits, `mk_slot_${i}`, mx, my, mw, 64, () => {
      if (selected && uid) {
        const res = equipMark(app.state, i, null);
        if (!res.error) app.setState(res.nextState);
        app.showToast(`已卸下槽位 ${i + 1} 印记`);
      } else {
        app.setSelectedMarkSlot(i);
      }
    });
  }
  y += 136;

  // 3. Mark Bag & Fusion
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText(`印记仓库与二合一融合（当前选中槽位 ${app.selectedMarkSlot + 1}）`, X + 2, y + 12);
  y += 24;

  state.marks.forEach((mk) => {
    const tpl = MARK_MAP[mk.templateId];
    if (!tpl) return;
    const st = getMarkStats(mk);
    const partner = state.marks.find(
      (other) => other.uid !== mk.uid && other.templateId === mk.templateId && other.tier === mk.tier && mk.tier < MAX_MARK_TIER
    );
    const eqSlot = state.equippedMarks.indexOf(mk.uid);

    fillRoundRect(ctx, X, y, CW, 52, 9, '#1d162c', tpl.color, 1);
    drawMarkVector(ctx, mk.templateId, mk.tier, X + 26, y + 26, 36);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'left';
    ctx.fillText(`${tpl.name} (${mk.tier}阶)${eqSlot >= 0 ? ` [槽${eqSlot + 1}]` : ''}`, X + 52, y + 17);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`攻+${st.atk} 防+${st.def} 血+${st.hp} 查+${st.chakra}`, X + 52, y + 35);

    drawButton(ctx, hits, {
      id: `mk_eq_${mk.uid}`,
      x: X + CW - (partner ? 136 : 68),
      y: y + 11,
      w: 60,
      h: 30,
      label: eqSlot === app.selectedMarkSlot ? '已装备' : '装配',
      variant: eqSlot === app.selectedMarkSlot ? 'ghost' : 'green',
      fontSize: 10.5,
      disabled: eqSlot === app.selectedMarkSlot,
      onTap: () => {
        const res = equipMark(app.state, app.selectedMarkSlot, mk.uid);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`已装配到印记槽位 ${app.selectedMarkSlot + 1}`);
        }
      },
    });

    if (partner) {
      drawButton(ctx, hits, {
        id: `mk_fuse_${mk.uid}`,
        x: X + CW - 70,
        y: y + 11,
        w: 62,
        h: 30,
        label: '二合一',
        variant: 'gold',
        fontSize: 10.5,
        onTap: () => {
          const res = fuseMarks(app.state, mk.uid, partner.uid);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.showToast(`印记融合成功！晋升为 ${res.resultTier} 阶【${tpl.name}】`);
          }
        },
      });
    }
    y += 58;
  });

  return y + 10;
}

/* ==================== 5. 忍者传承 / 炼魂分解 / 神卡合成 / 忍魂补给 ==================== */

function renderInheritTab(
  ctx: CanvasRenderingContext2D,
  _surface: RuntimeSurface,
  app: DouyinAppContext,
  hits: HitBox[],
  X: number,
  CW: number,
  y0: number
): number {
  const { state } = app;
  let y = y0;

  // 1. Ninja Inheritance
  const src = state.ninjas.find((n) => n.uid === app.inheritSourceUid) ?? state.ninjas[0];
  const dst =
    state.ninjas.find((n) => n.uid === app.inheritTargetUid && n.uid !== src?.uid) ??
    state.ninjas.find((n) => n.uid !== src?.uid) ??
    state.ninjas[0];
  const srcTpl = src ? NINJA_MAP[src.templateId] : undefined;
  const dstTpl = dst ? NINJA_MAP[dst.templateId] : undefined;

  fillRoundRect(ctx, X, y, CW, 128, 12, '#1d162c', '#38bdf8', 1.2);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#7dd3fc';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('忍者传承（点击名牌可切换传功源与接收者）', X + 10, y + 17);

  const hw = (CW - 26) / 2;
  if (src && srcTpl) {
    drawButton(ctx, hits, {
      id: 'inh_pick_src',
      x: X + 10,
      y: y + 34,
      w: hw,
      h: 36,
      label: `源: ${srcTpl.name.split('·')[0]} Lv.${src.level}`,
      variant: 'ghost',
      fontSize: 10.5,
      onTap: () => {
        const idx = state.ninjas.findIndex((n) => n.uid === src.uid);
        const next = state.ninjas[(idx + 1) % state.ninjas.length];
        if (next) app.setInheritSourceUid(next.uid);
      },
    });
  }
  if (dst && dstTpl) {
    drawButton(ctx, hits, {
      id: 'inh_pick_dst',
      x: X + 16 + hw,
      y: y + 34,
      w: hw,
      h: 36,
      label: `受: ${dstTpl.name.split('·')[0]} Lv.${dst.level}`,
      variant: 'ghost',
      fontSize: 10.5,
      onTap: () => {
        const idx = state.ninjas.findIndex((n) => n.uid === dst.uid);
        const next = state.ninjas[(idx + 1) % state.ninjas.length];
        if (next) app.setInheritTargetUid(next.uid);
      },
    });
  }

  drawButton(ctx, hits, {
    id: 'inh_do_norm',
    x: X + 10,
    y: y + 80,
    w: hw,
    h: 34,
    label: '普通传承 80% (5000银)',
    variant: 'green',
    fontSize: 10,
    onTap: () => {
      if (!src || !dst) return;
      const res = inheritNinja(app.state, src.uid, dst.uid, 'normal');
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('普通传承成功！经验与突破已转移 80%');
      }
    },
  });
  drawButton(ctx, hits, {
    id: 'inh_do_perf',
    x: X + 16 + hw,
    y: y + 80,
    w: hw,
    h: 34,
    label: '完美传承 100% (200元宝)',
    variant: 'gold',
    fontSize: 10,
    onTap: () => {
      if (!src || !dst) return;
      const res = inheritNinja(app.state, src.uid, dst.uid, 'perfect');
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast('完美传承成功！100% 全额保留！');
      }
    },
  });
  y += 136;

  // 2. God Card Synthesis
  const spareHighCards = state.ninjas.filter((n) => {
    if (state.lineup.includes(n.uid)) return false;
    const t = NINJA_MAP[n.templateId];
    return Boolean(t && t.rarity >= 4);
  });
  const mat1 = spareHighCards.find((n) => n.uid === app.godMat1Uid) ?? spareHighCards[0];
  const mat2 = spareHighCards.find((n) => n.uid === app.godMat2Uid && n.uid !== mat1?.uid) ?? spareHighCards[1];
  const recipe = GOD_CARD_RECIPES[0];

  fillRoundRect(ctx, X, y, CW, 134, 12, '#24182e', '#f59e0b', 1.3);
  ctx.font = `800 12.5px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.textAlign = 'left';
  ctx.fillText(`神卡合成（精粹:${state.godCardEssence}/${recipe.essenceCost} · 忍魂:${state.ninjaSouls}/${recipe.soulCost}）`, X + 10, y + 17);
  ctx.font = `600 10px ${FONT_FAMILY}`;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(`消耗两张未上阵4★+忍者 → 合成 Lv.20 转生+1 突破+2【${recipe.label}】`, X + 10, y + 35);

  const m1Name = mat1 ? NINJA_MAP[mat1.templateId]?.name.split('·')[0] : '无4★+闲置卡';
  const m2Name = mat2 ? NINJA_MAP[mat2.templateId]?.name.split('·')[0] : '无第2张4★+卡';

  drawButton(ctx, hits, {
    id: 'god_pick_1',
    x: X + 10,
    y: y + 48,
    w: hw,
    h: 30,
    label: `材料1: ${m1Name}`,
    variant: 'ghost',
    fontSize: 10.5,
    onTap: () => {
      if (spareHighCards.length === 0) return;
      const idx = spareHighCards.findIndex((n) => n.uid === mat1?.uid);
      const next = spareHighCards[(idx + 1) % spareHighCards.length];
      app.setGodMat1Uid(next.uid);
    },
  });
  drawButton(ctx, hits, {
    id: 'god_pick_2',
    x: X + 16 + hw,
    y: y + 48,
    w: hw,
    h: 30,
    label: `材料2: ${m2Name}`,
    variant: 'ghost',
    fontSize: 10.5,
    onTap: () => {
      if (spareHighCards.length === 0) return;
      const idx = spareHighCards.findIndex((n) => n.uid === mat2?.uid);
      const next = spareHighCards[(idx + 1) % spareHighCards.length];
      app.setGodMat2Uid(next.uid);
    },
  });
  drawButton(ctx, hits, {
    id: 'god_synth_btn',
    x: X + 10,
    y: y + 86,
    w: CW - 20,
    h: 34,
    label: `合成神卡【${recipe.label}】`,
    variant: mat1 && mat2 ? 'red' : 'ghost',
    disabled: !mat1 || !mat2,
    onTap: () => {
      if (!mat1 || !mat2) return;
      const res = synthesizeGodCard(app.state, mat1.uid, mat2.uid, recipe.targetTemplateId);
      if (res.error) app.showToast(res.error);
      else {
        app.setState(res.nextState);
        app.showToast(`神卡降临！成功合成【${recipe.label}】！`);
      }
    },
  });
  y += 144;

  // 3. Card Splitting (炼魂分解)
  const splittable = state.ninjas.filter((n) => !state.lineup.includes(n.uid));
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fca5a5';
  ctx.fillText(`卡牌炼魂分解（当前忍魂：${state.ninjaSouls} · 仅可分解未上阵忍者）`, X + 2, y + 12);
  y += 24;

  if (splittable.length === 0) {
    fillRoundRect(ctx, X, y, CW, 42, 9, '#171124', 'rgba(255,255,255,0.08)', 1);
    ctx.font = `600 11px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('暂无可分解的未上阵忍者（可通过招募获取多余卡牌）', X + 12, y + 21);
    y += 50;
  } else {
    splittable.slice(0, 5).forEach((nj) => {
      const tpl = NINJA_MAP[nj.templateId];
      if (!tpl) return;
      fillRoundRect(ctx, X, y, CW, 48, 9, '#1d162c', 'rgba(248,113,113,0.35)', 1);
      ctx.font = `800 11.5px ${FONT_FAMILY}`;
      ctx.fillStyle = '#fef3c7';
      ctx.fillText(`${tpl.name} (${tpl.rarity}★ Lv.${nj.level})`, X + 10, y + 16);
      ctx.font = `600 10px ${FONT_FAMILY}`;
      ctx.fillStyle = '#94a3b8';
      ctx.fillText('炼魂可返还：忍魂 + 兵粮丸 + 突破石', X + 10, y + 33);
      drawButton(ctx, hits, {
        id: `split_nj_${nj.uid}`,
        x: X + CW - 78,
        y: y + 9,
        w: 68,
        h: 30,
        label: '炼魂分解',
        variant: 'red',
        fontSize: 10.5,
        onTap: () => {
          const res = splitNinjaCard(app.state, nj.uid);
          if (res.error) app.showToast(res.error);
          else {
            app.setState(res.nextState);
            app.showToast(`炼魂成功！忍魂+${res.soulsGained}、兵粮丸+${res.pillsGained}、突破石+${res.stonesGained}`);
          }
        },
      });
      y += 54;
    });
  }

  y += 6;

  // 4. Cultivation Supply Exchange
  ctx.font = `800 12px ${FONT_FAMILY}`;
  ctx.fillStyle = '#fde68a';
  ctx.fillText('养成材料补给站（忍魂 / 银币 / 元宝兑换）', X + 2, y + 12);
  y += 24;

  CULTIVATION_SUPPLIES.forEach((sup) => {
    const unitLabel = sup.currency === 'ninjaSouls' ? '忍魂' : sup.currency === 'silver' ? '银币' : '元宝';
    fillRoundRect(ctx, X, y, CW, 48, 9, '#1d162c', 'rgba(255,255,255,0.1)', 1);
    ctx.font = `800 11.5px ${FONT_FAMILY}`;
    ctx.fillStyle = '#fef3c7';
    ctx.fillText(sup.name, X + 10, y + 16);
    ctx.font = `600 10px ${FONT_FAMILY}`;
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(sup.desc, X + 10, y + 33);
    drawButton(ctx, hits, {
      id: `sup_buy_${sup.id}`,
      x: X + CW - 84,
      y: y + 9,
      w: 74,
      h: 30,
      label: `${sup.cost}${unitLabel}`,
      variant: 'gold',
      fontSize: 10,
      onTap: () => {
        const res = buyCultivationSupply(app.state, sup.id);
        if (res.error) app.showToast(res.error);
        else {
          app.setState(res.nextState);
          app.showToast(`兑换成功：${res.note}`);
        }
      },
    });
    y += 54;
  });

  return y + 10;
}
