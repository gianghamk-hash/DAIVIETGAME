import { getCurrentWeeklyBoss } from '../data/WeeklyBossData.js';
import { renderElemTowersHub, renderLabyrinthHub } from './V900ActivitiesUI.js';
import {
  renderEscort3Stage,
  renderArenaEnhanced,
  renderGuildFormations,
  renderBountyAndNews,
  renderEndlessTower,
  renderCompanionDispatch,
  renderCampKitchen,
  renderDungeonMerchant,
  renderIdleChestCard
} from './SideActivitiesUI.js';
import { DUNGEON_DIFFICULTIES } from '../data/SideActivitiesData.js';
import { FISHING_LOOT } from '../core/Fishing.js';
import {roleTag} from './RoleTagUI.js';
import {appendDossier7} from './Dossier7.js';
import {icon} from './Visuals.js';
import {remainingEntries,EXTRA_ENTRY_PRICE} from '../core/DungeonEntries.js';
import {storyPerson,isDaiViet,DAI_VIET_CAST_BY_ID} from '../data/DaiVietCast.js';
import {renderEquipment,renderEquipmentGacha,renderRelicGacha,renderChapterBosses} from './EquipmentUI.js';
import {renderGearCatalog} from './GearCatalogUI.js';
import {sectReady,heroText,heroAppearance,heroSectLabel,heroStoryTitle} from '../data/HeroIdentity.js';
import {casebook} from '../core/Casebook.js';
import { renderStoryArchive } from './StoryArchive.js';
import { renderBonds } from './JourneyUI.js';
import { renderCasebook } from './CasebookUI.js';
import { NPCS, NPCS_BY_ID, findNPC } from '../data/NPCData.js';
import { EQUIPMENT_BY_ID } from '../data/EquipmentData.js';
import {
  DUNGEONS,
  DAILY_TASKS,
  WEEKLY_TASKS,
  ROOM_NAMES,
  LOCAL_LORE
} from '../data/WorldData.js';
import {
  QIGONG,
  PRIORITIES,
  SECT_ELEMENT,
  ELEMENTS,
  WEAKNESSES,
  STATUS_LABELS,
  sectBonuses
} from '../data/StrategyData.js';
import { COMPANIONS_BY_ID } from '../data/CompanionsData.js';
import { MAIN_QUESTS } from '../data/QuestsData.js';
import { getSectName } from '../data/SectsData.js';
import { count, calendar } from '../core/WorldProgress.js';
import { portrait, decorateRarity } from './Visuals.js';
import { signatureWeaponFor, signaturePassiveDescription } from '../data/SignatureWeaponsData.js';
import { effectiveSignatureLevel } from '../core/Loot.js';
import { getCompanionStory } from '../data/CompanionStoriesData.js';
const el = (id) => document.getElementById(id);
function n(tag, text, cls) {
  const e = document.createElement(tag);
  if (text !== undefined) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}
function button(text, action, disabled = false) {
  const b = n('button', text);
  b.type = 'button';
  b.disabled = disabled;
  b.addEventListener('click', action);
  return b;
}
function panel(title, text) {
  const p = n('article', undefined, 'panel world-card');
  p.append(n('h2', title));
  if (text) p.append(n('p', text, 'hint'));
  return p;
}
function select(options, value, callback) {
  const e = n('select');
  for (const [id, label] of Object.entries(options)) {
    const o = n('option', label);
    o.value = id;
    e.append(o);
  }
  e.value = value;
  e.addEventListener('change', () => {
    if (callback(e.value) === null) e.value = value;
  });
  return e;
}
export function mountWorldUI(app) {
  const roadsideShop=el('roadside-shop');roadsideShop.remove();
  let tab = 'shop',
    shopView = 'store',
    equipSubTab = 'forge',
    roomOption = 0,
    bauSelection = 'bau',
    bauStake = '10',
    bauResult = null,
    inspectedId = null;
  const run = (action) =>
    app.run(() => {
      const result = action();
      if (typeof result === 'string') app.toast(result);
      return result;
    });
  function action(type, arg) {
    return run(() => app.model.action(type, arg));
  }
  function fight(fn) {
    return run(() => {
      app.clearBattle();
      fn();
      app.enterBattle();
    });
  }
  function refreshCalendar() {
    const s = app.model.session,
      { day, week } = calendar(app.model.now());
    if (day > s.adventure.daily.day || week > s.adventure.weekly.week)
      app.model._mutate(() => {}, 'calendar');
  }
  function openMenu() {
    el('menu-sheet').showModal();
  }
  el('btn-more').addEventListener('click', openMenu);
  document
    .querySelectorAll('[data-close-sheet]')
    .forEach((b) =>
      b.addEventListener('click', () => el(b.dataset.closeSheet).close())
    );
  for (const id of ['menu-sheet', 'unit-sheet'])
    el(id).addEventListener('click', (e) => {
      if (e.target === el(id)) {
        const r = el(id).getBoundingClientRect();
        if (
          e.clientX < r.x ||
          e.clientX > r.right ||
          e.clientY < r.y ||
          e.clientY > r.bottom
        )
          el(id).close();
      }
    });
  el('menu-sheet')
    .querySelectorAll('[data-view]')
    .forEach((b) =>
      b.addEventListener('click', () => el('menu-sheet').close())
    );
  el('btn-battle-mode').addEventListener('click', () =>
    run(() =>
      app.model.setTactics({ autoUltimate: !app.model.battle.autoUltimate })
    )
  );
  for (const [id, key] of [
    ['effects-enable', 'effects'],
    ['haptics-enable', 'haptics']
  ])
    el(id).addEventListener('change', () =>
      run(() => app.model.setSettings({ [key]: el(id).checked }))
    );
  el('btn-portrait-mode').addEventListener('click', async () => {
    const target = app.layout?.getEffective?.() === 'landscape' ? 'landscape' : 'portrait';
    try {
      if (!document.fullscreenElement)
        await document.documentElement.requestFullscreen();
      if (!screen.orientation?.lock)
        throw Error('Trình duyệt chưa hỗ trợ khóa hướng.');
      await screen.orientation.lock(target);
      app.toast(target === 'landscape' ? 'Đã khóa màn hình ngang toàn màn hình.' : 'Đã khóa màn hình dọc toàn màn hình.');
    } catch {
      app.toast(
        target === 'landscape'
          ? 'Trình duyệt không cho khóa hướng ngang toàn màn hình. Bố cục ngang vẫn hoạt động bình thường.'
          : 'Trình duyệt không cho khóa dọc ở chế độ này. Bố cục dọc vẫn hoạt động bình thường.'
      );
    }
  });
  function renderBag() {
    const s = app.model.session,
      root = el('world-bag');
    root.replaceChildren(n('h3', 'Vật phẩm trong túi'));
    const labels = {
      silver: 'Bạc',
      rope: 'Dây thừng',
      food_fish: 'Cá tươi',
      tea: 'Trà ngon',
      herb: 'Thảo dược',
      ore: 'Quặng rèn',
      elixir: 'Dưỡng Khí Đan',
      essence: 'Tinh hoa tuần'
    };
    for (const item of s.inventory) {
      const card = n('article', undefined, 'bag-item'),
        d = DUNGEONS.find((d) => 'secret_' + d.id === item.itemId);
      card.append(
        n(
          'strong',
          labels[item.itemId] ??
            EQUIPMENT_BY_ID[item.itemId]?.name ??
            (d ? 'Bí kíp ' + d.relic : 'Vật phẩm nhiệm vụ')
        ),
        n('span', '×' + item.quantity)
      );
      if (['tea', 'food_fish', 'elixir'].includes(item.itemId))
        card.append(
          button(
            'Chuẩn bị trận tới',
            () => run(() => app.model.setTactics({ food: item.itemId })),
            app.model.running || Boolean(s.storyProgress.pendingEncounter)
          )
        );
      root.append(card);
    }
  }
  function renderTactics() {
    const s = app.model.session,
      t = s.adventure.tactics,
      root = el('tactics-root');
    root.replaceChildren(
      n('h2', 'Chuẩn bị trước trận'),
      n(
        'p',
        'Kim khắc Mộc → Thổ → Thủy → Hỏa → Kim: sát thương ×1,75 khi khắc địch; ×0,60 khi bị địch khắc. Tương sinh hỗ trợ nội lực. 2/4/6 người cùng phái tăng hiệu ứng đội. Ưu tiên mục tiêu áp dụng cho đòn đánh địch; y sư vẫn chữa người thiếu máu.',
        'hint'
      )
    );
    const row = n('div', undefined, 'codex-filters');
    const q = n('label', 'Khí công'),
      food = n('label', 'Món cho một trận');
    q.append(
      select(
        Object.fromEntries(
          Object.entries(QIGONG).map(([id, v]) => [
            id,
            `${v.name} · ${v.description}`
          ])
        ),
        t.qigong,
        (v) => run(() => app.model.setTactics({ qigong: v }))
      )
    );
    food.append(
      select(
        {
          '': 'Không dùng',
          tea: `Trà · +15% nội lực (${count(s, 'tea')})`,
          food_fish: `Cá · +8% HP (${count(s, 'food_fish')})`,
          elixir: `Dưỡng Khí Đan · +10% HP (${count(s, 'elixir')})`
        },
        t.food ?? '',
        (v) => run(() => app.model.setTactics({ food: v || null }))
      )
    );
    row.append(q, food);
    root.append(
      row,
      n(
        'p',
        'Món bị trừ ngay khi chốt trận; tải lại dùng đúng buff cũ. Thua/rút lui vẫn tiêu hao. Bí cảnh giữ đội và HP riêng từ lúc vào.',
        'hint'
      )
    );
    const list = n('div', undefined, 'priority-list');
    for (const id of ['hero', ...s.party.active]) {
      const u = id === 'hero' ? s.hero : storyPerson(s,COMPANIONS_BY_ID[id]),
        sect = t.affiliations[id] ?? u.sect,
        label = n(
          'label',
          `${u.name} · ${ELEMENTS[SECT_ELEMENT[sect] ?? 'Tho'].name}`
        );
      label.append(
        select(PRIORITIES, t.priorities[id] ?? 'nearest', (v) =>
          run(() =>
            app.model.setTactics({ priorities: { ...t.priorities, [id]: v } })
          )
        )
      );
      list.append(label);
    }
    root.append(list);
    const sects = [
      s.hero.sect,
      ...s.party.active.map(
        (id) => t.affiliations[id] ?? COMPANIONS_BY_ID[id].sect
      )
    ].filter(Boolean);
    root.append(
      n(
        'p',
        sectBonuses(sects)
          .map((v) => `${getSectName(v.sect)} ${v.count} người → mốc ${v.tier}`)
          .join(' · ') || 'Chưa đủ 2 người cùng phái.',
        'buff-summary'
      )
    );
  }
  function inspect(unit) {
    inspectedId = unit.id;
    const s = app.model.session,
      root = el('unit-sheet-content');
    root.replaceChildren();
    if(unit.missionAsset) {
      root.removeAttribute('data-tier');
      const live=n('p',Math.ceil(unit.stats.hp)+'/'+Math.ceil(unit.stats.maxHp)+' HP','hint');live.id='sheet-live-stats';
      root.append(portrait(unit,'sheet-portrait'),n('h2',unit.name),n('p',app.model.battle.mission.definition.description),n('p','Đây là mục tiêu của trận, không dùng tuyệt kỹ và không tính vào sáu người xuất chiến.','hint'),live);
      const _dlg=el('unit-sheet');if(_dlg&&!_dlg.open)_dlg.showModal();return;
    }
    const id = unit.id ?? 'hero',
      sect = s.adventure.tactics.affiliations[id] ?? unit.sect;
    root.removeAttribute('data-tier');
    const npc = unit.id==='hero'?null:isDaiViet(s)?(DAI_VIET_CAST_BY_ID[unit.storyActorId??unit.templateId??unit.id]??NPCS_BY_ID[unit.characterId]):NPCS_BY_ID[unit.characterId];
    if (!npc||npc.kind==='companion') decorateRarity(root, storyPerson(s,COMPANIONS_BY_ID[unit.templateId ?? unit.id]));
    root.append(
      portrait(
        unit.id==='hero'&&isDaiViet(s)?heroAppearance(s):unit.portrait?unit:npc ?? COMPANIONS_BY_ID[unit.templateId ?? unit.id] ?? sect,
        'sheet-portrait'
      ),
      n('h2', unit.name),
      roleTag(unit),
      n(
        'p',
        unit.id==='hero'&&isDaiViet(s)?heroStoryTitle(s):npc&&!unit.skills?npc.role:`${getSectName(sect)} · ${ELEMENTS[unit.element??SECT_ELEMENT[sect] ?? 'Tho'].name}`
      ),
      n(
        'p',
        (unit.inCombat?unit.skills?.ultimate?.description:unit.skills?.ultimate?.name?'Tuyệt kỹ · '+unit.skills.ultimate.name:null) ??
          (npc?.kind==='npc'?'Vai truyện riêng; không nằm trong vòng quay hoặc danh sách đồng hành.':'Nâng võ công và trang bị trong Túi đồ.'),
        'hint'
      ),
      n(
        'p',
        `Điểm yếu: ${unit.weakness ?? COMPANIONS_BY_ID[unit.templateId ?? id]?.weakness ?? WEAKNESSES[unit.templateId ?? id] ?? 'Bị khắc ngũ hành, khống chế và đội hình đánh vào hậu tuyến.'}`,
        'weakness'
      )
    );
    if(!unit.skills&&!unit.stats)root.querySelector(':scope > .weakness')?.remove();
    appendDossier7(root,unit,s);
    const compId = unit.templateId ?? unit.id;
    const sigOwner = unit.id === 'hero' ? s.hero?.sect : compId;
    const sigW = sigOwner ? signatureWeaponFor(sigOwner) : null;
    if (sigW && (!npc || npc.kind === 'companion')) {
      const sigLv = effectiveSignatureLevel(s, sigOwner);
      const sigCard = n('div', undefined, 'inspect-sig-card');
      const sigImg = document.createElement('img');
      sigImg.className = 'sig-icon';
      sigImg.src = sigW.icon;
      sigImg.alt = sigW.name;
      const sigBody = n('div', undefined, 'sig-info-col');
      sigBody.append(
        n('strong', `Bản Mệnh: ${sigW.name} (${sigLv > 0 ? '★'.repeat(sigLv) : 'Chưa rèn'})`),
        n('div', `${sigW.weaponType} · ${sigW.passive.name}: ${signaturePassiveDescription(sigW, Math.max(1, sigLv))}`, 'hint')
      );
      sigCard.append(sigImg, sigBody);
      root.append(sigCard);
    }
    const personalStory = compId && COMPANIONS_BY_ID[compId] ? getCompanionStory(compId) : null;
    if (personalStory) {
      const isOwned = Boolean(s.party?.unlocked?.includes(compId));
      const aff = s.companionsAffinity?.[compId] ?? 0;
      const claimed = s.loot?.claimedStories?.[compId] ?? [];
      const storyBox = n('details');
      storyBox.className = 'story-arc-box';
      storyBox.open = isOwned;
      const unlockedCh = isOwned ? personalStory.chapters.filter((c) => aff >= c.affinityRequired).length : 0;
      storyBox.append(n('summary', `Tiểu Truyện Riêng (${unlockedCh}/3 hồi đã mở · ♥ ${aff})`));
      for (const ch of personalStory.chapters) {
        const openCh = isOwned && aff >= ch.affinityRequired;
        const isClaimed = claimed.includes(ch.index);
        const chCard = n('article', undefined, `story-ch-card${openCh ? ' unlocked' : ' locked'}`);
        const chHead = n('div', undefined, 'story-ch-head');
        chHead.append(
          n('strong', `${ch.title}`),
          n('span', openCh ? (isClaimed ? '✓ Đã nhận thưởng' : `+${ch.reward.silver} bạc${ch.reward.ore ? ` · +${ch.reward.ore} khoáng` : ''}`) : `[Khóa] ${ch.reward.label}`, 'story-ch-badge')
        );
        chCard.append(chHead);
        if (openCh) {
          chCard.append(n('p', ch.text, 'story-ch-text'));
          if (!isClaimed) {
            const cBtn = button(`Nhận thưởng đọc truyện (+${ch.reward.silver} bạc${ch.reward.ore ? `, +${ch.reward.ore} khoáng` : ''})`, () => app.run(() => {
              const res = app.model.claimCompanionStory(compId, ch.index);
              app.sound?.wheelWin?.();
              app.toast(`Đã nhận +${res.reward.silver} bạc${res.reward.ore ? ` và +${res.reward.ore} khoáng thạch` : ''} từ ${ch.title}!`);
              inspect(unit);
            }));
            cBtn.className = 'story-claim-btn';
            chCard.append(cBtn);
          }
        } else {
          chCard.append(n('p', isOwned ? `Đạt ${ch.affinityRequired} điểm Duyên phận để mở khóa hồi truyện này.` : 'Chiêu mộ đồng hành này để mở khóa Hồi I.', 'hint'));
        }
        storyBox.append(chCard);
      }
      root.append(storyBox);
    }
    if (npc && npc.kind!=='companion') root.append(n('p', heroText([npc.role,npc.bio].filter(Boolean).join(' · '),s), 'hint'));
    if (
      !app.model.running &&
      s.party.active.includes(id) &&
      COMPANIONS_BY_ID[id].sect === 'TuDo'
    ) {
      const picker = select(
        Object.fromEntries(
          Object.keys(SECT_ELEMENT)
            .filter((k) => k !== 'TuDo')
            .map((k) => [k, getSectName(k)])
        ),
        sect === 'TuDo' ? 'VoDang' : sect,
        () => {}
      );
      root.append(
        n(
          'p',
          'Nhập phái cho tướng Tự do: 80 bạc, giữ tuyệt kỹ riêng.',
          'hint'
        ),
        picker,
        button('Gia nhập môn phái · 80 bạc', () => {
          const result = action('affiliation', { id, sect: picker.value });
          if (result) el('unit-sheet').close();
        })
      );
    }
    if (
      app.model.running &&
      unit.team === 'home' &&
      !app.model.battle.autoUltimate
    )
      root.append(
        button(
          'Tung tuyệt kỹ',
          () => {
            if (app.model.battle.orderUltimate(id)) {
              el('unit-sheet').close();
              app.toast('Đã chọn tung tuyệt kỹ khi mục tiêu hợp lệ.');
            } else app.toast('Chưa đủ nội lực hoặc tướng đã bị hạ.', true);
          },
          unit.stats.energy < Math.min(unit.skills?.mmaSkill?.energyCost ?? Infinity, unit.skills?.ultimate?.energyCost ?? unit.stats.maxEnergy)
        )
      );
    if (
      app.model.running &&
      unit.team === 'home' &&
      !app.model.battle.autoUltimate
    )
      root.lastElementChild.id = 'sheet-ultimate';
    const live = n(
      'p',
      unit.stats
        ? `${Math.ceil(unit.stats.hp)}/${Math.ceil(unit.stats.maxHp)} HP · ${Math.floor(unit.stats.energy)} nội lực`
        : '',
      'hint'
    );
    live.id = 'sheet-live-stats';
    root.append(live);
    const _dlg = el('unit-sheet');
    if (_dlg && !_dlg.open) _dlg.showModal();
  }
  function renderWorld() {
    const s = app.model.session,
      w = s.adventure,
      root = el('world-root'),
      tabs = el('world-tabs');
    root.replaceChildren();
    tabs.replaceChildren();
    const navCards=[
      ['elemTower','Ngũ Hành & Lương Thảo','Rương AFK · Tháp 5 Hệ','assets/images/scenes/thong_thien_thap.webp'],
      ['labyrinth','Bát Quái Trận Đồ','Roguelike 3 tầng · Bảo vật','assets/images/scenes/tran_phap_vo_dao.webp'],
      ['activities','Boss chương','Hồi ức · đối đầu thủ lĩnh','assets/images/chapters7/chapter18.webp'],
      ['checkin','Điểm danh & Nhiệm vụ','Nhiệm vụ ngày · thưởng x3','assets/images/scenes/hoa_lu.webp'],
      ['fishing','Câu cá','Bến nước · tài nguyên','assets/images/scenes/willow_ferry.webp'],
      ['escort','Vận tiêu','Hộ tống · chuyến hàng','assets/images/chapters7/chapter06.webp'],
      ['shop','Quán & Tạp hóa','Tạp hóa · tu luyện · luyện đan','assets/images/scenes/binh_dinh.webp'],
      ['arena','Đại hội','Luận võ · so tài','assets/images/chapters7/chapter11.webp'],
      ['tower','Thông Thiên Tháp','Leo tầng vô tận · Rương mốc','assets/images/scenes/thong_thien_thap.webp'],
      ['dispatch','Phái cử đồng hành','Ủy thác giang hồ · dùng dự bị','assets/images/scenes/uy_thac_giang_ho.webp'],
      ['kitchen','Bếp lửa doanh trại','Nấu ăn · Tiệc thân mật','assets/images/scenes/bep_lua_doanh_trai.webp'],
      ['guild','Võ Đạo Các','Trận pháp toàn đội · Đột phá','assets/images/scenes/tran_phap_vo_dao.webp'],
      ['story','Truyện ký','Chính truyện · ký ức','assets/images/chapters7/chapter01.webp'],
      ['casebook','Sổ đầu mối','Manh mối · điều tra','assets/images/chapters7/chapter08.webp'],
      ['bonds','Đồng hành','Bằng hữu · duyên phận','assets/images/companions/companion_01.webp'],
      ['characters','Người đã gặp','Nhân vật · chân dung','assets/images/chapters7/chapter04.webp'],
      ['journal','Nhật ký','Ghi chép · hành trình','assets/images/chapters7/chapter14.webp']
    ];
    for (const [id,label,description,image] of navCards) {
      const b=button('',()=>{
        tab=id;
        refreshCalendar();
        renderWorld();
      });
      b.dataset.worldMenu=id;
      b.className='world-image-card';
      b.dataset.uiIcon=({activities:'flag',checkin:'check',fishing:'fish',escort:'coin',shop:'tea',arena:'sword',guild:'lotus',story:'scroll',casebook:'codex',bonds:'heart',characters:'profile',journal:'scroll'})[id];
      b.setAttribute('aria-label',label);
      b.setAttribute('aria-pressed',String(tab===id));
      const img=n('img');img.src=image;img.alt='';img.decoding='async';img.loading='lazy';img.className='world-image-art';img.setAttribute('aria-hidden','true');
      const words=n('span',undefined,'world-image-caption');
      words.append(n('strong',label),n('small',description));
      b.append(img,words);
      tabs.append(b);
    }
    const activeTab=tabs.querySelector('[aria-pressed="true"]');
    if(isDaiViet(s)&&!sectReady(s)&&['elemTower','labyrinth','activities','checkin','fishing','escort','arena','guild','tower','dispatch','kitchen'].includes(tab)){
      root.append(panel('Hành trình của người chưa nhập môn','Tiếp tục chính truyện để tìm hiểu năm viện. Sau khi chọn phái ở chương 2, bạn có thể tham gia các thử thách ngoài truyện.'));
      return;
    }
    if(activeTab&&tabs.clientWidth)tabs.scrollLeft+=activeTab.getBoundingClientRect().left-tabs.getBoundingClientRect().left-(tabs.clientWidth-activeTab.clientWidth)/2;
    if (tab === 'elemTower') renderElemTowersHub(app, root, { action });
    if (tab === 'labyrinth') renderLabyrinthHub(app, root);
    if (tab === 'bonds') renderBonds(app, root);
    if (tab === 'casebook') renderCasebook(app,root);
    if (tab === 'activities') {
      const wb = getCurrentWeeklyBoss(app.model.now());
      const wbState = w.weeklyBoss?.weekKey === wb.weekKey ? w.weeklyBoss : { weekKey: wb.weekKey, wins: 0 };
      const wbCard = panel(
        `${wb.title} · ${wb.name}`,
        `${wb.elementLabel} (Yếu trước hệ ${wb.weakTo}) · ${wb.desc} Phần thưởng: ${wb.rewards.silver} bạc, ${wb.rewards.ore} khoáng thạch, +${wb.rewards.omniShard} Mảnh Vạn Năng.`
      );
      wbCard.classList.add('weekly-boss-card');
      wbCard.append(
        button(
          wbState.wins >= wb.weeklyLimit
            ? `Đã hoàn thành Boss Tuần (${wbState.wins}/${wb.weeklyLimit})`
            : `Khiêu chiến Boss Tuần (${wbState.wins}/${wb.weeklyLimit} lượt)`,
          () => app.run(() => {
            app.model.startWeeklyBoss();
            app.enterBattle();
          }),
          busy || wbState.wins >= wb.weeklyLimit
        )
      );
      root.append(wbCard);
      renderChapterBosses(app, root);
    }
    if (tab === 'checkin') {
      renderIdleChestCard(app, root, { action });
      const daily = panel(
        'Điểm danh & nhiệm vụ',
        'Ngày/tuần theo giờ Việt Nam. Điểm danh trên máy này, chưa có tài khoản đăng nhập máy chủ.'
      );
      daily.append(
        button(
          `Điểm danh · chuỗi ${w.daily.streak} ngày · Thưởng x3`,
          () => action('checkin'),
          w.daily.checkIn >= calendar(app.model.now()).day
        )
      );
      for (const task of [...DAILY_TASKS, ...WEEKLY_TASKS]) {
        const board = task.id.startsWith('daily') ? w.daily : w.weekly;
        daily.append(
          button(
            `${task.label}: ${board[task.metric]}/${task.target} · ${task.silver * 3} bạc (x3)${board.claimed.includes(task.id) ? ' · Đã nhận' : ''}`,
            () => action('claim', task.id),
            board.claimed.includes(task.id) || board[task.metric] < task.target
          )
        );
      }
      root.append(daily);
    }
    if (tab === 'fishing') {
      const fish = panel(
        'Thả câu bên bến',
        `2 bạc/lượt: luôn nhận 1 cá và thêm phần thưởng theo bảng tỉ lệ. Còn ${3 - w.daily.fishing}/3 lượt hôm nay.`
      );
      fish.append(
        button('Buông cần · 2 bạc', () => action('fish'), w.daily.fishing >= 3)
      );
      const table=n('table');table.className='fishing-rates';const head=n('tr');head.append(n('th','Phần thưởng thêm'),n('th','Tỉ lệ'));table.append(head);for(const reward of FISHING_LOOT){const row=n('tr');row.append(n('td',reward.label),n('td',reward.rate+'%'));table.append(row);}fish.append(table);
      const last=w.journal.findLast(entry=>entry.text.startsWith('Câu cá:'));if(last){const result=n('p',last.text,'fishing-result');result.setAttribute('role','status');fish.append(result);}
      root.append(fish);
    }
    if (tab === 'escort') renderEscort3Stage(app, root, { action, fight });
    if (tab === 'shop') {
      const tabs=n('nav',undefined,'tavern-image-nav');
      tabs.setAttribute('aria-label','Chức năng Quán & Rèn');
      const cards=[
        ['store','Tạp hóa','Mua vật tư · khảo sát','assets/images/scenes/willow_ferry.webp'],
        ['train','Tu luyện','Nâng sinh lực · nội công','assets/images/scenes/yen_tu.webp'],
        ['forge','Rèn vũ khí','Tăng sức tấn công','assets/images/scenes/hoa_lu.webp'],
        ['alchemy','Luyện Dưỡng Khí Đan','Bào chế linh dược','assets/images/scenes/u_minh.webp'],
        ['news','Tụ quán nghe tin','Lời đồn · nhật ký','assets/images/scenes/binh_dinh.webp']
      ];
      for(const [id,label,detail,image] of cards){
        const card=button('',()=>{shopView=id;renderWorld();});
        card.className='tavern-image-card';
        card.dataset.shopMenu=id;
        card.setAttribute('aria-label',label);
        card.setAttribute('aria-pressed',String(shopView===id));
        const artwork=n('img');artwork.src=image;artwork.alt='';artwork.loading='lazy';artwork.decoding='async';artwork.className='tavern-image-art';
        const info=n('span',undefined,'tavern-image-caption');
        info.append(n('strong',label),n('small',detail));
        card.append(artwork,info);
        tabs.append(card);
      }
      root.append(tabs);
      const content=n('div',undefined,'tavern-active-content');
      content.dataset.shopContent=shopView;
      content.id='tavern-active-panel';
      root.append(content);
      if(shopView==='store' || !['store','train','forge','alchemy','news'].includes(shopView)) {
        content.append(roadsideShop);
        roadsideShop.querySelector('.salvage7')?.remove();
        const salvage=button('Dùng 1 dây khảo sát · '+(2-(s.adventure.daily.salvage??0))+'/2 lượt hôm nay',()=>action('salvage'),(s.adventure.daily.salvage??0)>=2||count(s,'rope')<1);
        salvage.classList.add('salvage7');
        roadsideShop.append(salvage);
      } else if(['train','forge','alchemy'].includes(shopView)) {
        const actions={
          train:[`Tu luyện · bậc ${w.training}/10`,'Mỗi bậc: Main +2% HP và +1% công, lâu dài.',`${50+w.training*65} bạc`,w.training>=10],
          forge:[`Rèn vũ khí · bậc ${w.forging}/10`,'Mỗi bậc: Main +3% công. Cần đang trang bị vũ khí.',`${70+w.forging*80} bạc + ${2+w.forging} quặng`,w.forging>=10],
          alchemy:['Luyện Dưỡng Khí Đan','Mỗi viên +10% HP trong một trận.','12 bạc + 2 thảo dược',false]
        };
        const [heading,description,cost,disabled]=actions[shopView];
        const p=panel(heading,description);
        p.append(button('Thực hiện · '+cost,()=>action(shopView),disabled));
        content.append(p);
      } else if(shopView==='news') {
        renderBountyAndNews(app, content, { action, fight });
      }
    }
    if (tab === 'arena') renderArenaEnhanced(app, root, { action, fight, run });
    if (tab === 'guild') renderGuildFormations(app, root, { action });
    if (tab === 'tower') renderEndlessTower(app, root, { action, fight });
    if (tab === 'dispatch') renderCompanionDispatch(app, root, { action });
    if (tab === 'kitchen') renderCampKitchen(app, root, { action });
    if (tab === 'characters') {
      const cast = panel('Người đã gặp', 'Hoàn thành hồi truyện để ghi thêm nhân vật. Chọn Truyện ký để đọc lại những việc đã xảy ra.');
      const met = new Set();
      if(isDaiViet(s)){const grid=n('div');grid.className='story-cast-grid';for(const p of casebook(s).people){const card=n('article');card.className='story-cast-card';card.dataset.character=p.id;card.append(portrait(p,'story-cast-portrait'),n('h3',p.name),...p.facts.slice(-3).map(f=>n('p',f.text)));grid.append(card);}cast.append(grid.children.length?grid:n('p','Hoàn thành hồi truyện để ghi lại người đã gặp.'));root.append(cast);}
      else {
      for (const quest of app.model.catalog.quests.filter(q => s.storyProgress.completedQuests.includes(q.id))) {
        for (const [speaker] of quest.lines) { const npc = findNPC(speaker); if (npc) met.add(npc.id); }
        if (quest.encounter) met.add('tay_sai');
      }
      const grid = n('div'); grid.className = 'story-cast-grid';
      for (const npc of NPCS.filter(npc => met.has(npc.id))) {
        const card = n('article'); card.className = 'story-cast-card'; card.dataset.character = npc.id;
        card.append(portrait(npc, 'story-cast-portrait'), n('h3', npc.name), n('p', npc.role, 'tiny-label'), n('p', npc.bio));
        grid.append(card);
      }
      cast.append(grid.children.length ? grid : n('p', 'Bạn chưa hoàn thành hồi truyện nào. Người đầu tiên sẽ được ghi lại sau khi vượt chuyện ở quán Rồng Lửa.'));
      root.append(cast);}
    }
    if (tab === 'story') {
      const archive = panel('Truyện ký');
      renderStoryArchive(app, archive);
      root.append(archive);
    }
    if (tab === 'journal') {
      const journal = panel(
        'Nhật ký giang hồ',
        isDaiViet(s)?'Đại Việt giả tưởng. Hai hướng về hiện đại hoặc ở lại được giữ từ chương 19; ở lại có thể nhận quyền, trao cho hội hoặc về đời sống riêng. Tình cảm với Mai Tước do hai người tự chọn. Không thu bạc để chọn kết thúc.':`Đại Việt giả tưởng; giữ giọng hài hiệp, không tái hiện một triều đại lịch sử. Nhân nghĩa hiện tại ${s.storyProgress.karmaScore}. Bốn hướng: chính (+2), tà (−2 và 100 bạc), ẩn dật, xưng vương (500 bạc).`
      );
      const decisions = panel(
        'Lựa chọn chính truyện đã lưu',
        'Luôn giữ riêng, kể cả khi nhật ký hoạt động gần đây vượt 200 dòng.'
      );
      for (const quest of app.model.catalog.quests) {
        const chosen = s.storyProgress.decisions[quest.id];
        if (chosen && quest.choices.length > 1)
          decisions.append(
            n(
              'p',
              heroText(`${quest.title}: ${quest.choices.find((c) => c.id === chosen)?.text ?? chosen}`,s),
              'journal-choice'
            )
          );
      }
      journal.append(decisions);
      for (const e of [...w.journal].reverse()) {
        const row = n('article', undefined, 'journal-entry');
        row.append(
          n(
            'time',
            new Intl.DateTimeFormat('vi-VN', {
              dateStyle: 'short',
              timeStyle: 'short',
              timeZone: 'Asia/Ho_Chi_Minh'
            }).format(e.time)
          ),
          n('p', heroText(e.text,s))
        );
        journal.append(row);
      }
      if (!w.journal.length)
        journal.append(
          n('p', 'Những quyết định tiếp theo sẽ được ghi ở đây.', 'hint')
        );
      root.append(journal);
    }
  }
  function renderDungeon() {
    const s = app.model.session,
      w = s.adventure,
      root = el('dungeon-root');
    root.replaceChildren();
    if(isDaiViet(s)&&!sectReady(s)){root.append(panel('Chưa nhận nhiệm vụ bí cảnh','Hãy tiếp tục hành trình và chọn nơi nhập môn trong chương 2 trước khi nhận nhiệm vụ này.'));return;}
    const d = w.dungeon;
    if (d) {
      const def = DUNGEONS.find((v) => v.id === d.id),
        p = panel(
          `${def.name} · tầng ${d.floor+1}/${d.mode==='tower'?100:def.floors}`,
          d.mode==='tower'?'Đội và cấp đã chốt lúc vào. Thắng tầng hồi 35% HP cho cả người bị hạ; mốc 10 hồi đầy toàn đội. Trong ba phase boss không hồi miễn phí. Thua/rút lui kết thúc lượt.':'Đội và cấp đã chốt lúc vào. HP giữ qua tầng; tướng bị hạ không được hồi sinh tại quán nghỉ. Thua/rút lui kết thúc lượt.'
        );
      const path = n('div', undefined, 'dungeon-path');
      d.rooms.forEach((_, i) => {
        if(d.mode==='tower'&&(i<d.floor-2||i>d.floor+3&&i!==99))return;
        const e = n('span', i === d.rooms.length - 1 ? undefined : String(i + 1));
        if(i===d.rooms.length-1)e.append(icon('flag'));
        e.dataset.status =
          i < d.floor ? 'done' : i === d.floor ? 'current' : 'future';
        path.append(e);
      });
      p.append(path);
      if (d.blessings?.length) {
        const bRow = n('div', undefined, 'dungeon-blessing-bar');
        for (const bid of d.blessings) {
          const bDef = DUNGEON_BLESSINGS.find((x) => x.id === bid);
          if (bDef) bRow.append(n('span', `✦ ${bDef.name}`, 'dungeon-blessing-pill'));
        }
        p.append(bRow);
      }
      if (d.pendingBlessings?.length) {
        const pickBox = n('div', undefined, 'dungeon-blessing-picker');
        pickBox.append(n('h3', '✦ Chọn 1 trong 3 Chúc Phúc Bí Cảnh'));
        const gridB = n('div', undefined, 'dungeon-blessing-grid');
        for (const bid of d.pendingBlessings) {
          const bDef = DUNGEON_BLESSINGS.find((x) => x.id === bid);
          if (!bDef) continue;
          const card = n('button', undefined, 'dungeon-blessing-card');
          card.type = 'button';
          card.append(n('strong', bDef.name), n('span', bDef.description));
          card.onclick = () => run(() => {
            app.model.chooseDungeonBlessing(bid);
            app.toast(`Đã nhận chúc phúc: ${bDef.name}!`);
          });
          gridB.append(card);
        }
        pickBox.append(gridB);
        p.append(pickBox);
      }
      renderDungeonMerchant(app, p, d, { action });
      for (const [id, hp] of Object.entries(d.hp))
        p.append(
          n(
            'p',
            `${id === 'hero' ? d.squad.hero.name : COMPANIONS_BY_ID[id].name}: ${Math.round(hp * 100)}% HP`,
            'hint'
          )
        );
      if (s.storyProgress.pendingEncounter?.kind === 'dungeon')
        p.append(
          button('Tiếp tục trận đang chờ', () =>
            fight(() => app.model.retryEncounter())
          )
        );
      else if(d.mode==='tower'){p.append(n('p','Tháp 100 tầng · hồi 35% HP khi thắng, hồi toàn đội mỗi 10 tầng: địch mạnh dần, boss ba phase mỗi 10 tầng. Thắng tự chuyển tầng; giữ HP và đội đã chốt. Thua/rút lui kết thúc lượt.'));p.append(button('Tiếp tục tầng '+(d.floor+1),()=>fight(()=>app.model.chooseRoom(0))));p.append(button('Rời tháp',()=>run(()=>app.model.leaveDungeon())));}
      else {
        const choice = select(
          {
            0: 'Thận trọng: nghỉ +25% HP/10 bạc; sự kiện đổi 5 bạc lấy dược',
            1: 'Tiết kiệm/mạo hiểm: nghỉ +8% HP; sự kiện −12% HP lấy quặng'
          },
          String(roomOption),
          (v) => {
            roomOption = Number(v);
          }
        );
        p.append(choice);
        d.rooms[d.floor].forEach((room, index) =>
          p.append(
            button(
              `${index === 0 ? 'Lối trái' : 'Lối phải'} · ${ROOM_NAMES[room]}`,
              () =>
                run(() => {
                  const battle = app.model.chooseRoom(index, roomOption);
                  if (battle) {
                    app.clearBattle();
                    app.enterBattle();
                  }
                })
            )
          )
        );
        p.append(
          button('Rời bí cảnh', () => run(() => app.model.leaveDungeon()))
        );
      }
      root.append(p);
      return;
    }
    const faces=[['bau','assets/images/v910/baucua_bau.webp','Bầu'],['cua','assets/images/v910/baucua_cua.webp','Cua'],['tom','assets/images/v910/baucua_tom.webp','Tôm'],['ca','assets/images/v910/baucua_ca.webp','Cá'],['ga','assets/images/v910/baucua_ga.webp','Gà'],['nai','assets/images/v910/baucua_nai.webp','Nai']];
    const faceMap=Object.fromEntries(faces.map(([id,emoji])=>[id,emoji]));
    const wallet=count(s,'silver'),maxStake=Math.min(wallet,Math.floor(Number.MAX_SAFE_INTEGER/6));
    const bau=panel('Bầu Cua · vận may giang hồ','Đặt số bạc tùy ý trong túi. Trúng 1/2/3 mặt nhận 2x/4x/6x tiền cược; nếu không trúng sẽ mất cược. Không giới hạn lượt/ngày, chỉ dùng bạc ảo.');
    bau.classList.add('dungeon-gamble');
    const banner=n('div',undefined,'dungeon-gamble-banner');
    const bannerImage=n('img');bannerImage.src='assets/images/scenes/willow_ferry.webp';bannerImage.alt='Bến sông giang hồ';bannerImage.loading='lazy';banner.append(bannerImage,n('span','BẦU CUA · VẬN MAY GIANG HỒ'));
    bau.prepend(banner);
    bau.append(n('p','Không giới hạn lượt · Đã chơi '+(w.daily.bauCua??0)+' lượt hôm nay · Bạc hiện có: '+wallet.toLocaleString('vi-VN'),'hint'));
    const faceGrid=n('div',undefined,'bau-face-grid');
    for(const [id,art,label] of faces){
      const pick=button('',()=>{
        bauSelection=id;
        faceGrid.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.bauFace===id)));
      });
      pick.classList.add('v910-baucua-btn');
      const pic=n('img');pic.src=art;pic.alt=label;pic.className='v910-baucua-img';pic.loading='lazy';
      pick.append(pic,n('span',label,'v910-baucua-label'));
      pick.dataset.bauFace=id;
      pick.setAttribute('aria-pressed',String(bauSelection===id));
      faceGrid.append(pick);
    }
    bau.append(faceGrid);
    const stakeRow=n('div',undefined,'bau-stake-row'),stakeLabel=n('label','Số bạc đặt cược');
    const stakeInput=n('input');stakeInput.type='number';stakeInput.min='1';stakeInput.max=String(maxStake);stakeInput.step='1';stakeInput.value=bauStake;stakeInput.id='bau-stake';stakeInput.setAttribute('inputmode','numeric');
    stakeInput.addEventListener('input',()=>{bauStake=stakeInput.value;});
    stakeLabel.htmlFor='bau-stake';stakeRow.append(stakeLabel,stakeInput);bau.append(stakeRow);
    const quick=n('div',undefined,'bau-quick-stakes');
    for(const [value,label] of [[10,'10'],[50,'50'],[100,'100'],[500,'500'],[maxStake,'MAX']]){
      const b=button(label,()=>{bauStake=String(value);stakeInput.value=bauStake;},value<1||value>maxStake);
      b.dataset.bauQuick=label;quick.append(b);
    }
    bau.append(quick);
    const play=button('Lắc Bầu Cua',()=>{
      const stake=Number(bauStake);
      const result=action('bau_cua',{face:bauSelection,stake});
      if(typeof result==='string'){
        const match=result.match(/^Bầu Cua: ([a-z,]+); chọn ([a-z]+); cược ([0-9]+); trúng ([0-9]+); thưởng ([0-9]+); lãi (-?[0-9]+)[.]$/);
        if(match)bauResult={rolls:match[1].split(','),face:match[2],stake:Number(match[3]),hits:Number(match[4]),payout:Number(match[5]),net:Number(match[6])};
        renderDungeon();
      }
    },wallet<1);
    play.dataset.bauPlay='true';play.dataset.uiIcon='coin';bau.append(play);
    if(bauResult){
      const resultBox=n('section',undefined,'bau-outcome');
      resultBox.setAttribute('role','status');resultBox.setAttribute('aria-live','polite');
      resultBox.append(n('h3',bauResult.hits?'Trúng '+bauResult.hits+' mặt!':'Chưa trúng lần này'));
      const dice=n('div',undefined,'bau-dice');
      for(const rolled of bauResult.rolls){
        const die=n('span',undefined,'bau-die v910-baucua-die');
        const dieImg=n('img');dieImg.src=faceMap[rolled]??'assets/images/v910/baucua_bau.webp';dieImg.alt=faces.find(x=>x[0]===rolled)?.[2]??rolled;dieImg.className='v910-baucua-die-img';
        die.append(dieImg);
        die.dataset.winning=String(rolled===bauResult.face);die.title=faces.find(x=>x[0]===rolled)?.[2]??rolled;
        dice.append(die);
      }
      resultBox.append(dice);
      resultBox.append(n('p','Cược: '+bauResult.stake.toLocaleString('vi-VN')+' bạc · Trả thưởng: '+bauResult.payout.toLocaleString('vi-VN')+' bạc ('+(bauResult.hits*2)+'x)'));
      const net=n('strong',(bauResult.net>=0?'+':'')+bauResult.net.toLocaleString('vi-VN')+' bạc','bau-net');
      net.dataset.positive=String(bauResult.net>=0);resultBox.append(net);bau.append(resultBox);
    }
    root.append(bau);
    const week = calendar(app.model.now()).week,
      featured = DUNGEONS[((week % 5) + 5) % 5];
    root.append(
      n(
        'p',
        `Thử thách tuần: ${featured.name}, cấp ${featured.level + 2}. Thưởng tinh hoa và 80 bạc chỉ một lần/tuần. Điều kiện ngũ hành/phái vẫn áp dụng.`,
        'hint'
      )
    );
    root.append(n('p','Mỗi bí cảnh có 2 lượt/ngày. Thường và tuần dùng chung lượt. Mua thêm tối đa 1 lượt/bí cảnh với 60 bạc; đặt lại lúc 00:00 giờ Việt Nam. Phí vào cửa vẫn áp dụng. Thua/rút lui vẫn tính lượt.','hint'));
    const tiles=n('div',undefined,'dungeon-card-grid');
    for (const def of DUNGEONS) {
      const remaining=remainingEntries(s,def.id);
      const p=panel(def.name,'100 tầng · cấp mở '+def.level+' · phí '+def.fee+' bạc. '+def.description);
      p.classList.add('dungeon-tile');
      p.dataset.dungeonId=def.id;
      const picture=n('img');picture.src='assets/images/scenes/'+def.id+'.webp';picture.alt='Minh họa '+def.name;picture.loading='lazy';picture.decoding='async';picture.className='dungeon-tile-image';
      p.prepend(picture);
      const bossName = NPCS_BY_ID?.[def.bossId]?.name ?? 'Trấn Thủ';
      const meta = n('div', undefined, 'dungeon-meta-tags');
      meta.append(
        n('span', `Bộ rơi: ${def.dropSetName}`, 'dungeon-tag-set'),
        n('span', `Trấn Thủ: ${bossName}`, 'dungeon-tag-boss'),
        n('span', 'Thưởng Khoáng thạch', 'dungeon-tag-ore')
      );
      p.append(meta);
      const stats=n('p','Còn '+remaining+' lượt hôm nay · kỷ lục '+(w.towerBest?.[def.id]??0)+'/100 · Tiếp tục tầng '+(Math.min(99,w.towerBest?.[def.id]??0)+1),'dungeon-tile-stats');
      p.append(stats);
      const diffClears = w.dungeonClearsByDiff?.[def.id] ?? [];
      const hardUnlocked = w.clears.includes(def.id) || diffClears.includes('normal');
      const nmUnlocked = diffClears.includes('hard');
      const diffRow = n('div', undefined, 'side-diff-row');
      for (const dk of ['normal', 'hard', 'nightmare']) {
        const dInfo = DUNGEON_DIFFICULTIES[dk];
        const locked = (dk === 'hard' && !hardUnlocked) || (dk === 'nightmare' && !nmUnlocked);
        const db = button(
          `${dInfo.label}${locked ? ' (Khóa)' : ''}`,
          () => fight(() => { app.model.enterDungeon(def.id, false, dk); app.model.chooseRoom(0); }),
          locked || remaining < 1 || s.hero.level < def.level || count(s, 'silver') < def.fee
        );
        db.title = dInfo.desc;
        diffRow.append(db);
      }
      p.append(diffRow);
      const enter=button(w.clears.includes(def.id)?'Khám phá lại (Thường)':'Vào bí cảnh (Thường)',
        ()=>fight(()=>{app.model.enterDungeon(def.id, false, 'normal');app.model.chooseRoom(0);}),
        s.hero.level<def.level||remaining<=0);
      enter.dataset.uiIcon='flag';p.append(enter);
      const canSweepNormal = w.clears.includes(def.id) || (w.towerBest?.[def.id] ?? 0) >= 10;
      const sweepDiffs = [
        canSweepNormal ? 'normal' : null,
        diffClears.includes('hard') ? 'hard' : null,
        diffClears.includes('nightmare') ? 'nightmare' : null
      ].filter(Boolean);
      if (sweepDiffs.length) {
        const sweepRow = n('div', undefined, 'side-diff-row');
        for (const dk of sweepDiffs) {
          const dInfo = DUNGEON_DIFFICULTIES[dk];
          const sweepBtn = button(`Quét ${dInfo.label} (${def.fee} bạc)`, () => run(() => {
            const res = app.model.sweepDungeon(def.id, dk);
            app.toast(`Quét nhanh ${def.name} (${dInfo.label}): +${res.xp} XP, +${res.silver} bạc, +${res.ore} khoáng${res.gearName ? ', nhận ' + res.gearName : ''}!`);
          }), s.hero.level < def.level || remaining <= 0 || count(s, 'silver') < def.fee);
          sweepBtn.className = 'dungeon-sweep-btn';
          sweepRow.append(sweepBtn);
        }
        p.append(sweepRow);
      }
      if(remaining===0&&!w.daily.entryPurchases?.[def.id])
        p.append(button('Mua thêm 1 lượt · 60 bạc',()=>run(()=>app.model.buyDungeonEntry(def.id)),count(s,'silver')<EXTRA_ENTRY_PRICE));
      if(def.id===featured.id)
        p.append(button('Thử thách tuần · quái +2 cấp',()=>fight(()=>{app.model.enterDungeon(def.id,true);app.model.chooseRoom(0);}),s.hero.level<def.level+2||remaining<=0));
      tiles.append(p);
    }
    root.append(tiles);
  }
  function renderEquipmentView() {
    const root = el('equipment-root');
    if (!root) return;
    root.replaceChildren();
    const s = app.model.session;
    // Compact visual resource bar at top (replaces huge verbose intro banner)
    const resBar = n('div', undefined, 'equip-res-strip');
    for (const [imgSrc, lbl, val] of [
      ['assets/images/icons/coin.webp', 'Bạc', count(s, 'silver')],
      ['assets/images/icons/hammer.webp', 'Khoáng', count(s, 'ore')],
      ['assets/images/icons/lotus.webp', 'Thảo dược', count(s, 'herb')]
    ]) {
      const pill = n('span', undefined, 'equip-res-pill');
      const im = document.createElement('img');
      im.src = imgSrc; im.alt = lbl; im.className = 'equip-res-ico';
      pill.append(im, n('span', `${lbl}: `), n('strong', String(val)));
      resBar.append(pill);
    }
    root.append(resBar);

    const subNav = n('div', undefined, 'equip-icon-hub');
    subNav.setAttribute('role', 'tablist');
    if (!['slots', 'signature', 'relics', 'synth', 'vault'].includes(equipSubTab)) equipSubTab = 'slots';
    const tabs = [
      ['slots', '4 Ô Đồ', 'assets/images/icons/hammer.webp'],
      ['signature', 'Bản Mệnh', 'assets/images/signatures/sig_VoDang.webp'],
      ['relics', 'Pháp Bảo', 'assets/images/icons/lotus.webp'],
      ['synth', 'Hợp Thành', 'assets/images/icons/plus.webp'],
      ['vault', 'Kho 80', 'assets/images/icons/bag.webp']
    ];
    for (const [id, label, iconPath] of tabs) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'equip-hub-btn';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(equipSubTab === id));
      const im = document.createElement('img');
      im.src = iconPath; im.alt = label; im.className = 'equip-hub-ico';
      b.append(im, n('span', label));
      b.addEventListener('click', () => {
        equipSubTab = id;
        renderEquipmentView();
      });
      subNav.append(b);
    }
    root.append(subNav);
    const body = n('div', undefined, 'equip-sub-body');
    root.append(body);
    if (equipSubTab === 'vault') {
      renderGearCatalog(app, body);
    } else {
      renderEquipment(app, body, () => {
        equipSubTab = 'vault';
        renderEquipmentView();
      }, equipSubTab);
    }
  }
  function renderEquipmentGachaView() {
    const root = el('gacha-equip-root');
    if (root) {
      root.replaceChildren();
      renderEquipmentGacha(app, root, () => {
        equipSubTab = 'vault';
        app.setView('equipment');
        renderEquipmentView();
      });
    }
    const relicRoot = el('gacha-relic-root');
    if (relicRoot) {
      relicRoot.replaceChildren();
      renderRelicGacha(app, relicRoot);
    }
  }
  return {
    openCasebook() {app.setView('tavern');tab='casebook';renderWorld();},
    inspect,
    syncBattleSheet() {
      if (!el('unit-sheet').open) return;
      const unit = app.model.battle?.units.find((u) => u.id === inspectedId);
      if (!unit) return;
      const live = el('sheet-live-stats');
      if (live)
        live.textContent = `${Math.ceil(unit.stats.hp)}/${Math.ceil(unit.stats.maxHp)} HP · ${Math.floor(unit.stats.energy)} nội lực · ${unit.statusEffects
          .filter((e) => STATUS_LABELS[e.type])
          .map((e) => STATUS_LABELS[e.type])
          .join(', ')}`;
      const button = el('sheet-ultimate');
      if (button)
        button.disabled =
          !app.model.running ||
          app.model.battle.autoUltimate ||
          !unit.alive ||
          unit.stats.energy < unit.skills.ultimate.energyCost;
    },
    openEquipmentCatalog() {
      equipSubTab = 'vault';
      app.setView('equipment');
      renderEquipmentView();
    },
    render() {
      renderBag();
      renderTactics();
      renderWorld();
      renderDungeon();
      renderEquipmentView();
      renderEquipmentGachaView();
      el('effects-enable').checked = app.model.session.settings.effects ?? true;
      el('haptics-enable').checked = app.model.session.settings.haptics ?? true;
    },
    refreshCalendar
  };
}
