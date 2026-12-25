/** Broad formation roles, shared by roster, formation and character details. */
export const HERO_ROLES = Object.freeze({ThieuLam:'Tank',VoDang:'SubTank',CaiBang:'Bruiser',NgaMi:'Healer',DuongMon:'RangedDPS'});
export const ROLE_GROUPS = Object.freeze({
  Tank:'frontline',SubTank:'frontline',Bruiser:'frontline',ReflectTank:'frontline',
  Healer:'support',Support:'support',Buffer:'support',Debuffer:'support',Battery:'support',CrowdControl:'support',Disruptor:'support',
  RangedDPS:'damage',BurstMage:'damage',Mage:'damage',Assassin:'damage',DualDPS:'damage',Poisoner:'damage',EvasionDPS:'damage',Finisher:'damage',Wildcard:'damage'
});
export const ROLE_TAGS = Object.freeze({
  frontline:{label:'Tiền tuyến',hint:'Ưu tiên hàng trước để đỡ đòn và giữ chân địch.'},
  support:{label:'Hỗ trợ',hint:'Ưu tiên vị trí được bảo vệ để hồi phục, cường hóa hoặc khống chế.'},
  damage:{label:'Sát thương',hint:'Bố trí theo tầm đánh để tập trung gây sát thương.'}
});
export const COMBAT_ROLE_GROUPS = Object.freeze({
  Tank: 'vanguard', SubTank: 'vanguard', ReflectTank: 'vanguard',
  Bruiser: 'bruiser', EvasionDPS: 'bruiser',
  RangedDPS: 'physical_dps', Assassin: 'physical_dps', DualDPS: 'physical_dps', Finisher: 'physical_dps',
  BurstMage: 'magical_dps', Mage: 'magical_dps', Poisoner: 'magical_dps', Wildcard: 'magical_dps',
  Healer: 'healer',
  CrowdControl: 'control', Debuffer: 'control', Disruptor: 'control',
  Support: 'support', Buffer: 'support', Battery: 'support'
});
export const COMBAT_ROLE_TAGS = Object.freeze({
  vanguard: { label: 'Tiên Phong', hint: 'Chống chịu hàng trước, dựng khiên và đỡ sát thương cho toàn đội.' },
  bruiser: { label: 'Đấu Sĩ', hint: 'Cận chiến linh hoạt, vừa công vừa thủ ở tiền–trung tuyến.' },
  physical_dps: { label: 'Chủ Lực Ngoại', hint: 'Gây sát thương ngoại công chủ lực, ám sát hoặc kết liễu mục tiêu.' },
  magical_dps: { label: 'Chủ Lực Nội', hint: 'Bộc phát nội công, đánh diện rộng hoặc gây độc kéo dài.' },
  healer: { label: 'Hồi Phục', hint: 'Chữa trị sinh lực và giải trừ hiệu ứng bất lợi cho đồng đội.' },
  control: { label: 'Khống Chế', hint: 'Gây choáng, phá giáp hoặc làm gián đoạn nhịp chiêu của địch.' },
  support: { label: 'Hỗ Trợ', hint: 'Tiếp Nộ, tăng tốc đánh và cường hóa chỉ số cho cả đội.' }
});
export function formationRole(unit) {
  if(unit.missionAsset)return null;
  return ROLE_GROUPS[unit.role ?? (unit.id==='hero' ? HERO_ROLES[unit.sect] ?? 'Bruiser' : '')] ?? null;
}
export function combatRole(unit) {
  if(unit.missionAsset)return null;
  const raw = unit.role ?? (unit.id==='hero' ? HERO_ROLES[unit.sect] ?? 'Bruiser' : '');
  return COMBAT_ROLE_GROUPS[raw] ?? 'bruiser';
}
export function combatRoleLabel(unit) {
  const key = combatRole(unit);
  return key ? (COMBAT_ROLE_TAGS[key]?.label ?? 'Đấu Sĩ') : '';
}
