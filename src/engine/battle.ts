import { NINJA_MAP } from '../data/ninjas';
import { SKILLS } from '../data/skills';
import {
  BattleCombatant,
  BattleEvent,
  BattlePet,
  BattleResult,
  Element,
  GameState,
  NinjaInstance,
} from '../data/types';
import { getPsychicArrayBonuses } from './cultivation';
import { computeNinjaStats } from './stats';

// 火 > 风 > 雷 > 土 > 水 > 火
const ELEMENT_COUNTERS: Record<Element, Element> = {
  fire: 'wind',
  wind: 'lightning',
  lightning: 'earth',
  earth: 'water',
  water: 'fire',
};

export function getElementCounter(
  attacker: Element,
  defender: Element
): { mult: number; label: 'advantage' | 'disadvantage' | 'neutral' } {
  if (ELEMENT_COUNTERS[attacker] === defender) {
    return { mult: 1.2, label: 'advantage' };
  }
  if (ELEMENT_COUNTERS[defender] === attacker) {
    return { mult: 0.85, label: 'disadvantage' };
  }
  return { mult: 1.0, label: 'neutral' };
}

export function buildPlayerCombatants(state: GameState): BattleCombatant[] {
  const map: Record<string, NinjaInstance> = {};
  for (const n of state.ninjas) map[n.uid] = n;

  const list: BattleCombatant[] = [];
  for (const uid of state.lineup) {
    if (!uid || !map[uid]) continue;
    const inst = map[uid];
    const tpl = NINJA_MAP[inst.templateId];
    const stats = computeNinjaStats(inst, state);
    list.push({
      uid: inst.uid,
      templateId: tpl.id,
      name: tpl.name,
      portrait: tpl.portrait,
      rarity: tpl.rarity,
      element: tpl.element,
      level: inst.level,
      reincarnation: inst.reincarnation,
      maxHp: stats.hp,
      hp: stats.hp,
      atk: stats.atk,
      def: stats.def,
      chakra: stats.chakra,
      skillId: tpl.skillId,
      skillLevel: inst.skillLevel ?? 1,
      triggerRate: stats.triggerRate,
      shield: 0,
      atkBuffPct: 0,
    });
  }
  return list;
}

export function getActiveBattlePet(state: Pick<GameState, 'pets' | 'psychicArray'>): BattlePet | null {
  return getPsychicArrayBonuses(state).activePet;
}

export function buildEnemyCombatants(
  squad: Array<{ templateId: string; level: number; reincarnation: number }>,
  powerScale = 1
): BattleCombatant[] {
  return squad.map((entry, idx) => {
    const tpl = NINJA_MAP[entry.templateId];
    const skill = SKILLS[tpl.skillId];
    const lvlOffset = Math.max(1, entry.level) - 1;
    const reinMult = 1 + entry.reincarnation * 0.28;
    const atk = Math.round((tpl.baseAtk + tpl.atkGrowth * lvlOffset) * reinMult * powerScale);
    const def = Math.round((tpl.baseDef + tpl.defGrowth * lvlOffset) * reinMult * powerScale);
    const hp = Math.round((tpl.baseHp + tpl.hpGrowth * lvlOffset) * reinMult * powerScale);
    const chakra = Math.round((tpl.baseChakra + tpl.chakraGrowth * lvlOffset) * reinMult * powerScale);
    const triggerRate = Math.min(
      0.72,
      (skill?.baseTriggerRate ?? 0.25) + entry.reincarnation * 0.06 + Math.min(0.1, chakra / 8000)
    );

    return {
      uid: `enemy_${idx}_${tpl.id}`,
      templateId: tpl.id,
      name: tpl.name,
      portrait: tpl.portrait,
      rarity: tpl.rarity,
      element: tpl.element,
      level: entry.level,
      reincarnation: entry.reincarnation,
      maxHp: hp,
      hp,
      atk,
      def,
      chakra,
      skillId: tpl.skillId,
      triggerRate,
      shield: 0,
      atkBuffPct: 0,
    };
  });
}

export function simulateBattle(
  playerSquad: BattleCombatant[],
  enemySquad: BattleCombatant[],
  rng: () => number = Math.random,
  options?: { playerPet?: BattlePet | null }
): BattleResult {
  const playerInitialTeam = playerSquad.map((c) => ({ ...c }));
  const enemyInitialTeam = enemySquad.map((c) => ({ ...c }));

  const pTeam = playerSquad.map((c) => ({ ...c }));
  const eTeam = enemySquad.map((c) => ({ ...c }));
  const events: BattleEvent[] = [];

  if (pTeam.length === 0) {
    return {
      victory: false,
      stars: 0,
      rounds: 0,
      survivors: 0,
      totalPlayer: 0,
      playerInitialTeam,
      enemyInitialTeam,
      events,
    };
  }

  let pIdx = 0;
  let eIdx = 0;
  let step = 0;
  let rounds = 0;
  let playerTurnCount = 0;
  let petTriggeredOnce = false;
  const maxRounds = 48;
  const activePet = options?.playerPet ?? null;

  const countAlive = (arr: BattleCombatant[]) => arr.filter((x) => x.hp > 0).length;

  events.push({
    step: ++step,
    type: 'enter',
    side: 'both',
    actorName: pTeam[0].name,
    targetName: eTeam[0].name,
    playerActiveIdx: pIdx,
    enemyActiveIdx: eIdx,
    playerHp: pTeam[0].hp,
    playerMaxHp: pTeam[0].maxHp,
    enemyHp: eTeam[0].hp,
    enemyMaxHp: eTeam[0].maxHp,
    playerAlive: countAlive(pTeam),
    enemyAlive: countAlive(eTeam),
    message: `双方先锋【${pTeam[0].name}】与【${eTeam[0].name}】正面交锋！`,
  });

  // First mover based on active chakra
  let turnSide: 'player' | 'enemy' = pTeam[pIdx].chakra >= eTeam[eIdx].chakra ? 'player' : 'enemy';

  while (rounds < maxRounds && pIdx < pTeam.length && eIdx < eTeam.length) {
    rounds++;
    const isPlayerTurn = turnSide === 'player';
    if (isPlayerTurn) playerTurnCount++;
    const actor = isPlayerTurn ? pTeam[pIdx] : eTeam[eIdx];
    const target = isPlayerTurn ? eTeam[eIdx] : pTeam[pIdx];
    const targetBench = isPlayerTurn ? eTeam : pTeam;
    const targetIdx = isPlayerTurn ? eIdx : pIdx;

    const skill = SKILLS[actor.skillId];
    const useJutsu = rng() < actor.triggerRate;
    const counter = getElementCounter(actor.element, target.element);
    const isCrit = rng() < (useJutsu ? 0.24 : 0.14);
    const critMult = isCrit ? 1.5 : 1.0;
    const variance = 0.94 + rng() * 0.12;

    const effectiveAtk = actor.atk * (1 + actor.atkBuffPct / 100);
    const defMitigation = target.def * 0.42;

    if (useJutsu && skill) {
      events.push({
        step: ++step,
        type: 'jutsu_cutin',
        side: turnSide,
        actorName: actor.name,
        actorPortrait: actor.portrait,
        skillName: skill.name,
        vfx: skill.vfx,
        vfxColor: skill.color,
        playerActiveIdx: pIdx,
        enemyActiveIdx: eIdx,
        playerHp: pTeam[pIdx].hp,
        playerMaxHp: pTeam[pIdx].maxHp,
        enemyHp: eTeam[eIdx].hp,
        enemyMaxHp: eTeam[eIdx].maxHp,
        playerAlive: countAlive(pTeam),
        enemyAlive: countAlive(eTeam),
        message: `${actor.name}结印发动奥义【${skill.name}】！`,
      });

      const skillMult = 1 + ((actor.skillLevel ?? 1) - 1) * 0.08;
      const rawPower = effectiveAtk * skill.powerMultiplier * skillMult + actor.chakra * 0.48;
      const dmg = Math.max(
        Math.round(effectiveAtk * 0.35),
        Math.round((rawPower - defMitigation * 0.72) * counter.mult * critMult * variance)
      );

      target.hp = Math.max(0, target.hp - dmg);

      // AOE splash to next alive bench enemy
      if (skill.targetMode === 'aoe' && skill.splashRatio) {
        const nextBench = targetBench.find((c, idx) => idx > targetIdx && c.hp > 0);
        if (nextBench) {
          const splashDmg = Math.max(40, Math.round(dmg * skill.splashRatio));
          nextBench.hp = Math.max(0, nextBench.hp - splashDmg);
        }
      }

      events.push({
        step: ++step,
        type: 'damage',
        side: turnSide,
        actorName: actor.name,
        targetName: target.name,
        skillName: skill.name,
        vfx: skill.vfx,
        vfxColor: skill.color,
        value: dmg,
        isCrit,
        elementCounter: counter.label,
        playerActiveIdx: pIdx,
        enemyActiveIdx: eIdx,
        playerHp: pTeam[pIdx].hp,
        playerMaxHp: pTeam[pIdx].maxHp,
        enemyHp: eTeam[eIdx].hp,
        enemyMaxHp: eTeam[eIdx].maxHp,
        playerAlive: countAlive(pTeam),
        enemyAlive: countAlive(eTeam),
        message: `${actor.name}的【${skill.name}】命中${target.name}，造成 ${dmg} 点${isCrit ? '暴击' : ''}伤害！`,
      });

      if (skill.targetMode === 'heal_self' && skill.healRatio && actor.hp > 0) {
        const healAmt = Math.round(actor.maxHp * skill.healRatio);
        actor.hp = Math.min(actor.maxHp, actor.hp + healAmt);
        events.push({
          step: ++step,
          type: 'heal',
          side: turnSide,
          actorName: actor.name,
          value: healAmt,
          vfx: skill.vfx,
          vfxColor: '#22c55e',
          playerActiveIdx: pIdx,
          enemyActiveIdx: eIdx,
          playerHp: pTeam[pIdx].hp,
          playerMaxHp: pTeam[pIdx].maxHp,
          enemyHp: eTeam[eIdx].hp,
          enemyMaxHp: eTeam[eIdx].maxHp,
          playerAlive: countAlive(pTeam),
          enemyAlive: countAlive(eTeam),
          message: `${actor.name}秘术回生，恢复 ${healAmt} 点生命！`,
        });
      }

      if (skill.buffAtkRatio && actor.hp > 0) {
        actor.atkBuffPct += Math.round(skill.buffAtkRatio * 100);
        events.push({
          step: ++step,
          type: 'buff',
          side: turnSide,
          actorName: actor.name,
          value: Math.round(skill.buffAtkRatio * 100),
          vfxColor: '#facc15',
          playerActiveIdx: pIdx,
          enemyActiveIdx: eIdx,
          playerHp: pTeam[pIdx].hp,
          playerMaxHp: pTeam[pIdx].maxHp,
          enemyHp: eTeam[eIdx].hp,
          enemyMaxHp: eTeam[eIdx].maxHp,
          playerAlive: countAlive(pTeam),
          enemyAlive: countAlive(eTeam),
          message: `${actor.name}查克拉沸腾，攻击提升 ${Math.round(skill.buffAtkRatio * 100)}%！`,
        });
      }
    } else {
      // Normal physical card clash
      const dmg = Math.max(
        Math.round(effectiveAtk * 0.22),
        Math.round((effectiveAtk - defMitigation) * counter.mult * critMult * variance)
      );
      target.hp = Math.max(0, target.hp - dmg);
      events.push({
        step: ++step,
        type: 'clash',
        side: turnSide,
        actorName: actor.name,
        targetName: target.name,
        value: dmg,
        isCrit,
        elementCounter: counter.label,
        playerActiveIdx: pIdx,
        enemyActiveIdx: eIdx,
        playerHp: pTeam[pIdx].hp,
        playerMaxHp: pTeam[pIdx].maxHp,
        enemyHp: eTeam[eIdx].hp,
        enemyMaxHp: eTeam[eIdx].maxHp,
        playerAlive: countAlive(pTeam),
        enemyAlive: countAlive(eTeam),
        message: `${actor.name}体术突袭${target.name}，造成 ${dmg} 点${isCrit ? '暴击' : ''}伤害`,
      });
    }

    // Active Psychic Pet Follow-up Strike (every 3 player turns, guaranteed from 3rd player turn if not yet fired)
    if (
      isPlayerTurn &&
      activePet &&
      target.hp > 0 &&
      ((playerTurnCount % 3 === 2 && rng() < activePet.triggerRate) || (playerTurnCount >= 3 && !petTriggeredOnce))
    ) {
      petTriggeredOnce = true;
      events.push({
        step: ++step,
        type: 'jutsu_cutin',
        side: 'player',
        actorName: `通灵·${activePet.name}`,
        skillName: activePet.skillName,
        vfxColor: activePet.accentColor,
        playerActiveIdx: pIdx,
        enemyActiveIdx: eIdx,
        playerHp: pTeam[pIdx].hp,
        playerMaxHp: pTeam[pIdx].maxHp,
        enemyHp: eTeam[eIdx].hp,
        enemyMaxHp: eTeam[eIdx].maxHp,
        playerAlive: countAlive(pTeam),
        enemyAlive: countAlive(eTeam),
        message: `通灵兽【${activePet.name}】降临战场，发动【${activePet.skillName}】！`,
      });
      const petRaw = activePet.atk * activePet.powerMult + activePet.chakra * 0.55;
      const petDmg = Math.max(60, Math.round((petRaw - target.def * 0.35) * (0.95 + rng() * 0.1)));
      target.hp = Math.max(0, target.hp - petDmg);
      events.push({
        step: ++step,
        type: 'damage',
        side: 'player',
        actorName: `通灵·${activePet.name}`,
        targetName: target.name,
        skillName: activePet.skillName,
        vfxColor: activePet.accentColor,
        value: petDmg,
        isCrit: true,
        playerActiveIdx: pIdx,
        enemyActiveIdx: eIdx,
        playerHp: pTeam[pIdx].hp,
        playerMaxHp: pTeam[pIdx].maxHp,
        enemyHp: eTeam[eIdx].hp,
        enemyMaxHp: eTeam[eIdx].maxHp,
        playerAlive: countAlive(pTeam),
        enemyAlive: countAlive(eTeam),
        message: `通灵奥义【${activePet.skillName}】重创${target.name}，造成 ${petDmg} 点伤害！`,
      });
    }

    // Check KO and relay next card
    if (target.hp <= 0) {
      events.push({
        step: ++step,
        type: 'ko',
        side: isPlayerTurn ? 'enemy' : 'player',
        targetName: target.name,
        playerActiveIdx: pIdx,
        enemyActiveIdx: eIdx,
        playerHp: pTeam[pIdx].hp,
        playerMaxHp: pTeam[pIdx].maxHp,
        enemyHp: eTeam[eIdx].hp,
        enemyMaxHp: eTeam[eIdx].maxHp,
        playerAlive: countAlive(pTeam),
        enemyAlive: countAlive(eTeam),
        message: `${target.name}力竭退场！`,
      });

      if (isPlayerTurn) {
        while (eIdx < eTeam.length && eTeam[eIdx].hp <= 0) eIdx++;
        if (eIdx < eTeam.length) {
          events.push({
            step: ++step,
            type: 'enter',
            side: 'enemy',
            targetName: eTeam[eIdx].name,
            playerActiveIdx: pIdx,
            enemyActiveIdx: eIdx,
            playerHp: pTeam[pIdx].hp,
            playerMaxHp: pTeam[pIdx].maxHp,
            enemyHp: eTeam[eIdx].hp,
            enemyMaxHp: eTeam[eIdx].maxHp,
            playerAlive: countAlive(pTeam),
            enemyAlive: countAlive(eTeam),
            message: `敌方替补【${eTeam[eIdx].name}】疾驰入阵！`,
          });
          turnSide = 'enemy';
          continue;
        }
      } else {
        while (pIdx < pTeam.length && pTeam[pIdx].hp <= 0) pIdx++;
        if (pIdx < pTeam.length) {
          events.push({
            step: ++step,
            type: 'enter',
            side: 'player',
            actorName: pTeam[pIdx].name,
            playerActiveIdx: pIdx,
            enemyActiveIdx: eIdx,
            playerHp: pTeam[pIdx].hp,
            playerMaxHp: pTeam[pIdx].maxHp,
            enemyHp: eTeam[eIdx].hp,
            enemyMaxHp: eTeam[eIdx].maxHp,
            playerAlive: countAlive(pTeam),
            enemyAlive: countAlive(eTeam),
            message: `我方替补【${pTeam[pIdx].name}】接阵迎敌！`,
          });
          turnSide = 'player';
          continue;
        }
      }
    }

    turnSide = isPlayerTurn ? 'enemy' : 'player';
  }

  const pAlive = countAlive(pTeam);
  const eAlive = countAlive(eTeam);
  const victory = eAlive === 0 && pAlive > 0;
  let stars: 0 | 1 | 2 | 3 = 0;
  if (victory) {
    const koCount = pTeam.length - pAlive;
    if (koCount === 0) stars = 3;
    else if (koCount === 1) stars = 2;
    else stars = 1;
  }

  events.push({
    step: ++step,
    type: victory ? 'victory' : 'defeat',
    side: victory ? 'player' : 'enemy',
    playerActiveIdx: Math.min(pIdx, pTeam.length - 1),
    enemyActiveIdx: Math.min(eIdx, eTeam.length - 1),
    playerHp: pTeam[Math.min(pIdx, pTeam.length - 1)]?.hp ?? 0,
    playerMaxHp: pTeam[Math.min(pIdx, pTeam.length - 1)]?.maxHp ?? 1,
    enemyHp: eTeam[Math.min(eIdx, eTeam.length - 1)]?.hp ?? 0,
    enemyMaxHp: eTeam[Math.min(eIdx, eTeam.length - 1)]?.maxHp ?? 1,
    playerAlive: pAlive,
    enemyAlive: eAlive,
    message: victory ? `大获全胜！获得 ${stars} 星评价！` : '遗憾惜败，提升忍者转生与羁绊后再战！',
  });

  return {
    victory,
    stars,
    rounds,
    survivors: pAlive,
    totalPlayer: pTeam.length,
    playerInitialTeam,
    enemyInitialTeam,
    events,
  };
}
