import { ENEMY_COLUMNS, ROW_ORDER } from './BoardGeometry.js';
import { Companion } from '../entities/Companion.js';
import { applyStoryIdentity, NPCS_BY_ID } from '../data/NPCData.js';
import { applyEnemyArchetype } from '../data/EnemyArchetypes.js';
const RULES = {
  doi_truong: {
    name: 'Lệnh gọi viện binh',
    counter: 'Dùng choáng để ngắt lệnh; tối đa sáu địch còn sống.',
    threshold: 0.65
  },
  doc_le: {
    name: 'Lồng dây U Minh',
    counter:
      'Dùng choáng để ngắt. Lồng giữ chân hai người tuyến trước, vẫn có thể đánh và dùng chiêu.',
    threshold: 0.7
  },
  do_mau: {
    name: 'Ấn thu tô',
    counter:
      'Ngắt bằng choáng hoặc tập trung đánh vỡ Ấn để bỏ lớp giảm sát thương.',
    threshold: 0.7
  },
  trinh_nghiem: {
    name: 'Tơ giật dây',
    counter:
      'Ngắt bằng choáng. Hai người ít máu bị đánh dấu; tơ làm rối nhịp nội lực.',
    threshold: 0.7
  },
  huyet_sat: {
    name: 'Huyết Chiến Chi Lăng',
    counter:
      'Ngắt bằng choáng khi vận chiêu. Pha 1 dựng khiên và gọi Kỵ Binh Huyết Vệ; Pha 35% HP cuồng nộ chém lan.',
    threshold: 0.65
  },
  thiet_dien_quy: {
    name: 'Thiết Giáp Hộ Thân',
    counter:
      'Dùng choáng ngắt khi vận chiêu để ngăn khiên dày 22% HP và phản đòn cận chiến.',
    threshold: 0.68
  },
  cao_le: {
    name: 'Kỵ Binh Xung Phong',
    counter:
      'Ngắt lệnh triệu hồi Kỵ Binh Hộ Vệ và hiệu ứng tăng tốc toàn quân địch.',
    threshold: 0.65
  },
  huyen_co_tu: {
    name: 'Bát Quái Huyễn Trận',
    counter:
      'Ngắt bằng choáng để tránh giảm kháng phép và nội thương lên hậu tuyến.',
    threshold: 0.65
  },
  nguyet_linh: {
    name: 'Nguyệt Ảnh Hoàn Hồn',
    counter:
      'Ngắt bằng choáng khi vận chiêu để ngăn hồi máu toàn quân địch; Pha 35% HP đóng băng 2 mục tiêu.',
    threshold: 0.68
  },
  son_quan: {
    name: 'Kim Cang Trấn Sơn',
    counter: 'Dùng choáng ngắt trong 3s để ngăn khiên Kim Cang 24% HP và phản đòn cận chiến.',
    threshold: 0.68
  },
  dao_tinh: {
    name: 'Lưỡng Nghi Kiếm Trận',
    counter: 'Ngắt bằng choáng để tránh làm chậm 30% và giảm công diện rộng.',
    threshold: 0.68
  },
  bach_son: {
    name: 'Đả Cẩu Trấn Giang Hồ',
    counter: 'Ngắt bằng choáng để tránh liên kích phá giáp và thiêu đốt tuyến trước.',
    threshold: 0.68
  },
  lien_su: {
    name: 'Liên Hoa Tế Thế',
    counter: 'Bắt buộc giữ choáng để ngắt pha hồi máu lớn và tăng tốc của Liên Sư.',
    threshold: 0.68
  },
  van_khach: {
    name: 'Cơ Quan Bát Quái Châm',
    counter: 'Ngắt bằng choáng để tránh loạt ám tiễn kịch độc và câm lặng hậu tuyến.',
    threshold: 0.68
  }
};
const BOSS_SKIN_RULE_ALIAS = Object.freeze({
  boss_examiner: 'dao_tinh',
  boss_captain: 'doi_truong',
  ha_lap: 'doi_truong',
  boss_river: 'do_mau',
  boss_marshal: 'cao_le',
  mech_automaton: 'son_quan',
});
export function resolveBossRuleId(id) {
  return BOSS_SKIN_RULE_ALIAS[id] || id;
}
const ruleFor=(id,canon)=>{const rid=resolveBossRuleId(id);return canon==='dai-viet'&&rid==='doc_le'?{...RULES[rid],name:'Chiến Lệnh Khóa Tuyến'}:RULES[rid];};
export const PHASE2_DIALOGUES = Object.freeze({
  doi_truong: 'Đội hình giữ chặt! Toàn quân dốc sức đè bẹp chúng!',
  ha_lap: 'Hôm nay không có đám đông che chở — nộp cái bật lửa ma hỏa ra đây!',
  doc_le: 'Khóa chặt trận tuyến! Không để một tên nào lọt qua khe đá này!',
  do_mau: 'Dám động vào sổ tô của ta? Nộp mạng lại đây!',
  trinh_nghiem: 'Kịch hay mới chỉ bắt đầu thôi — nếm thử Hắc Phiến của ta đi!',
  huyet_sat: 'Máu chưa đổ đủ! Huyết Sát Cuồng Nộ — chém sạch không chừa một ai!',
  thiet_dien_quy: 'Giáp sắt chưa vỡ thì trận này chưa xong! Thiết Chùy Chấn Địa!',
  cao_le: 'Khá lắm! Nhưng trước đại quân tổng công thành, các ngươi chỉ là kiến cỏ!',
  huyen_co_tu: 'Khà khà, thử xem các cháu phá nổi Thiên Địa Huyễn Diệt của lão không nào!',
  nguyet_linh: 'Ánh trăng lạnh thấu xương — hãy dừng bước trước Hàn Nguyệt Đoạt Mệnh!',
  son_quan: 'A Di Đà Phật! Tiếp chiêu Đại Nhật Như Lai Kim Cang Ấn của bần tăng!',
  dao_tinh: 'Vạn kiếm quy tông — hãy cho ta thấy tâm kiếm của các ngươi!',
  bach_son: 'Haha! Nóng người rồi đấy — đỡ nổi Hàng Long Thập Bát Đả Cẩu Trận không?!',
  lien_su: 'Bách hoa liên trận khai mở — chớ để nội lực hỗn loạn!',
  van_khach: 'Cơ quan đã khóa chặt hậu tuyến — Thiên La Địa Võng, phát tiễn!'
});
const PHASE2_NAMES = {
  doi_truong: 'Hiệu Lệnh Toàn Quân',
  ha_lap: 'Bổng Pháp Vạn Lợi',
  do_mau: 'Thu Tô Khắc Nghiệt',
  trinh_nghiem: 'Hắc phiến quét sân',
  huyet_sat: 'Huyết Sát Cuồng Nộ',
  thiet_dien_quy: 'Thiết Chùy Chấn Địa',
  cao_le: 'Tổng Công Thành Chiến',
  huyen_co_tu: 'Thiên Địa Huyễn Diệt',
  nguyet_linh: 'Hàn Nguyệt Đoạt Mệnh',
  son_quan: 'Đại Nhật Như Lai Kim Cang Ấn',
  dao_tinh: 'Thái Cực Vô Cực Vạn Kiếm Quy Tông',
  bach_son: 'Hàng Long Thập Bát Đả Cẩu Trận',
  lien_su: 'Thất Sơn Bách Hoa Liên Trận Phổ Độ',
  van_khach: 'Thiên La Địa Võng Cơ Quan Vạn Tiễn'
};
export function bossNextThreshold(b) {
  const rid = resolveBossRuleId(b?.unit?.characterId);
  const rule = RULES[rid];
  if (!rule) return null;
  if (b.phase === 0) return rule.threshold;
  if (b.phase === 1 && PHASE2_NAMES[rid]) return 0.35;
  return null;
}
export function bossGuide(id,canon) {
  const rid=resolveBossRuleId(id);
  const rule=ruleFor(rid,canon);
  const p2=PHASE2_NAMES[rid];
  return rule?{id,text:'Ở '+Math.round(rule.threshold*100)+'% HP, chuẩn bị '+rule.name+' trong 3 giây. '+rule.counter+(p2?' Pha 35% HP kích hoạt '+p2+'.':'')}:null;
}
/** Story-only encounter scripts. Ordinary arena and benchmark units have no characterId. */
export class BossDirector {
  constructor(combat) {
    this.combat = combat;
    this.serial = 0;
    this.bosses = combat.units
      .filter((u) => RULES[resolveBossRuleId(u.characterId)] && u.team === 'enemy')
      .map((unit) => ({ unit, phase: 0, tell: null, next: 0, sealId: null }));
  }
  update() {
    const c = this.combat;
    for (const b of this.bosses) {
      if (!b.unit.alive) {
        this.cancel(b, false);
        this.removeSeal(b);
        continue;
      }
      if (b.retrySeal && this.summon(b, true)) b.retrySeal = false;
      if (b.tell) {
        if (b.unit.stunned) {
          this.cancel(b, true);
          b.next = c.elapsed + 8;
          continue;
        }
        if (c.elapsed >= b.tell.until) {
          this.resolve(b);
          b.tell = null;
          b.unit.bossCasting = false;
          b.next = c.elapsed + 18;
        }
        continue;
      }
      const rid = resolveBossRuleId(b.unit.characterId);
      const rule = ruleFor(rid,b.unit.canon),
        repeat = rid === 'doc_le' && b.phase > 0;
      const second =
        Boolean(PHASE2_NAMES[rid]) &&
        b.phase === 1 &&
        b.unit.hpRatio <= 0.35;
      if (
        c.elapsed >= b.next &&
        !b.unit.stunned &&
        ((b.phase === 0 && b.unit.hpRatio <= rule.threshold) ||
          repeat ||
          second)
      ) {
        b.phase++;
        const aliveHome = c.units.filter((u) => u.team === 'home' && u.alive);
        const sortedTargets = [...aliveHome].sort((a, z) =>
          rid === 'doc_le'
            ? z.gridPosition.x - a.gridPosition.x || a.id.localeCompare(z.id)
            : a.hpRatio - z.hpRatio || a.id.localeCompare(z.id)
        );
        const targets = sortedTargets.slice(0, 2);
        if (second && aliveHome.length >= 2) {
          const backliner = [...aliveHome].sort((a, z) => a.gridPosition.x - z.gridPosition.x || a.hpRatio - z.hpRatio)[0];
          if (backliner && !targets.some((t) => t.id === backliner.id)) {
            targets[targets.length - 1] = backliner;
          }
        }
        const phaseDialogue = second ? (b.unit.duelBoss ? 'Phá Quân Bàn Nhược? Để xem ngươi xuyên nổi lớp Kim Cang Bất Hoại của bản tướng không!' : (PHASE2_DIALOGUES[rid] ?? null)) : (rid === 'doc_le' && b.phase >= 2 ? PHASE2_DIALOGUES.doc_le : null);
        b.tell = {
          until: c.elapsed + 3,
          name: b.unit.duelBoss ? (second ? 'Kim Cang Bất Hoại · Chấn Thiên Thuẫn' : 'Kim Cang Bất Hoại · Hộ Thể') : (second ? (PHASE2_NAMES[rid] ?? rule.name) : rule.name),
          counter: rule.counter,
          targets: targets.map((u) => u.id),
          dialogue: phaseDialogue
        };
        b.unit.bossCasting = true;
        c.brains.get(b.unit.id).action = null;
        c.emit({
          type: 'boss:tell',
          actorId: b.unit.id,
          name: b.tell.name,
          counter: rule.counter,
          targets: b.tell.targets,
          until: b.tell.until,
          phase: b.phase,
          dialogue: phaseDialogue
        });
      }
    }
  }
  cancel(b, interrupted) {
    if (b.tell)
      this.combat.emit({
        type: interrupted ? 'boss:interrupt' : 'boss:cancel',
        actorId: b.unit.id,
        name: b.tell.name
      });
    b.tell = null;
    b.unit.bossCasting = false;
  }
  freeCell() {
    const c = this.combat;
    for (const x of ENEMY_COLUMNS)
      for (const y of ROW_ORDER) if (!c.grid.at({ x, y })) return { x, y };
    return null;
  }
  summon(b, seal = false) {
    const c = this.combat,
      cell = this.freeCell();
    if (
      !cell ||
      c.units.filter((u) => u.team === 'enemy' && u.alive && !u.isObject).length >= c.enemyLimit
    )
      return null;
    const u = new Companion('companion_01', {
      id: 'boss_add_' + ++this.serial,
      team: 'enemy',
      level: b.unit.level
    });
    // Scale base-only defenses/speeds once. HP/attacks below inherit an already
    // scaled boss, so they must not receive another multiplier on addUnit.
    c.scaleEnemy(u);
    if (seal) {
      u.name = 'Ấn thu tô';
      u.isObject = true;
      u.sect = 'TuDo';
      u.role = 'Object';
      u.characterId = 'tax_seal';
      u.stats.maxHp = Math.max(100 * c.enemyStatMultiplier, b.unit.stats.maxHp * 0.18);
      u.portrait = 'assets/images/tax-seal.webp';
    } else {
      applyStoryIdentity(u, NPCS_BY_ID.tay_sai);
      u.name = 'Viện binh ' + this.serial;
      u.stats.maxHp = b.unit.stats.maxHp * 0.18;
      u.stats.physicalAtk = b.unit.stats.physicalAtk * 0.35;
      u.stats.magicalAtk = b.unit.stats.magicalAtk * 0.35;
    }
    u.stats.hp = u.stats.maxHp;
    u.stats.energy = 0;
    c.addUnit(u, cell);
    if (seal) b.sealId = u.id;
    return u;
  }
  resolve(b) {
    const tell=b.tell, origin={...b.unit.gridPosition};
    if(!tell)return;
    const c = this.combat,
      id = resolveBossRuleId(b.unit.characterId);
    const targets = b.tell.targets
      .map((id) => c.units.find((u) => u.id === id))
      .filter((u) => u?.alive);
    if (id === 'doi_truong') {
      if (b.phase === 1) {
        this.summon(b);
        this.summon(b);
      } else {
        this.summon(b);
        for (const ally of c.units.filter((u) => u.team === 'enemy' && u.alive)) {
          c.statuses.apply(ally, { type: 'attack_up', ratio: 0.2, duration: 5, sourceId: b.unit.id });
        }
      }
    }
    if (id === 'do_mau') {
      if (b.phase === 1) {
        if (!this.summon(b, true)) b.retrySeal = true;
      } else {
        for (const target of targets) {
          c.statuses.apply(target, { type: 'attack_down', ratio: 0.22, duration: 4.5, sourceId: b.unit.id });
          target.stats.energy = Math.max(0, target.stats.energy - 30);
        }
      }
    }
    if (id === 'doc_le')
      for (const target of targets)
        c.statuses.apply(target, {
          type: 'root',
          duration: 2.5,
          sourceId: b.unit.id
        });
    if (id === 'huyet_sat') {
      if (b.phase === 1) {
        c.statuses.apply(b.unit, { type: 'shield', amount: b.unit.stats.maxHp * 0.18, duration: 6, sourceId: b.unit.id });
        const guard = this.summon(b, false);
        if (guard) guard.name = 'Kỵ Binh Huyết Vệ';
      } else {
        c.statuses.apply(b.unit, { type: 'attack_up', ratio: 0.25, duration: 6, sourceId: b.unit.id });
        for (const target of targets) {
          c.dealDamage(b.unit, target, b.unit.stats.physicalAtk * 1.0, { damageType: 'physical' });
          c.statuses.apply(target, { type: 'bleed', duration: 4, damagePerStack: Math.max(1, b.unit.stats.physicalAtk * 0.14), sourceId: b.unit.id });
        }
      }
    }
    if (id === 'thiet_dien_quy') {
      if (b.phase === 1) {
        c.statuses.apply(b.unit, { type: 'shield', amount: b.unit.stats.maxHp * 0.22, duration: 6, sourceId: b.unit.id });
        c.statuses.apply(b.unit, { type: 'melee_reflect', ratio: 0.25, duration: 5, sourceId: b.unit.id });
      } else {
        c.statuses.apply(b.unit, { type: 'shield', amount: b.unit.stats.maxHp * 0.15, duration: 5, sourceId: b.unit.id });
        for (const target of targets) {
          c.dealDamage(b.unit, target, b.unit.stats.physicalAtk * 0.95, { damageType: 'physical' });
          c.statuses.apply(target, { type: 'stun', duration: 1.0, sourceId: b.unit.id });
        }
      }
    }
    if (id === 'cao_le') {
      if (b.unit.duelBoss) {
        for (const target of targets) {
          c.statuses.apply(target, { type: 'physical_defense_down', ratio: b.phase > 1 ? 0.42 : 0.3, duration: 4.5, sourceId: b.unit.id });
          c.dealDamage(b.unit, target, b.unit.stats.physicalAtk * (b.phase > 1 ? 1.55 : 1.2), { damageType: 'physical' });
        }
        c.statuses.apply(b.unit, { type: 'attack_up', ratio: b.phase > 1 ? 0.22 : 0.14, duration: 4.5, sourceId: b.unit.id });
      } else {
        const guard = this.summon(b, false);
        if (guard) {
          if (b.phase > 1) {
            applyEnemyArchetype(guard, 'mech_firecart');
          } else {
            guard.name = 'Kỵ Binh Hộ Vệ';
          }
        }
        for (const ally of c.units.filter((u) => u.team === 'enemy' && u.alive)) {
          c.statuses.apply(ally, { type: 'haste', ratio: b.phase > 1 ? 0.25 : 0.2, duration: 4.5, sourceId: b.unit.id });
        }
      }
    }
    if (id === 'huyen_co_tu') {
      for (const target of targets) {
        c.statuses.apply(target, { type: 'magical_defense_down', ratio: 0.22, duration: 4, sourceId: b.unit.id });
        c.statuses.apply(target, { type: 'internal_injury', ratio: 0.3, duration: 4, sourceId: b.unit.id });
        if (b.phase > 1) {
          c.dealDamage(b.unit, target, b.unit.stats.magicalAtk * 0.9, { damageType: 'magical' });
          c.statuses.apply(target, { type: 'freeze', duration: 1.2, sourceId: b.unit.id });
        }
      }
    }
    if (id === 'nguyet_linh') {
      if (b.phase === 1) {
        const injured = c.units
          .filter((u) => u.team === 'enemy' && u.alive)
          .sort((a, z) => a.hpRatio - z.hpRatio)
          .slice(0, 2);
        for (const ally of injured) {
          const healAmt = Math.round(ally.stats.maxHp * 0.16);
          c.heal(b.unit, ally, healAmt);
        }
        for (const ally of c.units.filter((u) => u.team === 'enemy' && u.alive)) {
          c.statuses.apply(ally, { type: 'haste', ratio: 0.22, duration: 4.5, sourceId: b.unit.id });
        }
      } else {
        for (const target of targets) {
          c.dealDamage(b.unit, target, b.unit.stats.magicalAtk * 0.95, { damageType: 'magical' });
          c.statuses.apply(target, { type: 'freeze', duration: 1.4, sourceId: b.unit.id });
        }
      }
    }
    if (id === 'son_quan') {
      c.statuses.apply(b.unit, { type: 'shield', amount: Math.round(b.unit.stats.maxHp * 0.24), duration: 5, sourceId: b.unit.id });
      c.statuses.apply(b.unit, { type: 'melee_reflect', ratio: 0.25, duration: 5, sourceId: b.unit.id });
      if (b.phase > 1) {
        for (const target of targets) {
          c.dealDamage(b.unit, target, b.unit.stats.physicalAtk * 1.15, { damageType: 'physical' });
          c.statuses.apply(target, { type: 'stun', duration: 0.9, sourceId: b.unit.id });
        }
      }
    }
    if (id === 'dao_tinh') {
      for (const target of targets) {
        c.dealDamage(b.unit, target, b.unit.stats.magicalAtk * (b.phase > 1 ? 1.15 : 0.8), { damageType: 'magical' });
        c.statuses.apply(target, { type: 'slow', ratio: 0.3, duration: 4.5, sourceId: b.unit.id });
        c.statuses.apply(target, { type: 'attack_down', ratio: 0.22, duration: 4.5, sourceId: b.unit.id });
      }
    }
    if (id === 'bach_son') {
      for (const target of targets) {
        c.dealDamage(b.unit, target, b.unit.stats.physicalAtk * (b.phase > 1 ? 1.25 : 0.9), { damageType: 'physical' });
        c.statuses.apply(target, { type: 'burn', duration: 5, damagePerStack: Math.max(1, b.unit.stats.physicalAtk * 0.12), sourceId: b.unit.id });
        c.statuses.apply(target, { type: 'physical_defense_down', ratio: 0.25, duration: 4.5, sourceId: b.unit.id });
      }
    }
    if (id === 'lien_su') {
      const allies = c.units.filter((u) => u.team === 'enemy' && u.alive);
      for (const ally of allies) {
        const healAmt = Math.round(ally.stats.maxHp * (b.phase > 1 ? 0.22 : 0.16));
        c.heal(b.unit, ally, healAmt);
        c.statuses.apply(ally, { type: 'haste', ratio: 0.2, duration: 4.5, sourceId: b.unit.id });
      }
    }
    if (id === 'van_khach') {
      for (const target of targets) {
        c.dealDamage(b.unit, target, b.unit.stats.physicalAtk * (b.phase > 1 ? 1.18 : 0.85), { damageType: 'physical' });
        c.statuses.apply(target, { type: 'poison', stacks: 3, duration: 5, damagePerStack: Math.max(1, Math.max(b.unit.stats.physicalAtk, b.unit.stats.magicalAtk) * 0.12), sourceId: b.unit.id });
        if (b.phase > 1) c.statuses.apply(target, { type: 'silence', duration: 2.0, sourceId: b.unit.id });
      }
    }
    if (id === 'trinh_nghiem') {
      for (const target of targets) {
        c.statuses.apply(target, {
          type: 'internal_injury',
          ratio: 0.35,
          duration: 4,
          sourceId: b.unit.id
        });
        if (b.phase > 1)
          c.dealDamage(b.unit, target, b.unit.stats.magicalAtk * 0.9, {
            damageType: 'magical'
          });
        else
          c.statuses.apply(target, {
            type: 'accuracy_down',
            ratio: 0.2,
            duration: 3,
            sourceId: b.unit.id
          });
      }
    }
    c.emit({
      type: 'skill:cast',
      actorId: b.unit.id,
      ownerId: id,
      skillId: b.unit.duelBoss ? 'supreme_kim_cang_ult' : b.unit.isSectMaster ? ('master_' + id + '_ult') : ('npc_' + id + '_ult'),
      name: tell.name,
      ultimate: true,
      bossPhase: b.phase,
      origin,
      targets: targets.map((u) => ({
        id: u.id,
        position: { ...u.gridPosition }
      }))
    });
    c.emit({
      type: 'boss:phase',
      actorId: b.unit.id,
      name: tell.name,
      phase: b.phase,
      dialogue: tell.dialogue ?? null
    });
  }
  protection(target) {
    const b = this.bosses.find((b) => b.unit === target);
    return b?.sealId &&
      this.combat.units.some((u) => u.id === b.sealId && u.alive)
      ? 0.35
      : 1;
  }
  removeSeal(b) {
    const seal = this.combat.units.find((u) => u.id === b.sealId && u.alive);
    if (seal)
      this.combat.dealDamage(null, seal, seal.stats.hp, {
        damageType: 'true',
        ignoreShield: true
      });
    b.sealId = null;
  }
  onDeath(unit) {
    const b = this.bosses.find((b) => b.unit === unit);
    if (b) {
      this.cancel(b, false);
      this.removeSeal(b);
    }
  }
}
