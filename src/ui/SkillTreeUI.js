import { ATTRIBUTE_BONUSES } from '../data/ProgressionBalance.js';
import {ATTRIBUTE_PLANS7,ATTRIBUTE_REASONS7} from '../data/BuildGuides7.js';
import {gearImage} from './GearArt.js';
import { bus, EVT } from '../core/EventBus.js';
import { SECTS } from '../data/SectsData.js';
import { SKILL_TREES } from '../data/SkillTreeData.js';
import { HERO_MMA_SKILL, HERO_MMA_UNTRAINED_SKILL } from '../data/HeroSkillsData.js';
import { EQUIPMENT, EQUIPMENT_SETS } from '../data/EquipmentData.js';
import {gearRarity} from '../data/GearCatalog.js';
import { Hero } from '../entities/Hero.js';
import { renderHeroReadout } from './HeroReadout.js';
import { ATTRIBUTES, GEAR_SLOTS, MAX_LEVEL, normalizeHeroBuild, allocateSkill, allocateAttribute,
  equipItem, changeSect, resetSkills, resetAttributes, gainExperience, expToNextLevel, trialEquipment } from '../entities/HeroBuild.js';

function element(tag, text, className) {
  const node = document.createElement(tag); if (text !== undefined) node.textContent = text;
  if (className) node.className = className; return node;
}
const STAT_NAMES = { maxHp: 'HP', physicalAtk: 'Ngoại công', magicalAtk: 'Nội công', physicalDef: 'Ngoại phòng', magicalDef: 'Nội phòng', attackSpeed: 'Tốc đánh', critRate: 'Bạo kích', critDmg:'ST bạo kích', dodgeRate: 'Né tránh' };
const statsText = stats => Object.entries(stats).map(([key, value]) => `${STAT_NAMES[key] ?? key} +${key==='attackSpeed'?value+' lần/s':value < 1 ? `${Number((value * 100).toFixed(2))}%` : value}`).join(' · ');

export function mountSkillTreeUI({ getState, onChange, canEdit, allowTraining = true, sound = null, openEquipment = null }) {
  const el = id => document.getElementById(id);
  const sect = el('progress-sect'), message = el('progress-message');
  const say = (text, error = false) => { message.textContent = text; message.dataset.error = String(error); };
  for (const data of Object.values(SECTS)) { const option = element('option', data.name); option.value = data.id; sect.append(option); }
  el('btn-progress-train').hidden = el('btn-progress-gear').hidden = !allowTraining;
  let controls = [], branchChoice = 'attack', attributePlan = 'balanced';

  function locks() {
    for (const { node, disabled } of controls) node.disabled = disabled || !canEdit();
    sect.disabled = !canEdit() || getState().storyProgress?.storyRevision === 4;
  }

  function mutate(action, text, sfxName = null) {
    if (!canEdit()) { say('Hãy kết thúc trận đấu trước khi đổi hồ sơ.', true); return; }
    try {
      const state = getState(), hero = normalizeHeroBuild(state.hero, state.inventory);
      const result = action(hero, structuredClone(state.inventory));
      onChange(result.hero, result.inventory);
      if (sfxName) sound?.sfx?.(sfxName);
      refresh();
      say(text);
    } catch (error) { say(error.message, true); }
  }

  function change(action, text, sfxName = null) {
    return () => mutate((hero, inventory) => ({ hero: action(hero, inventory), inventory }), text, sfxName);
  }

  el('btn-progress-sect').addEventListener('click', change((hero, items) => changeSect(hero, sect.value, items), 'Đã áp dụng môn phái.', 'breakthrough'));
  el('btn-progress-train').addEventListener('click', change((hero, items) => {
    if (!hero.sect) throw new Error('Hãy chọn môn phái trước.');
    return gainExperience(hero, expToNextLevel(hero.level) - hero.exp, items);
  }, 'Đã tăng một cấp thử nghiệm và nhận điểm.', 'breakthrough'));
  el('btn-progress-respec').addEventListener('click', change(resetSkills, 'Đã hoàn trả toàn bộ điểm võ công.', 'reforge'));
  el('btn-progress-reset-attributes').addEventListener('click', change(resetAttributes, 'Đã hoàn trả toàn bộ điểm thuộc tính.', 'reforge'));
  el('btn-progress-gear').addEventListener('click', () => mutate((hero, inventory) => ({ hero, inventory: trialEquipment(hero, inventory) }), 'Đã nhận bộ trang bị thử.', 'click'));
  el('btn-open-forge-from-profile')?.addEventListener('click', () => { if (openEquipment) openEquipment(); });

  function refresh() {
    const { hero: input, inventory } = getState(), hero = normalizeHeroBuild(input, inventory);
    controls = []; sect.value = hero.sect ?? '';
    const storyMode = getState().storyProgress?.storyRevision === 4;
    const sectLabel = document.querySelector('label[for="progress-sect"]');
    if (sectLabel) sectLabel.hidden = storyMode;
    sect.hidden = storyMode;
    el('btn-progress-sect').hidden = storyMode;
    const sectCtrlBox = el('profile-sect-controls');
    if (sectCtrlBox) sectCtrlBox.hidden = storyMode && !allowTraining;

    // 1. Clean 3-pill summary bar + live badges on tabs
    const summaryEl = el('progress-summary');
    summaryEl.replaceChildren();
    summaryEl.className = 'profile-summary-pills';
    const xpText = hero.level === MAX_LEVEL ? 'Tối đa' : `${hero.exp}/${expToNextLevel(hero.level)} XP`;
    summaryEl.append(
      element('span', `Cấp ${hero.level}/${MAX_LEVEL} · ${xpText}`, 'prof-pill'),
      element('span', `Võ công: ${hero.freeSkillPoints} điểm`, hero.freeSkillPoints > 0 ? 'prof-pill is-hot' : 'prof-pill'),
      element('span', `Thuộc tính: ${hero.freeAttributePoints} điểm`, hero.freeAttributePoints > 0 ? 'prof-pill is-hot' : 'prof-pill')
    );

    const tabSkills = el('tab-skills');
    const tabAttrs = el('tab-attributes');
    if (tabSkills) tabSkills.textContent = hero.freeSkillPoints > 0 ? `Võ công (${hero.freeSkillPoints})` : 'Võ công';
    if (tabAttrs) tabAttrs.textContent = hero.freeAttributePoints > 0 ? `Thuộc tính (${hero.freeAttributePoints})` : 'Thuộc tính';

    // 2. Skill Tree (Võ công)
    const tree = el('skill-tree'); tree.replaceChildren();
    const mmaCard = element('article', undefined, 'hero-mma-innate-card');
    const mmaIcon = element('img', undefined, 'hero-mma-innate-icon');
    mmaIcon.src = HERO_MMA_SKILL.icon;
    mmaIcon.alt = HERO_MMA_SKILL.name;
    mmaIcon.width = 44;
    mmaIcon.height = 44;
    const mmaInfo = element('div', undefined, 'hero-mma-innate-info');
    const activeMma = hero.sect ? HERO_MMA_SKILL : HERO_MMA_UNTRAINED_SKILL;
    const mmaHead = element('div', undefined, 'hero-mma-innate-head');
    mmaHead.append(
      element('strong', activeMma.name),
      element('span', `Bản năng · ${activeMma.energyCost}% Nộ`, 'hero-mma-innate-tag')
    );
    mmaInfo.append(
      mmaHead,
      element('p', activeMma.description, 'hero-mma-innate-desc'),
      element('p', hero.sect
        ? 'Kích hoạt bằng chạm thẻ nhân vật chính khi thanh Nộ đạt 50–99% (tự đánh xen kẽ với Tuyệt kỹ 100% Nộ và ngắt chiêu Boss).'
        : 'Sẵn có ngay từ Chương 1: đủ 100% Nộ sẽ tung Liên Hoàn MMA. Sau khi gia nhập Ngũ Đại Võ Viện sẽ giảm còn 50% Nộ để kết hợp cùng Tuyệt kỹ môn phái (100% Nộ).', 'hero-mma-innate-hint')
    );
    mmaCard.append(mmaIcon, mmaInfo);
    tree.append(mmaCard);
    if (!hero.sect) {
      tree.append(element('p', storyMode ? 'Bạn chưa nhập môn. Hãy chọn môn phái tại lễ nhập môn Chương 2.' : 'Chọn môn phái để mở cây võ công.', 'hint'));
    } else {
      const nav = element('nav', undefined, 'build-tabs');
      nav.setAttribute('aria-label', 'Hướng võ công');
      for (const [id, label] of Object.entries({ attack: 'Sát lực', balanced: 'Cân bằng', guard: 'Phòng thủ' })) {
        const button = element('button', label, 'build-tab-btn');
        button.type = 'button';
        button.dataset.buildBranch = id;
        button.setAttribute('aria-pressed', String(branchChoice === id));
        button.onclick = () => { branchChoice = id; refresh(); };
        nav.append(button);
      }
      tree.append(nav);

      const grid = element('div', undefined, 'skill-node-grid');
      for (const node of (SKILL_TREES[hero.sect] ?? []).filter(n => n.branch === branchChoice)) {
        const learned = hero.allocatedSkills.includes(node.id);
        let reason = '';
        try { allocateSkill(hero, node.id, inventory); } catch (error) { reason = error.message; }
        const card = element('article', undefined, 'skill-node');
        card.dataset.learned = String(learned);
        card.dataset.branch = node.branch;

        const head = element('div', undefined, 'skill-node-head');
        const im = element('img');
        im.className = 'skill-art7';
        im.src = new URL('../../' + node.icon, import.meta.url).href;
        im.alt = node.name;
        im.loading = 'lazy';
        const meta = element('div', undefined, 'skill-node-meta');
        meta.append(
          element('span', `Tầng ${node.tier} · Cấp ${node.minLevel}`, 'skill-tier-chip'),
          element('h3', node.name),
          element('p', statsText(node.stats), 'skill-stat-line')
        );
        head.append(im, meta);
        card.append(head, element('p', node.description, 'skill-desc-line'));

        const btnLabel = learned ? '✓ Đã học' : `Học ngay · ${node.cost} điểm`;
        const button = element('button', btnLabel, learned ? 'profile-action-btn is-learned' : 'profile-action-btn is-primary');
        button.type = 'button';
        button.dataset.skillId = node.id;
        button.addEventListener('click', change((h, items) => allocateSkill(h, node.id, items), `Đã lĩnh ngộ ${node.name}!`, 'breakthrough'));
        controls.push({ node: button, disabled: Boolean(reason) });
        card.append(button);
        if (reason && !learned) {
          button.title = reason;
          card.append(element('small', reason, 'skill-lock-reason'));
        }
        grid.append(card);
      }
      tree.append(grid);
    }

    // 3. Attributes (Thuộc tính) — crisp 2-column cards with +1 and +5 buttons
    const attributes = el('attribute-grid'); attributes.replaceChildren();
    const cardsWrap = element('div', undefined, 'attr-cards-grid');
    const attributeHelp = Object.fromEntries(
      Object.entries(ATTRIBUTE_BONUSES).map(([key, stats]) => [
        key,
        statsText(stats) + (key === 'thanPhap' ? ' · +3% nhịp' : '')
      ])
    );

    for (const [key, label] of Object.entries(ATTRIBUTES)) {
      const card = element('div', undefined, 'attr-card');
      const top = element('div', undefined, 'attr-card-top');
      top.append(
        element('strong', label, 'attr-name'),
        element('span', String(hero.attributes[key] ?? 0), 'attr-val-badge')
      );
      const help = element('small', attributeHelp[key], 'attr-help-short');
      const actions = element('div', undefined, 'attr-btn-group');

      const btn1 = element('button', '+1', 'attr-step-btn');
      btn1.type = 'button';
      btn1.dataset.attribute = key;
      btn1.setAttribute('aria-label', `Cộng 1 ${label}`);
      btn1.addEventListener('click', change((h, items) => allocateAttribute(h, key, items), `Đã cộng +1 ${label}.`, 'click'));
      controls.push({ node: btn1, disabled: !hero.sect || hero.freeAttributePoints < 1 });

      const step5 = Math.min(5, Math.max(0, hero.freeAttributePoints));
      const btn5 = element('button', step5 > 1 ? `+${step5}` : '+5', 'attr-step-btn is-multi');
      btn5.type = 'button';
      btn5.setAttribute('aria-label', `Cộng ${step5 || 5} ${label}`);
      btn5.addEventListener('click', change((h, items) => {
        let cur = h;
        const count = Math.min(5, cur.freeAttributePoints);
        for (let i = 0; i < count; i++) cur = allocateAttribute(cur, key, items);
        return cur;
      }, `Đã cộng +${step5 || 5} ${label}.`, 'breakthrough'));
      controls.push({ node: btn5, disabled: !hero.sect || hero.freeAttributePoints < 2 });

      actions.append(btn1, btn5);
      card.append(top, help, actions);
      cardsWrap.append(card);
    }
    attributes.append(cardsWrap);

    // Collapsible build guide drawer (tucked below so attribute buttons stay front & center)
    if (hero.sect) {
      const guideDrawer = element('details', undefined, 'profile-guide-drawer');
      guideDrawer.append(element('summary', 'Gợi ý hướng cộng điểm theo môn phái'));
      const guide = element('div', undefined, 'attribute-guide-body');
      const picker = element('select');
      picker.setAttribute('aria-label', 'Hướng cộng thuộc tính');
      for (const [id, label] of [['attack', 'Sát lực'], ['balanced', 'Cân bằng'], ['guard', 'Phòng thủ']]) {
        const o = element('option', label); o.value = id; picker.append(o);
      }
      picker.value = attributePlan;
      picker.onchange = () => { attributePlan = picker.value; refresh(); };
      const keys = ATTRIBUTE_PLANS7[hero.sect][picker.value];
      guide.append(
        picker,
        element('p', ATTRIBUTE_REASONS7[hero.sect]),
        element('p', 'Ưu tiên: ' + keys.map(k => ATTRIBUTES[k]).join(' → ') + ` (3 ${ATTRIBUTES[keys[0]]} · 1 ${ATTRIBUTES[keys[1]]} · 1 ${ATTRIBUTES[keys[2]]}).`)
      );
      guideDrawer.append(guide);
      attributes.append(guideDrawer);
    }

    // 4. Equipped Gear (Trang bị đang mặc) — clean 2x2 grid
    const gear = el('gear-slots'); gear.replaceChildren();
    gear.className = 'profile-gear-grid';
    for (const [slot, label] of Object.entries(GEAR_SLOTS)) {
      const row = element('label', undefined, 'profile-gear-card');
      row.append(element('span', label, 'profile-gear-slot-label'));
      const select = element('select'); select.dataset.gearSlot = slot;
      const empty = element('option', '— Trống —'); empty.value = ''; select.append(empty);
      for (const item of EQUIPMENT.filter(item => item.slot === slot && (!item.sect || item.sect === hero.sect) && inventory.some(owned => owned.itemId === item.id && owned.quantity > 0))) {
        const option = element('option', `[${gearRarity(item).name}] ${item.name} · ${statsText(item.stats)}`);
        option.value = item.id;
        select.append(option);
      }
      select.value = hero.equippedGear[slot] ?? '';
      select.addEventListener('change', change((h, items) => equipItem(h, slot, select.value || null, items), 'Đã cập nhật trang bị.', 'click'));
      controls.push({ node: select, disabled: !hero.sect });
      const worn = EQUIPMENT.find(item => item.id === hero.equippedGear[slot]);
      if (worn) row.append(gearImage(worn));
      row.append(select);
      gear.append(row);
    }

    if (hero.sect) {
      const instance = new Hero(hero.sect, { profile: hero, inventory });
      el('progress-stats').textContent = '';
      el('progress-ultimate').textContent = `Tuyệt kỹ hiện tại: ${instance.skills.ultimate.name}`;
      el('progress-set').textContent = instance.activeEquipmentSets.length
        ? `Đủ bộ: ${instance.activeEquipmentSets.map(id => EQUIPMENT_SETS.find(set => set.id === id).name).join(', ')}`
        : 'Chưa đủ mốc bộ (cần từ 2 món cùng bộ).';
      renderHeroReadout({ hero: instance, build: hero, setsRoot: el('hero-set-details'), skillsRoot: el('hero-skill-details') });
    } else {
      el('progress-stats').textContent = 'Chưa chọn môn phái.';
      el('progress-ultimate').textContent = '';
      el('progress-set').textContent = '';
      for (const id of ['hero-set-details', 'hero-skill-details'])
        el(id).replaceChildren(element('p', 'Nhập môn để xem thông tin chiến đấu chi tiết.', 'hint'));
    }

    for (const [id, disabled] of [
      ['btn-progress-sect', false],
      ['btn-progress-train', !allowTraining || !hero.sect || hero.level >= MAX_LEVEL],
      ['btn-progress-respec', !hero.allocatedSkills.length],
      ['btn-progress-reset-attributes', Object.values(hero.attributes).every(n => n === 0)],
      ['btn-progress-gear', !allowTraining || !hero.sect]
    ]) controls.push({ node: el(id), disabled });
    locks();
  }
  bus.on(EVT.BATTLE_STATE_CHANGED, locks);
  refresh();
  return { refresh };
}
