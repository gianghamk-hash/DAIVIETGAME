import { ENEMY_SPAWN_CELLS, HOME_COLUMNS, ENEMY_COLUMNS } from './BoardGeometry.js';
import {MaxAffinityDirector} from './MaxAffinityDirector.js';
import {
  ELEMENTS,
  elementMultiplier,
  SECT_ELEMENT,
  sectBonuses,
  LIMITS
} from '../data/StrategyData.js';
import { CONFIG } from '../config.js';
import { scaleEnemyStats } from './EnemyDifficulty.js';
import { AIBehavior } from './AIBehavior.js';
import { StatusEngine } from './StatusEngine.js';
import { TargetSelector, normalizeCombatRole } from './TargetSelector.js';
import { calculateDamage, modifier, seededRandom } from './CombatMath.js';
import { SECTS } from '../data/SectsData.js';
import { getActiveSynergies } from '../data/SynergiesData.js';
import { BOND_COMBOS, getActiveBondCombos, getComboMembers, resolveBondComboVfxStyle } from '../data/BondCombosData.js';
import { BossDirector } from './BossDirector.js';
import { MissionDirector } from './MissionDirector.js';
import { MISSIONS } from '../data/MissionsData.js';

const FRIENDLY = [
  'self',
  'all_allies',
  'lowest_hp_ally',
  'stunned_ally',
  'hero_ally'
];
export class CombatEngine {
  constructor({
    units,
    grid,
    seed = 12345,
    maxDuration = 120,
    overtime = true,
    yielding = true,
    missionId = null,
    enemyLimit = 6,
    enemyStatMultiplier = 1,
    nextBossWave = null,
    allowedBondComboIds = null,
    onEvent = () => {}
  }) {
    if (
      !Array.isArray(units) ||
      !units.length ||
      new Set(units.map((u) => u.id)).size !== units.length ||
      !Number.isInteger(seed) ||
      seed < 0 ||
      seed > 0xffffffff ||
      !Number.isFinite(maxDuration) ||
      maxDuration <= 0 ||
      !Number.isFinite(enemyStatMultiplier) || enemyStatMultiplier < 0.25 || enemyStatMultiplier > 10 ||
      (missionId !== null && !Object.hasOwn(MISSIONS, missionId))
    ) {
      throw new Error('Cấu hình trận đấu không hợp lệ.');
    }
    for (const unit of units.filter((u) => u.alive)) {
      if (
        !unit.skills.autoAttack ||
        !unit.skills.ultimate ||
        grid.units.get(unit.id) !== unit ||
        !unit.gridPosition
      )
        throw new Error('Nhân vật chưa sẵn sàng chiến đấu.');
    }
    if(![6,8].includes(enemyLimit))throw Error('Giới hạn quân không hợp lệ.');
    this.enemyLimit=enemyLimit;this.nextBossWave=nextBossWave;this.bossPhase=nextBossWave?1:0;this.phaseStartedAt=0;this.startingCells=new Map(units.filter(u=>u.team==='home').map(u=>[u.id,{...u.gridPosition}]));
    this.allowedBondComboIds = Array.isArray(allowedBondComboIds) ? [...allowedBondComboIds] : null;
    for (const team of ['home', 'enemy'])
      if (units.filter((u) => u.team === team).length > (team==='enemy'?enemyLimit:6))
        throw new Error('Mỗi phe tối đa sáu nhân vật.');
    this.autoUltimate = true;
    this.smartHoldStun = true;
    this.manualOrders = new Set();
    this.manualSkillOrders = new Map();
    this.healWindows = new Map();
    this.healTotals = new Map();
    this.units = units;
    this.enemyStatMultiplier = enemyStatMultiplier;
    for (const unit of units) this.scaleEnemy(unit);
    this.grid = grid;
    this.mission = missionId
      ? new MissionDirector(this, MISSIONS[missionId])
      : null;
    this.seed = seed;
    this.random = seededRandom(seed);
    this.maxDuration = maxDuration;
    this.overtime = Boolean(overtime);
    this.yielding = Boolean(yielding);
    this.lastYieldAt = { home: -2, enemy: -2 };
    this.onEvent = onEvent;
    this.state = 'idle';
    this.result = null;
    this.ticks = 0;
    this.elapsed = 0;
    this.accumulator = 0;
    this.events = [];
    this.brains = new Map(units.map((u) => [u.id, new AIBehavior(u)]));
    this.records = new Map(
      units.map((u) => [
        u.id,
        {
          id: u.id,
          name: u.name,
          team: u.team,
          role: u.role,
          maxHp: u.stats.maxHp,
          damageTaken: 0,
          absorbed: 0,
          attemptedHealing: 0,
          attempts: 0,
          misses: 0,
          blockedTime: 0,
          deathAt: null,
          damage: 0,
          healing: 0,
          kills: 0,
          ultimates: 0
        }
      ])
    );
    this.passives = new Map(
      units.map((u) => [
        u.id,
        {
          attacks: 0,
          shieldUsed: false,
          lastCounterAt: -1,
          internalForce: u.sect === 'VoDang' ? u.stats.magicalAtk * 3 : 0,
          elementalStagger: 0
        }
      ])
    );
    this.teamSynergies = {};
    this.teamBondCombos = {};
    this.bondComboCooldowns = new Map();
    this.director = new BossDirector(this);
    this.focusId = null;
    this.tacticalOrder = 'balanced'; // 'balanced' | 'flank' | 'protect'
    this.statuses = new StatusEngine({
      onPeriodic: (unit, amount, effect) => {
        const source = this.units.find((u) => u.id === effect.sourceId);
        if (effect.type === 'regen') this.heal(source, unit, amount);
        else
          this.dealDamage(
            source,
            unit,
            amount *
              (effect.type === 'poison' ? 1 - (unit.poisonResistance ?? 0) : 1)*elementMultiplier(source,unit),
            { damageType: 'true', periodic: true, statusType: effect.type }
          );
      }
    });
    this.maxAffinity = new MaxAffinityDirector(this);
  }
  setTacticalOrder(order) {
    if (!['balanced', 'flank', 'protect'].includes(order)) return false;
    this.tacticalOrder = order;
    this.emit({ type: 'order', order });
    return true;
  }
  emit(event) {
    const entry = { ...event, time: this.elapsed };
    this.events.push(entry);
    if (this.events.length > 200) this.events.shift();
    this.onEvent(entry);
    this.maxAffinity?.event(entry);
  }
  start() {
    if (this.state !== 'idle') return false;
    this.state = 'running';
    for (const unit of this.units) {
      unit.inCombat = true;
      // Preserve pre-battle modifiers (Formations, Camp Meals, Arena Weekly Rules, Dungeon Blessings)
      unit.energyGainMultiplier = (unit.energyGainMultiplier ?? 1) + (unit.preparedEnergy ?? 0);
      unit.damageMultiplier = (unit.damageMultiplier ?? 1) * (unit.preparedDamage ?? 1);
      unit.healMultiplier = unit.healMultiplier ?? 1;
      unit.intrinsicDamageMultiplier = unit.damageMultiplier;
      unit.element ??= SECT_ELEMENT[unit.sect];
      if (unit.alive && unit.factionStartShieldRatio > 0 && unit.stats?.maxHp) {
        this.statuses.apply(unit, { type: 'shield', duration: 6, amount: Math.max(1, Math.round(unit.stats.maxHp * unit.factionStartShieldRatio)), sourceId: unit.id });
      }
      if (unit.alive && unit.factionStartEnergy > 0 && unit.stats) {
        unit.stats.energy = Math.min(unit.stats.maxEnergy ?? 100, (unit.stats.energy ?? 0) + unit.factionStartEnergy);
      }
      const sigP = unit.signatureWeapon?.passive;
      if (sigP && unit.alive && !unit.missionAsset) {
        const val = unit.signatureWeapon.passiveValue ?? sigP.baseValue;
        if (sigP.id === 'start_energy') {
          unit.gainEnergy(val);
        } else if (sigP.id === 'start_shield') {
          this.statuses.apply(unit, { type: 'shield', amount: unit.stats.maxHp * val, duration: 6, sourceId: unit.id });
        }
      }
    }
    for (const team of ['home', 'enemy']) {
      const members = this.units.filter(
        (u) => u.team === team && u.alive && !u.missionAsset
      );
      for (const bonus of sectBonuses(members.map((u) => u.sect))) {
        const value = bonus.tier === 6 ? 0.15 : bonus.tier === 4 ? 0.1 : 0.05;
        for (const unit of members) {
          if (bonus.sect === 'ThieuLam')
            this.statuses.apply(unit, {
              type: 'shield',
              amount: unit.stats.maxHp * value,
              duration: this.maxDuration + 1
            });
          if (bonus.sect === 'VoDang') unit.energyGainMultiplier += value;
          if (bonus.sect === 'CaiBang') unit.damageMultiplier *= 1 + value;
          if (bonus.sect === 'NgaMi') unit.healMultiplier = (unit.healMultiplier ?? 1) * (1 + value);
          if (bonus.sect === 'DuongMon')
            unit.damageMultiplier *= 1 + value * 0.7;
        }
        this.emit({
          type: 'synergy',
          team,
          name: `${bonus.sect} ${bonus.tier} người`
        });
      }
      for (const unit of members)
        if (
          unit.element &&
          members.some(
            (ally) =>
              ally !== unit && ally.element && ELEMENTS[ally.element]?.feeds === unit.element
          )
        )
          unit.energyGainMultiplier += 0.08;
      const active = getActiveSynergies([...new Set(members.map((u) => u.sect).filter(Boolean))]);
      this.teamSynergies[team] = active.map((s) => s.id);
      for (const synergy of active) {
        for (const unit of members) {
          if (synergy.id === 'thai_son_bac_dau')
            this.statuses.apply(unit, {
              type: 'shield',
              amount: unit.stats.maxHp * 0.15,
              duration: this.maxDuration + 1
            });
          if (synergy.id === 'am_duong_giao_hoa')
            unit.energyGainMultiplier += 0.25;
          if (synergy.id === 'doc_ba_vo_lam') unit.damageMultiplier *= 1.2;
        }
        this.emit({ type: 'synergy', team, name: synergy.name });
      }
      const actorKey = (u) => (u.id === 'hero' ? 'hero' : (u.id === 'kv' || u.storyActorId === 'kha_van' ? 'kha_van' : u.templateId));
      const combos = getActiveBondCombos(members.map(actorKey));
      this.teamBondCombos[team] = (team === 'home' && Array.isArray(this.allowedBondComboIds))
        ? combos.filter((c) => this.allowedBondComboIds.includes(c.id)).map((c) => c.id)
        : combos.map((c) => c.id);
    }
    // Apply the 50/100 professional bonus AFTER sect/team synergies to avoid overwrites.
    for(const unit of this.units){
      if(unit.affinityProfession==='healing')unit.healMultiplier=(unit.healMultiplier??1)*1.10;
      if(unit.affinityProfession==='damage')unit.damageMultiplier*=1.10;
      if (unit.activeEquipmentSets?.includes('thiet_ve_4')) {
        this.statuses.apply(unit, {
          type: 'shield',
          amount: unit.stats.maxHp * 0.12,
          duration: 6,
          sourceId: unit.id
        });
      }
    }
    this.emit({ type: 'start', seed: this.seed });
    this.checkResult();
    return true;
  }
  update(dt) {
    if (!Number.isFinite(dt) || dt < 0)
      throw new Error('Thời gian trận đấu không hợp lệ.');
    if (this.state !== 'running') return;
    this.accumulator += dt;
    const step = CONFIG.TIME.FIXED_STEP;
    while (this.accumulator >= step - 1e-9 && this.state === 'running') {
      this.accumulator = Math.max(0, this.accumulator - step);
      this.ticks++;
      this.elapsed = this.ticks * step;
      for (const unit of this.units) this.statuses.update(unit, step);
      this.director.update();
      this.mission?.update(step);
      this.maxAffinity.tick();
      this.grid.removeDead();
      if (this.checkResult()) break;
      // Stable initiative order; speed controls never alter iteration or random calls.
      const initiative = [...this.units].sort(
        (a, b) =>
          b.stats.attackSpeed - a.stats.attackSpeed || a.id.localeCompare(b.id)
      );
      for (const unit of initiative) {
        try {
          this.brains.get(unit.id).update(step, this);
        } catch (err) {
          console.error('[CombatEngine] Lỗi lượt hành động của', unit.id, err);
          const brain = this.brains.get(unit.id);
          if (brain) brain.action = null;
          unit.state = 'IDLE';
        }
        this.grid.removeDead();
        if (this.checkResult()) break;
      }
      if (this.state === 'running' && this.elapsed >= this.maxDuration - 1e-9)
        this.finish(
          this.mission ? 'enemy' : null,
          this.mission ? 'objective_timeout' : 'timeout'
        );
    }
  }
  checkResult() {
    const home=this.units.some(u=>u.team==='home'&&u.alive&&!u.missionAsset),enemy=this.units.some(u=>u.team==='enemy'&&u.alive);
    const outcome=this.mission?.outcome();
    if(outcome?.winner==='enemy'||!home){this.finish(outcome?.winner==='enemy'?'enemy':enemy?'enemy':null,outcome?.reason??'elimination');return true;}
    if(!enemy&&this.nextBossWave&&this.bossPhase<3){
      this.bossPhase++;this.phaseStartedAt=this.elapsed;this.healTotals.clear();this.healWindows.clear();
      this.focusId=null;
      for(const u of this.units.filter(u=>u.team==='home'&&u.alive&&this.startingCells.has(u.id)))this.grid.remove(u);
      for(const u of this.units.filter(u=>u.team==='home'&&u.alive&&this.startingCells.has(u.id))){
        this.grid.place(u,this.startingCells.get(u.id),{formation:false});
        u.state='IDLE';
        const br=this.brains.get(u.id);
        if(br){br.action=null;br.cooldown=0;br.moveCredit=0;}
      }
      for(const [i,u]of this.nextBossWave(this.bossPhase).entries()){
        const cell=ENEMY_SPAWN_CELLS[i];
        if(!this.addUnit(u,cell))throw Error('Không thể mở phase boss.');
      }
      this.director=new BossDirector(this);this.emit({type:'boss:wave',phase:this.bossPhase,total:3,name:`Phase ${this.bossPhase}/3`});return false;
    }
    if(this.mission&&!this.nextBossWave){if(outcome){this.finish(outcome.winner,outcome.reason);return true;}return false;}
    if(!enemy){if(this.mission&&!outcome)return false;this.finish('home','elimination');return true;}
    return false;
  }
  get finished() { return this.state === 'finished'; }
  get winner() { return this.result?.winner ?? null; }
  get resultReason() { return this.result?.reason ?? null; }
  finish(winner, reason) {
    if (this.state !== 'running') return;
    this.state = 'finished';
    this.units.forEach((unit) => {
      unit.inCombat = false;
      Object.assign(this.records.get(unit.id), {
        finalHp: unit.stats.hp,
        alive: unit.alive
      });
    });
    this.result = {
      winner,
      reason,
      duration: this.elapsed,
      bossPhases: this.bossPhase,
      seed: this.seed,
      statistics: structuredClone([...this.records.values()])
    };
    if (this.mission) this.result.objective = this.mission.summary();
    this.emit({ type: 'result', ...this.result });
  }
  readySkillFor(unit) {
    if (!unit?.alive || unit.silenced) return null;
    const ult = unit.skills?.ultimate;
    const mma = unit.skills?.mmaSkill;
    if (ult && unit.stats.energy >= (ult.energyCost ?? Infinity)) {
      return { tier: 'ultimate', skill: ult };
    }
    if (mma && unit.stats.energy >= (mma.energyCost ?? Infinity)) {
      return { tier: 'mma', skill: mma };
    }
    return null;
  }
  orderUltimate(id, preferredTier = 'auto') {
    const unit = this.units.find(
      (u) => u.id === id && u.team === 'home' && u.alive
    );
    if (this.state !== 'running' || !unit || unit.silenced) return false;
    const ult = unit.skills?.ultimate;
    const mma = unit.skills?.mmaSkill;
    let chosenTier = null;
    if (preferredTier === 'mma') {
      if (mma && unit.stats.energy >= (mma.energyCost ?? Infinity)) chosenTier = 'mma';
    } else if (preferredTier === 'ultimate') {
      if (ult && unit.stats.energy >= (ult.energyCost ?? Infinity)) chosenTier = 'ultimate';
    } else {
      const ready = this.readySkillFor(unit);
      if (ready) chosenTier = ready.tier;
    }
    if (!chosenTier) return false;
    this.manualOrders.add(id);
    this.manualSkillOrders.set(id, chosenTier);
    return true;
  }
  orderFocus(id) {
    const target = this.units.find(
      (u) => u.id === id && u.team === 'enemy' && u.alive
    );
    if (this.state !== 'running' || !target) return false;
    this.focusId = id;
    this.emit({ type: 'focus', targetId: id });
    return true;
  }
  pressure() {
    const t = this.overtime
      ? Math.max(0, Math.min(1, (this.elapsed - this.phaseStartedAt - 90) / 30))
      : 0;
    return { damage: 1 + t * 1.5, healing: 1 - t * 0.6 };
  }
  yieldPath(actor, skill) {
    if (
      !this.yielding ||
      this.elapsed - this.lastYieldAt[actor.team] < 1.5 ||
      !actor.gridPosition
    )
      return false;
    const friends = this.allies(actor)
      .filter(
        (u) =>
          u !== actor &&
          !u.stunned &&
          !u.isObject &&
          !u.bossCasting &&
          !u.statusEffects.some((e) => e.type === 'root' && e.remaining > 0) &&
          !this.brains.get(u.id).action &&
          this.grid.distance(actor.gridPosition, u.gridPosition) <= 1
      )
      .sort((a, b) => a.id.localeCompare(b.id));
    const enemies = this.opponents(actor);
    for (const friend of friends)
      for (const cell of this.grid.neighbors(friend.gridPosition, friend)) {
        const before = { ...friend.gridPosition };
        friend.gridPosition = cell;
        const opens =
          enemies.some(
            (target) =>
              this.grid.pathToRange(actor, target, this.range(actor, skill)) !==
              null
          ) || this.grid.findPath(actor, before) !== null;
        friend.gridPosition = before;
        if (opens && this.grid.move(friend, cell)) {
          this.lastYieldAt[actor.team] = this.elapsed;
          friend.state = 'MOVE';
          this.emit({ type: 'yield', actorId: friend.id, targetId: actor.id });
          return true;
        }
      }
    return false;
  }
  scaleEnemy(unit) {
    return scaleEnemyStats(unit, this.enemyStatMultiplier);
  }
  addUnit(unit, cell) {
    if (
      this.units.some((u) => u.id === unit.id) ||
      this.units.filter((u) => u.team === unit.team && u.alive&&!u.isObject).length >= (unit.team==='enemy'?this.enemyLimit:6)
    )
      return false;
    this.grid.place(unit, cell, { formation: false });
    this.scaleEnemy(unit);
    this.units.push(unit);
    unit.inCombat = true;
    unit.damageMultiplier = 1;
    unit.intrinsicDamageMultiplier = 1;
    unit.energyGainMultiplier = 1;
    this.brains.set(unit.id, new AIBehavior(unit));
    this.records.set(unit.id, {
      id: unit.id,
      name: unit.name,
      team: unit.team,
      role: unit.role,
      maxHp: unit.stats.maxHp,
      damage: 0,
      healing: 0,
      kills: 0,
      ultimates: 0,
      damageTaken: 0,
      absorbed: 0,
      attemptedHealing: 0,
      attempts: 0,
      misses: 0,
      blockedTime: 0,
      deathAt: null
    });
    this.passives.set(unit.id, {
      attacks: 0,
      shieldUsed: false,
      lastCounterAt: -1,
      internalForce: 0,
      elementalStagger: 0
    });
    if (unit.alive && unit.factionStartShieldRatio > 0 && unit.stats?.maxHp) {
      this.statuses.apply(unit, { type: 'shield', duration: 6, amount: Math.max(1, Math.round(unit.stats.maxHp * unit.factionStartShieldRatio)), sourceId: unit.id });
    }
    if (unit.alive && unit.factionStartEnergy > 0 && unit.stats) {
      unit.stats.energy = Math.min(unit.stats.maxEnergy ?? 100, (unit.stats.energy ?? 0) + unit.factionStartEnergy);
    }
    this.emit({ type: 'boss:summon', actorId: unit.id, name: unit.name });
    return true;
  }
  abort() {
    if (this.state === 'running') this.finish(null, 'aborted');
  }
  friendly(skill) {
    return FRIENDLY.includes(skill.targetType);
  }
  opponents(actor) {
    const charmed = actor.statusEffects.some(
      (e) => e.type === 'charm' && e.remaining > 0
    );
    return this.units.filter(
      (u) =>
        u.alive &&
        u.targetable !== false &&
        u.gridPosition &&
        u.id !== actor.id &&
        (charmed ? u.team === actor.team : u.team !== actor.team)
    );
  }
  allies(actor) {
    return this.units.filter(
      (u) => u.alive && u.gridPosition && u.team === actor.team
    );
  }
  validTarget(actor, target, skill) {
    if (!target?.alive || !target.gridPosition) return false;
    return this.friendly(skill)
      ? target.team === actor.team
      : this.opponents(actor).includes(target);
  }
  range(actor, skill) {
    if (!skill) return Math.max(1, Math.round(actor?.stats?.attackRange || 1));
    if (skill.targetType === 'self' || skill.targetType === 'all_allies') return 8;
    const baseRange = Math.max(1, Math.round(actor?.stats?.attackRange || 1));
    if (this.friendly(skill)) {
      return Math.max(3, baseRange);
    }
    const isRooted = actor?.statusEffects?.some((e) => e.type === 'root' && e.remaining > 0);
    if (!isRooted && skill.effects?.some((e) => e.type === 'blink')) {
      return Math.max(baseRange, 5);
    }
    if (Number.isFinite(skill.range) && skill.range >= 1) {
      return Math.round(skill.range);
    }
    // Strict attack-range lock for all units (melee=1, spear=2, mid=3, marksman=4)
    return baseRange;
  }
  inRange(actor, target, skill) {
    return Boolean(
      target?.gridPosition &&
      actor?.gridPosition &&
      this.grid.distance(actor.gridPosition, target.gridPosition) <=
        this.range(actor, skill)
    );
  }
  inRangeAlternative(actor, skill) {
    const taunted = actor.statusEffects.some(
      (e) =>
        e.type === 'taunt' &&
        e.remaining > 0 &&
        this.opponents(actor).some((u) => u.id === e.sourceId)
    );
    if (taunted) return null;
    const candidates = this.friendly(skill)
      ? this.allies(actor)
      : this.opponents(actor);
    return (
      candidates
        .filter((u) => this.inRange(actor, u, skill))
        .sort(
          (a, b) =>
            this.grid.distance(actor.gridPosition, a.gridPosition) -
              this.grid.distance(actor.gridPosition, b.gridPosition) ||
            a.id.localeCompare(b.id)
        )[0] ?? null
    );
  }
  chooseTarget(actor, skill, basic = false) {
    if (!skill) return null;
    const allies = this.allies(actor),
      enemies = this.opponents(actor);
    const distance = (a, b) =>
      this.grid.distance(actor.gridPosition, a.gridPosition) -
        this.grid.distance(actor.gridPosition, b.gridPosition) ||
      a.id.localeCompare(b.id);
    const hp = (a, b) => a.hpRatio - b.hpRatio || distance(a, b);
    if (skill.targetType === 'self' || skill.targetType === 'all_allies')
      return actor;
    if (skill.targetType === 'hero_ally')
      return (
        allies.find((u) => u.templateId === 'hero') ??
        allies.find((u) => u.id !== actor.id) ??
        actor ??
        null
      );
    if (skill.targetType === 'stunned_ally')
      return allies.filter((u) => u.stunned).sort(hp)[0] ?? null;
    if (skill.targetType === 'lowest_hp_ally')
      return allies.filter((u) => u.hpRatio < 1).sort(hp)[0] ?? null;
    const taunt = [...actor.statusEffects]
      .reverse()
      .find(
        (e) =>
          e.type === 'taunt' &&
          e.remaining > 0 &&
          enemies.some((u) => u.id === e.sourceId)
      );
    if (taunt) return enemies.find((u) => u.id === taunt.sourceId);
    if (actor.targetPriority === 'objective') {
      const asset = enemies.find((u) => u.missionAsset);
      if (asset) return asset;
    }
    if (actor.team === 'home' && this.focusId) {
      const focus = enemies.find((u) => u.id === this.focusId);
      if (focus) return focus;
    }
    const actorView = new Proxy(actor, {
      get: (unit, key) =>
        key === 'team' && enemies[0]?.team === actor.team
          ? actor.team === 'home'
            ? 'enemy'
            : 'home'
          : Reflect.get(unit, key)
    });
    const myRole = normalizeCombatRole(actor);
    if (actor.team === 'home' && !this.friendly(skill)) {
      if (this.tacticalOrder === 'flank' && ['Assassin', 'Marksman', 'Fighter'].includes(myRole)) {
        return TargetSelector.select(actorView, enemies, this.grid, 'backline');
      }
      if (this.tacticalOrder === 'protect' && ['Tanker', 'Fighter', 'Marksman'].includes(myRole)) {
        return TargetSelector.select(actorView, enemies, this.grid, 'protect_backline');
      }
    }
    if (skill.targetType === 'backline_enemy') {
      return TargetSelector.select(actorView, enemies, this.grid, 'backline');
    }
    if (skill.targetType === 'farthest_enemy') {
      // Blink/sniper skills still prefer vulnerable backline targets when available
      if (myRole === 'Assassin' || myRole === 'Marksman') {
        return TargetSelector.select(actorView, enemies, this.grid, 'backline');
      }
      return enemies.sort((a, b) => -distance(a, b))[0] ?? null;
    }
    if (skill.targetType === 'lowest_hp_enemy') return enemies.sort(hp)[0] ?? null;
    if (skill.targetType === 'front_enemy')
      return (
        enemies.sort(
          (a, b) =>
            (actor.team === 'home'
              ? a.gridPosition.x - b.gridPosition.x
              : b.gridPosition.x - a.gridPosition.x) || distance(a, b)
        )[0] ?? null
      );
    if (actor.targetPriority === 'weakest') return enemies.sort(hp)[0] ?? null;
    if (actor.targetPriority === 'rear')
      return TargetSelector.select(actorView, enemies, this.grid, 'backline');
    if (actor.targetPriority === 'nearest')
      return enemies.sort(distance)[0] ?? null;
    if (basic) {
      return TargetSelector.select(
        actorView,
        enemies,
        this.grid,
        myRole === 'Healer' ? 'nearest' : 'role'
      );
    }
    return TargetSelector.select(
      actorView,
      enemies,
      this.grid,
      myRole === 'Assassin' || myRole === 'Marksman' ? 'backline' : 'nearest'
    );
  }
  reachableAlternative(actor, skill) {
    const taunted = actor.statusEffects.some(
      (e) =>
        e.type === 'taunt' &&
        e.remaining > 0 &&
        this.opponents(actor).some((u) => u.id === e.sourceId)
    );
    if (taunted) return null; // A valid taunt cannot be bypassed just because the source is screened.
    const candidates = this.friendly(skill)
      ? this.allies(actor)
      : this.opponents(actor);
    return (
      candidates
        .filter(
          (u) =>
            this.grid.pathToRange(actor, u, this.range(actor, skill)) !== null
        )
        .sort(
          (a, b) =>
            this.grid.distance(actor.gridPosition, a.gridPosition) -
              this.grid.distance(actor.gridPosition, b.gridPosition) ||
            a.id.localeCompare(b.id)
        )[0] ?? null
    );
  }
  heal(source, target, amount) {
    const key = `${target.id}:${Math.floor(this.elapsed)}`,
      window = this.healWindows.get(key) ?? 0,
      total = this.healTotals.get(target.id) ?? 0;
    const supported =
      source?.element && target?.element && ELEMENTS[source.element]?.feeds === target.element ? 1.1 : 1;
    // Accurate Nội Thương (internal_injury) anti-heal debuff reduction
    const antiHeal = Math.max(0.25, 1 - modifier(target, 'internal_injury'));
    const rawHeal = amount * (source?.healMultiplier ?? 1) * supported * antiHeal;
    if (source)
      this.records.get(source.id).attemptedHealing += rawHeal;
    const limited = Math.max(
      0,
      Math.min(
        rawHeal * this.pressure().healing,
        target.stats.maxHp * LIMITS.healingPerSecond - window,
        target.stats.maxHp * LIMITS.healingPerBattle - total
      )
    );
    const restored = target.heal(limited);
    this.healWindows.set(key, window + restored);
    this.healTotals.set(target.id, total + restored);
    if (source) this.records.get(source.id).healing += restored;
    if (restored > 0)
      this.emit({
        type: 'heal',
        actorId: source?.id,
        targetId: target.id,
        amount: restored,
        position: { ...target.gridPosition }
      });
    return restored;
  }
  dealDamage(source, target, amount, options = {}) {
    if (!target.alive) return { hpDamage: 0, absorbed: 0, killed: false };
    const {
      damageType = 'physical',
      reaction = false,
      periodic = false,
      ignoreShield = false,
      crit = false
    } = options;
    if (damageType === 'true') amount *= source?.damageMultiplier ?? 1;
    // Reflections are derived from already amplified HP damage: do not amplify twice.
    if (!reaction) amount *= this.pressure().damage;
    // Tactical Order: Hộ Vệ Chủ Lực reduces incoming damage on home backline by 12%
    if (this.tacticalOrder === 'protect' && target.team === 'home' && target.gridPosition?.x <= 1) {
      amount *= 0.88;
    }
    amount *= this.director.protection(target);
    const position = { ...target.gridPosition };
    const passive = this.passives.get(target.id);
    if (target.sect === 'VoDang' && passive?.internalForce > 0) {
      const redirected = Math.min(passive.internalForce, amount * 0.4);
      amount -= redirected;
      passive.internalForce -= redirected;
    }
    const result = target.takeDamage(amount, { ignoreShield, gainEnergy: false });
    this.records.get(target.id).damageTaken += result.hpDamage;
    this.records.get(target.id).absorbed += result.absorbed;
    if (source) this.records.get(source.id).damage += result.hpDamage;
    if (source?.alive && !reaction && !periodic && result.hpDamage > 0) {
      const lifesteal = modifier(source, 'lifesteal_up');
      if (lifesteal > 0) this.heal(source, source, result.hpDamage * lifesteal);
      // Ngũ Hành Phá Thế (Elemental Guard Break): 4 countered hits stagger & shred DEF (cracks pure tank walls!)
      if (target.alive && passive && elementMultiplier(source, target) > 1.05) {
        passive.elementalStagger = (passive.elementalStagger || 0) + 1;
        if (passive.elementalStagger >= 4) {
          passive.elementalStagger = 0;
          this.statuses.apply(target, { type: 'stun', duration: 0.85, sourceId: source.id });
          this.statuses.apply(target, { type: 'physical_defense_down', ratio: 0.18, duration: 4.0, sourceId: source.id });
          this.emit({
            type: 'elemental:break',
            actorId: source.id,
            targetId: target.id,
            element: source.element,
            position
          });
        }
      }
    }
    this.emit({
      type: 'damage',
      actorId: source?.id,
      targetId: target.id,
      amount: result.hpDamage,
      absorbed: result.absorbed,
      damageType,
      crit,
      statusType: options.statusType ?? null,
      position
    });
    // AFK Arena energy mechanic: taking damage restores MP proportional to % maxHp lost (shield counts at 50%)
    if (target.alive && !target.isObject && !target.missionAsset && (result.hpDamage > 0 || result.absorbed > 0)) {
      const effectiveHit = result.hpDamage + result.absorbed * (CONFIG.COMBAT.ENERGY_ON_DAMAGE_SHIELD_FACTOR ?? 0.5);
      const hpLossRatio = effectiveHit / Math.max(1, target.stats.maxHp);
      const rawGain = hpLossRatio * (CONFIG.COMBAT.ENERGY_ON_DAMAGE_RATIO ?? 65);
      const minGain = (!periodic && !reaction) ? (CONFIG.COMBAT.ENERGY_ON_DAMAGE_MIN ?? 3) : 0;
      const maxGain = CONFIG.COMBAT.ENERGY_ON_DAMAGE_MAX ?? 22;
      const teamScale = target.team === 'enemy' ? (CONFIG.COMBAT.ENERGY_ON_DAMAGE_ENEMY_SCALE ?? 0.5) : 1;
      const gainedRaw = Math.min(maxGain, Math.max(minGain, rawGain)) * teamScale;
      if (gainedRaw > 0) {
        const beforeEn = target.stats.energy;
        target.gainEnergy(gainedRaw);
        const actualGain = target.stats.energy - beforeEn;
        if (actualGain > 0) {
          this.emit({ type: 'energy', actorId: target.id, amount: actualGain, reason: 'damage_taken' });
        }
      }
    }
    if (result.killed) {
      this.records.get(target.id).deathAt = this.elapsed;
      if (source) {
        if (source.alive && !source.isObject && !target.missionAsset) {
          const beforeEn = source.stats.energy;
          source.gainEnergy(CONFIG.COMBAT.ENERGY_ON_KILL);
          const actualGain = source.stats.energy - beforeEn;
          if (actualGain > 0) {
            this.emit({ type: 'energy', actorId: source.id, amount: actualGain, reason: 'kill' });
          }
        }
        this.records.get(source.id).kills++;
      }
      this.emit({ type: 'death', actorId:source?.id,targetId: target.id });
      this.director.onDeath(target);
    }
    if (
      target.alive &&
      target.sect === 'ThieuLam' &&
      target.hpRatio < 0.3 &&
      !passive.shieldUsed
    ) {
      passive.shieldUsed = true;
      this.statuses.apply(target, {
        type: 'shield',
        duration: 6,
        amount: target.stats.maxHp * 0.5
      });
      this.statuses.apply(target, {
        type: 'melee_reflect',
        duration: 6,
        ratio: 0.25
      });
      this.emit({
        type: 'passive',
        actorId: target.id,
        name: SECTS.ThieuLam.passive.name
      });
    }
    if (
      source?.alive &&
      !reaction &&
      !periodic &&
      damageType !== 'true' &&
      result.hpDamage > 0
    ) {
      const melee =
        source.gridPosition &&
        position &&
        this.grid.distance(source.gridPosition, position) <= 1;
      const reflected = melee ? modifier(target, 'melee_reflect') : 0;
      if (reflected > 0)
        this.dealDamage(target, source, result.hpDamage * reflected, {
          damageType: 'true',
          reaction: true
        });
      if (target.alive && target.sect === 'VoDang' && source.alive && this.elapsed - (passive.lastCounterAt ?? -1) >= 0.8) {
        passive.lastCounterAt = this.elapsed;
        this.dealDamage(
          target,
          source,
          target.stats.magicalAtk *
            0.3 * elementMultiplier(target,source) *
            (1000 /
              (1000 + source.stats.magicalDef * CONFIG.MATH.ARMOR_CONSTANT)),
          { damageType: 'magical', reaction: true }
        );
      }
    }
    if (target.alive && target.hpRatio < 0.5 && target.signatureWeapon?.passive) {
      const sigP = target.signatureWeapon.passive;
      const pState = this.passives.get(target.id);
      if (pState && !pState.sigLowHpUsed && (sigP.id === 'low_hp_shield' || sigP.id === 'low_hp_fury')) {
        pState.sigLowHpUsed = true;
        const val = target.signatureWeapon.passiveValue ?? sigP.baseValue;
        if (sigP.id === 'low_hp_shield') {
          this.statuses.apply(target, { type: 'shield', amount: target.stats.maxHp * val, duration: 5, sourceId: target.id });
        } else if (sigP.id === 'low_hp_fury') {
          this.statuses.apply(target, { type: 'haste', ratio: val, duration: 6, sourceId: target.id });
        }
      }
    }
    if (target.alive && target.hpRatio < 0.4 && target.activeEquipmentSets?.includes('thiet_ve_4')) {
      const pState = this.passives.get(target.id);
      if (pState && !pState.thietVeLowShieldUsed) {
        pState.thietVeLowShieldUsed = true;
        this.statuses.apply(target, {
          type: 'shield',
          amount: target.stats.maxHp * 0.1,
          duration: 5,
          sourceId: target.id
        });
      }
    }
    if (target.alive && target.id === 'hero' && target.team === 'home' && target.hpRatio < 0.35 && passive && !passive.zippoGritUsed) {
      passive.zippoGritUsed = true;
      this.statuses.cleanse(target, ['stun', 'freeze', 'root', 'slow', 'bleed', 'silence']);
      target.gainEnergy(14);
      this.emit({
        type: 'zippo:grit',
        actorId: target.id,
        position
      });
    }
    return result;
  }
  hit(actor, target, skill) {
    if (!actor.alive || !target.alive) return false;
    this.records.get(actor.id).attempts++;
    actor._flankCritBonus =
      this.tacticalOrder === 'flank' && actor.team === 'home' && (target.gridPosition?.x ?? 0) >= 6
        ? 0.10
        : 0;
    const result = calculateDamage(actor, target, skill, this.random);
    actor._flankCritBonus = 0;
    if (result.missed) {
      this.records.get(actor.id).misses++;
      this.emit({
        type: 'miss',
        actorId: actor.id,
        targetId: target.id,
        position: { ...target.gridPosition }
      });
      return false;
    }
    this.dealDamage(actor, target, result.amount, {
      damageType: skill.type,
      crit: result.crit
    });
    if (actor.alive && actor.passive?.id === 'ngami_passive' && skill === actor.skills?.autoAttack) {
      const lowestAlly = [...this.allies(actor)].sort((a, b) => a.hpRatio - b.hpRatio)[0];
      if (lowestAlly && lowestAlly.hpRatio < 1) {
        this.heal(actor, lowestAlly, Math.max(10, (actor.stats.magicalAtk || actor.stats.physicalAtk) * 0.22));
      }
    }
    if (actor.alive && actor.signatureWeapon?.passive) {
      const sigP = actor.signatureWeapon.passive;
      const val = actor.signatureWeapon.passiveValue ?? sigP.baseValue;
      if (result.crit && sigP.id === 'crit_lifesteal') {
        this.heal(actor, actor, actor.stats.maxHp * val);
      } else if (sigP.id === 'hit_poison' && target.alive && skill === actor.skills?.autoAttack && this.random() < val) {
        this.statuses.apply(target, { type: 'poison', stacks: 1, duration: 4, damagePerStack: Math.max(actor.stats.physicalAtk, actor.stats.magicalAtk) * 0.12, sourceId: actor.id });
      }
    }
    if (result.crit && target.alive && actor.activeEquipmentSets?.includes('tam_anh_4')) {
      this.statuses.apply(target, {
        type: 'bleed',
        duration: 3,
        damagePerStack: Math.max(actor.stats.physicalAtk, actor.stats.magicalAtk) * 0.12,
        sourceId: actor.id
      });
    }
    return true;
  }
  effect(actor, target, effect) {
    if (!target.alive) return;
    if(effect.chance!==undefined&&this.random()>=effect.chance)return;
    const apply = (data) =>
      this.statuses.apply(target, { ...data, sourceId: actor.id });
    switch (effect.type) {
      case 'heal':
        this.heal(
          actor,
          target,
          actor.stats[effect.scalingStat] * effect.multiplier
        );
        break;
      case 'regen':
      case 'heal_over_time':
        apply({
          type: 'regen',
          duration: effect.duration,
          damagePerStack: actor.stats[effect.scalingStat] * effect.multiplier
        });
        break;
      case 'shield_break': {
        const hadShield = target.shield > 0;
        const isSupremeDuel =
          actor.supremeArtId === 'supreme_pha_quan_ban_nhuoc' ||
          target.supremeArtId === 'supreme_kim_cang_ult' ||
          Boolean(target.duelBoss);
        if (hadShield || isSupremeDuel) {
          this.emit({
            type: 'supreme:clash',
            actorId: actor.id,
            targetId: target.id,
            actorSkill: actor.supremeArtName ?? 'Phá Quân Bàn Nhược Chưởng',
            targetSkill: target.supremeArtName ?? 'Kim Cang Bất Hoại Thần Công',
            actorPos: { ...actor.gridPosition },
            targetPos: { ...target.gridPosition }
          });
        }
        if (hadShield) {
          const brokenAmount = target.shield;
          target.statusEffects = target.statusEffects.filter((s) => s.type !== 'shield');
          this.emit({
            type: 'supreme:shield_break',
            actorId: actor.id,
            targetId: target.id,
            brokenAmount,
            isCaoLe: target.characterId === 'cao_le' || Boolean(target.duelBoss),
            position: { ...target.gridPosition }
          });
          const bonusDmg = Math.round(target.stats.maxHp * (effect.bonusRatio ?? 0.14));
          if (bonusDmg > 0 && target.alive) {
            this.dealDamage(actor, target, bonusDmg, {
              damageType: 'true',
              ignoreShield: true,
              crit: true
            });
          }
          if (target.alive) {
            apply({ type: 'stun', duration: 1.8 });
          }
        }
        break;
      }
      case 'shield':
        apply({
          type: 'shield',
          duration: effect.duration,
          amount: target.stats.maxHp * effect.maxHpRatio * (actor.affinityProfession==='shield'?1.10:1)
        });
        break;
      case 'burn':
        apply({
          type: 'burn',
          duration: effect.duration,
          damagePerStack: Math.max(actor.stats.physicalAtk || 0, actor.stats.magicalAtk || 0) * 0.12,
          stacks: effect.stacks ?? 1
        });
        break;
      case 'internal_injury':
        apply({
          type: 'internal_injury',
          duration: effect.duration,
          ratio: effect.ratio ?? 0.35
        });
        break;
      case 'bleed':
        apply({
          type: 'bleed',
          duration: effect.duration ?? 4,
          damagePerStack: (actor.stats.physicalAtk || actor.stats.magicalAtk) * (effect.ratio ?? 0.14),
          stacks: effect.stacks ?? 1
        });
        break;
      case 'root':
      case 'stun':
      case 'freeze':
      case 'silence':
      case 'taunt':
      case 'charm':
        apply({ type: effect.type, duration: effect.duration });
        break;
      case 'physical_defense_down':
      case 'magical_defense_down':
      case 'attack_up':
      case 'attack_down':
      case 'accuracy_down':
      case 'dodge_up':
      case 'melee_reflect':
      case 'haste':
      case 'slow':
      case 'crit_up':
      case 'lifesteal_up':
        apply({
          type: effect.type,
          duration: effect.duration,
          ratio: effect.ratio
        });
        break;
      case 'poison':
        apply({
          type: 'poison',
          duration: effect.duration,
          damagePerStack: Math.max(actor.stats.physicalAtk || 0, actor.stats.magicalAtk || 0) * 0.15,
          stacks: effect.stacks ?? 1
        });
        break;
      case 'cleanse':
        this.statuses.cleanse(target, effect.statuses);
        break;
      case 'energy':
      case 'energy_restore':
        target.gainEnergy(effect.amount * (actor.affinityProfession==='energy'?1.10:1));
        break;
      case 'knockback': {
        const columns = target.team === 'enemy' ? ENEMY_COLUMNS : HOME_COLUMNS;
        const cell = columns
          .map((x) => ({ x, y: target.gridPosition.y }))
          .find((p) => !this.grid.at(p));
        if (cell) this.grid.place(target, cell, { formation: false });
        break;
      }
      case 'execute':
        if (target.hpRatio < effect.hpThreshold)
          this.dealDamage(actor, target, target.stats.hp + target.shield, {
            damageType: 'true',
            ignoreShield: true
          });
        break;
      default:
        console.warn(`[CombatEngine] Hiệu ứng chưa được xử lý: ${effect.type}`);
        return;
    }
    this.emit({
      type: 'effect',
      actorId: actor.id,
      targetId: target.id,
      name: effect.type
    });
  }
  resolveSkill(actor, anchor, skill, ultimate) {
    if (
      !actor.alive ||
      actor.stunned ||
      (ultimate && actor.silenced) ||
      !this.validTarget(actor, anchor, skill) ||
      !this.inRange(actor, anchor, skill)
    )
      return;
    const origin = { ...actor.gridPosition };
    const announce = (targets) =>
      this.emit({
        type: 'skill:cast',
        actorId: actor.id,
        skillId: skill.id ?? skill.name,
        name: skill.name,
        ultimate,
        ownerId:
          actor.characterId ??
          (actor.templateId === 'hero' ? actor.sect : actor.templateId),
        origin,
        targets: targets.map((target) => ({
          id: target.id,
          position: { ...target.gridPosition }
        }))
      });
    if (ultimate) {
      this.records.get(actor.id).ultimates++;
      this.emit({ type: 'ultimate', actorId: actor.id, name: skill.name });
      const sigP = actor.signatureWeapon?.passive;
      if (sigP && actor.alive) {
        const val = actor.signatureWeapon.passiveValue ?? sigP.baseValue;
        if (sigP.id === 'ult_energy_haste') {
          actor.gainEnergy(val);
          this.statuses.apply(actor, { type: 'haste', ratio: 0.16, duration: 4, sourceId: actor.id });
        } else if (sigP.id === 'ult_team_heal') {
          const lowest = this.allies(actor).sort((a, b) => a.hpRatio - b.hpRatio || a.id.localeCompare(b.id))[0];
          if (lowest) this.heal(actor, lowest, lowest.stats.maxHp * val);
        } else if (sigP.id === 'ult_burn' && anchor?.alive && anchor.team !== actor.team) {
          this.statuses.apply(anchor, { type: 'burn', duration: val, damagePerStack: Math.max(actor.stats.physicalAtk, actor.stats.magicalAtk) * 0.16, sourceId: actor.id });
        } else if (sigP.id === 'ult_ally_energy') {
          const ally = this.allies(actor).filter((a) => a !== actor).sort((a, b) => (b.stats.energy ?? 0) - (a.stats.energy ?? 0) || a.id.localeCompare(b.id))[0];
          if (ally) ally.gainEnergy(val);
        }
      }
    }
    const effects = skill.effects ?? [];
    const random = effects.find((e) => e.type === 'random_choice');
    if (random) {
      let roll =
        this.random() * random.choices.reduce((sum, c) => sum + c.weight, 0);
      const choice =
        random.choices.find((c) => {
          roll -= c.weight;
          return roll < 0;
        }) ?? random.choices.at(-1);
      if (choice.type === 'full_heal') {
        const ally = this.allies(actor).sort(
          (a, b) => a.hpRatio - b.hpRatio || a.id.localeCompare(b.id)
        )[0];
        if (ally) {
          announce([ally]);
          this.heal(actor, ally, ally.stats.maxHp);
        }
      } else {
        announce([anchor]);
        this.hit(actor, anchor, {
          ...skill,
          dmgMultiplier: choice.dmgMultiplier
        });
      }
      return;
    }
    const isActorRooted = actor.statusEffects.some((e) => e.type === 'root' && e.remaining > 0);
    if (!isActorRooted && effects.some((e) => e.type === 'blink')) {
      const p = anchor.gridPosition;
      const cell = [
        { x: p.x + (anchor.team === 'enemy' ? 1 : -1), y: p.y },
        ...this.grid.neighbors(p, actor)
      ].find((p) => this.grid.isInside(p) && !this.grid.at(p));
      if (cell) this.grid.place(actor, cell, { formation: false });
    }
    let targets =
      skill.targetType === 'all_allies' ? this.allies(actor) : [anchor];
    const area = effects.find(
      (e) => e.type === 'area_damage' || e.radius !== undefined
    );
    if (area) {
      const center =
        skill.targetType === 'self' ? actor.gridPosition : anchor.gridPosition;
      const radius = area.radius ?? Math.floor(area.width / 2);
      targets = this.opponents(actor).filter(
        (u) => this.grid.distance(center, u.gridPosition) <= radius
      );
    }
    if (
      effects.some((e) => e.type === 'row_damage') ||
      (ultimate && actor.rowUltimate && skill.dmgMultiplier > 0)
    )
      targets = this.opponents(actor).filter(
        (u) => u.gridPosition.x === anchor.gridPosition.x
      );
    if (effects.some((e) => e.type === 'piercing_projectiles')) {
      const count = effects.find(
        (e) => e.type === 'piercing_projectiles'
      ).count;
      targets = this.opponents(actor)
        .sort(
          (a, b) =>
            Math.abs(a.gridPosition.y - anchor.gridPosition.y) -
              Math.abs(b.gridPosition.y - anchor.gridPosition.y) ||
            a.id.localeCompare(b.id)
        )
        .slice(0, count);
    }
    const state = this.passives.get(actor.id);
    if (!ultimate && actor.sect === 'CaiBang' && (state.attacks + 1) % 4 === 0)
      targets = this.opponents(actor).filter(
        (u) => u.gridPosition.y === anchor.gridPosition.y
      );
    for (const effect of effects.filter(e=>e.recipient==='caster')) this.effect(actor,actor,effect);
    for (const effect of effects.filter(e=>e.recipient==='all_allies')) {
      for (const ally of this.allies(actor)) this.effect(actor, ally, effect);
    }
    announce(targets);
    let connected = false;
    for (const target of targets) {
      if (!actor.alive) break;
      let landed = skill.dmgMultiplier <= 0;
      const hits = effects.find((e) => e.type === 'multi_hit')?.hits ?? 1;
      for (
        let i = 0;
        i < hits && target.alive && actor.alive && skill.dmgMultiplier > 0;
        i++
      )
        landed = this.hit(actor, target, skill) || landed;
      connected ||= landed;
      if (landed) {
        for (const effect of effects.filter(
          (e) =>
            e.recipient!=='caster' && e.recipient!=='all_allies' && ![
              'area_damage',
              'multi_hit',
              'piercing_projectiles',
              'blink',
              'row_damage'
            ].includes(e.type)
        ))
          this.effect(actor, target, effect);
        if (ultimate && target.alive && target.team !== actor.team) {
          if (actor.element === 'Hoa')
            this.statuses.apply(target, {
              type: 'burn',
              duration: 4,
              damagePerStack: actor.stats.physicalAtk * 0.1,
              sourceId: actor.id
            });
          if (actor.element === 'Tho')
            this.statuses.apply(target, {
              type: 'internal_injury',
              duration: 4,
              ratio: 0.35,
              sourceId: actor.id
            });
        }
        if (!ultimate && target.alive && target.team !== actor.team) {
          if (actor.preparedBurn && (state.attacks + 1) % 4 === 0)
            this.statuses.apply(target, {
              type: 'burn',
              duration: 3,
              damagePerStack: actor.stats.physicalAtk * 0.08,
              sourceId: actor.id
            });
          if (actor.sect === 'DuongMon') {
            const poison = this.statuses.apply(target, {
              type: 'poison',
              duration: 5,
              damagePerStack: actor.stats.physicalAtk * 0.1,
              sourceId: actor.id
            });
            if (poison.stacks >= 5) {
              this.statuses.cleanse(target, ['poison']);
              this.dealDamage(actor, target, actor.stats.physicalAtk * 1.1, {
                damageType: 'true'
              });
            }
          }
          if (
            this.teamSynergies[actor.team]?.includes('hiep_nghia_giang_ho') &&
            this.random() < 0.2
          )
            this.statuses.apply(target, {
              type: 'physical_defense_down',
              ratio: 0.3,
              duration: 3
            });
        }
      }
    }
    if (!ultimate && connected) {
      state.attacks++;
      actor.gainEnergy(skill.energyGain);
      if (actor.activeEquipmentSets?.includes('phong_hanh_4') && state.attacks % 3 === 0) {
        this.statuses.apply(actor, {
          type: 'haste',
          ratio: 0.15,
          duration: 3,
          sourceId: actor.id
        });
      }
    }
    if (ultimate && actor.alive) {
      if (actor.activeEquipmentSets?.includes('thanh_tam_4')) {
        this.heal(actor, actor, actor.stats.maxHp * 0.1);
        this.statuses.cleanse(actor, ['stun', 'silence', 'freeze', 'slow', 'poison', 'burn', 'bleed']);
      }
      if (actor.activeEquipmentSets?.includes('thien_loi_4')) {
        for (const t of targets) {
          if (t.alive && t.team !== actor.team && this.random() < 0.35) {
            this.statuses.apply(t, {
              type: 'magical_defense_down',
              ratio: 0.2,
              duration: 3,
              sourceId: actor.id
            });
          }
        }
      }
    }
    if (ultimate && actor.sect === 'NgaMi')
      for (const ally of this.allies(actor))
        this.statuses.cleanse(ally, ['stun', 'freeze', 'silence', 'root', 'charm', 'taunt']);
    if (ultimate && actor.alive) this.tryBondCombo(actor);
  }
  tryBondCombo(actor) {
    const activeIds = this.teamBondCombos?.[actor.team];
    if (!activeIds?.length) return false;
    const actorKey = (u) => (u.id === 'hero' ? 'hero' : (u.id === 'kv' || u.storyActorId === 'kha_van' ? 'kha_van' : u.templateId));
    const myKey = actorKey(actor);
    for (const combo of BOND_COMBOS) {
      if (!activeIds.includes(combo.id)) continue;
      const groupKeys = getComboMembers(combo);
      if (!groupKeys.includes(myKey)) continue;
      const key = `${actor.team}:${combo.id}`;
      if (this.elapsed < (this.bondComboCooldowns.get(key) ?? 0)) continue;
      const otherKeys = groupKeys.filter((k) => k !== myKey);
      const alliesNow = this.allies(actor);
      const partners = [];
      let allReady = true;
      for (const pk of otherKeys) {
        const found = alliesNow.find(
          (u) =>
            u.id !== actor.id &&
            actorKey(u) === pk &&
            u.alive &&
            !u.stunned &&
            !u.silenced &&
            u.stats.energy >= u.stats.maxEnergy * 0.6
        );
        if (!found) {
          allReady = false;
          break;
        }
        partners.push(found);
      }
      if (!allReady || !partners.length) continue;

      const partner = partners[0];
      const thirdPartner = partners[1] || null;
      for (const p of partners) {
        p.stats.energy = Math.max(0, p.stats.energy - (combo.partnerEnergyCost ?? 30));
      }
      this.bondComboCooldowns.set(key, this.elapsed + (combo.cooldown ?? 10));
      return this.executeCustomBondCombo(actor, partner, combo, thirdPartner);
    }
    return false;
  }

  executeCustomBondCombo(actor, partner, combo, thirdPartner = null) {
    if (!actor?.alive || !partner?.alive || !combo || this.finished) return false;
    if (thirdPartner && !thirdPartner.alive) return false;
    const enemies = this.opponents(actor);
    let enemyTargets = [];
    if (combo.targetType === 'all_enemies') {
      enemyTargets = [...enemies];
    } else if (combo.targetType === 'backline_enemy') {
      const sorted = [...enemies].sort((a, b) =>
        actor.team === 'home'
          ? b.gridPosition.x - a.gridPosition.x || a.id.localeCompare(b.id)
          : a.gridPosition.x - b.gridPosition.x || a.id.localeCompare(b.id)
      );
      const anchorUnit = sorted[0];
      if (anchorUnit) {
        enemyTargets =
          (combo.areaRadius ?? 0) > 0
            ? enemies.filter((u) => this.grid.distance(anchorUnit.gridPosition, u.gridPosition) <= combo.areaRadius)
            : [anchorUnit];
      }
    } else if (combo.targetType === 'front_enemy' || combo.targetType === 'lowest_hp_enemy') {
      const anchorUnit =
        combo.targetType === 'lowest_hp_enemy'
          ? [...enemies].sort((a, b) => a.hpRatio - b.hpRatio || a.id.localeCompare(b.id))[0]
          : [...enemies].sort(
              (a, b) =>
                this.grid.distance(actor.gridPosition, a.gridPosition) -
                  this.grid.distance(actor.gridPosition, b.gridPosition) ||
                a.id.localeCompare(b.id)
            )[0];
      if (anchorUnit) {
        enemyTargets =
          (combo.areaRadius ?? 0) > 0
            ? enemies.filter((u) => this.grid.distance(anchorUnit.gridPosition, u.gridPosition) <= combo.areaRadius)
            : [anchorUnit];
      }
    }

    const allies = this.allies(actor);
    const visualTargets = (enemyTargets.length ? enemyTargets : allies).map((u) => ({
      id: u.id,
      position: { ...u.gridPosition },
    }));
    const participants = [actor, partner, thirdPartner].filter(Boolean);
    const vfxStyle = resolveBondComboVfxStyle(combo);

    this.emit({
      type: 'bond:combo',
      team: actor.team,
      comboId: combo.id,
      name: combo.name,
      vfxStyle,
      primary: combo.primary || '#d97724',
      secondary: combo.secondary || '#fde68a',
      actorId: actor.id,
      partnerId: partner.id,
      thirdPartnerId: thirdPartner?.id || null,
      actorName: actor.name,
      partnerName: partner.name,
      thirdPartnerName: thirdPartner?.name || null,
      memberIds: participants.map((u) => u.id),
      memberNames: participants.map((u) => u.name),
      originA: { ...actor.gridPosition },
      originB: { ...partner.gridPosition },
      originC: thirdPartner?.gridPosition ? { ...thirdPartner.gridPosition } : null,
      targets: visualTargets,
    });

    const comboSkill = {
      id: 'combo_' + combo.id,
      name: combo.name,
      type: combo.dmgType ?? 'physical',
      dmgMultiplier: combo.dmgMultiplier ?? 0,
    };

    if (combo.dmgMultiplier > 0) {
      for (const target of enemyTargets) {
        if (!actor.alive || !target.alive) continue;
        const landed = this.hit(actor, target, comboSkill);
        if (landed && target.alive) {
          for (const eff of combo.enemyEffects ?? []) {
            if (!eff.targetBackline) this.effect(actor, target, eff);
          }
        }
      }
    }

    const backlineEffects = (combo.enemyEffects ?? []).filter((e) => e.targetBackline);
    if (backlineEffects.length && enemies.length) {
      const backX =
        actor.team === 'home'
          ? Math.max(...enemies.map((u) => u.gridPosition.x))
          : Math.min(...enemies.map((u) => u.gridPosition.x));
      for (const target of enemies.filter((u) => u.gridPosition.x === backX && u.alive)) {
        for (const eff of backlineEffects) this.effect(actor, target, eff);
      }
    }

    for (const eff of combo.allyEffects ?? []) {
      const recipients = eff.selfPairOnly ? participants.filter((u) => u.alive) : allies;
      for (const ally of recipients) this.effect(actor, ally, eff);
    }
    return true;
  }
}
