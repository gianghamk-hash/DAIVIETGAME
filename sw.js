/* DAIVIETGAME v2.64.0 — Clean Full-Screen 2D Top-Down RPG Service Worker
 * Dual-cache: SHELL_CACHE (Network-First) + MEDIA_CACHE (Cache-First for WebP/SVG)
 */
const SHELL_CACHE = 'daivietgame-rpg-shell-v2.64.0';
const MEDIA_CACHE = 'daivietgame-rpg-media-v10';
const ACTIVE = new Set([SHELL_CACHE, MEDIA_CACHE]);

const CORE_SHELL = [
  './',
  './index.html',
  './css/game.css',
  './manifest.webmanifest',
  './assets/icons/favicon-32.png',
  './assets/icons/apple-touch-icon.png',
  './assets/icons/icon-192.png',
  './assets/icons/icon-512.png',
  './assets/icons/icon-maskable-512.png',
  './src/combat/AIBehavior.js',
  './src/combat/BattleIntent.js',
  './src/combat/BattleRules6.js',
  './src/combat/BoardGeometry.js',
  './src/combat/BossDirector.js',
  './src/combat/CombatEngine.js',
  './src/combat/CombatMath.js',
  './src/combat/DamageIndicator.js',
  './src/combat/EnemyDifficulty.js',
  './src/combat/GridSystem.js',
  './src/combat/MaxAffinityDirector.js',
  './src/combat/MissionDirector.js',
  './src/combat/StatusEngine.js',
  './src/combat/TargetSelector.js',
  './src/combat/TeamAdvisor.js',
  './src/config.js',
  './src/data/AffinityMilestones.js',
  './src/data/AllCompanionsStoryArcs.js',
  './src/data/AmbientNpcData.js',
  './src/data/ArtURLs.js',
  './src/data/BattleAftermathData.js',
  './src/data/BattleAftermathExpanded.js',
  './src/data/BattleScriptsPart1.js',
  './src/data/BattleScriptsPart2.js',
  './src/data/BattleStoryScripts.js',
  './src/data/BondCombosData.js',
  './src/data/BondsData.js',
  './src/data/BuildGuides7.js',
  './src/data/CasebookData.js',
  './src/data/ChapterCutscenesData.js',
  './src/data/CharacterKits7.js',
  './src/data/CombatStory6.js',
  './src/data/CompanionJourneyDesigns.js',
  './src/data/CompanionMemories.js',
  './src/data/CompanionStoriesData.js',
  './src/data/CompanionsData.js',
  './src/data/DaiVietCast.js',
  './src/data/DaiVietCombatStory.js',
  './src/data/DaiVietMissions.js',
  './src/data/expandedActivities.js',
  './src/data/DaiVietStoryData.js',
  './src/data/DataUtils.js',
  './src/data/EnemyArchetypes.js',
  './src/data/EnemyFactionsData.js',
  './src/data/EquipmentData.js',
  './src/data/ExpansionCast.js',
  './src/data/ExpansionMissions.js',
  './src/data/ExpansionStory.js',
  './src/data/GearCatalog.js',
  './src/data/HeroIdentity.js',
  './src/data/HeroSkillsData.js',
  './src/data/KarmaTiersData.js',
  './src/data/MaxAffinity7.js',
  './src/data/MissionsData.js',
  './src/data/NPCData.js',
  './src/data/NPCKits7.js',
  './src/data/NewCompanionsData.js',
  './src/data/PartyBanterData.js',
  './src/data/PresentationData.js',
  './src/data/ProgressionBalance.js',
  './src/data/Recruitment7.js',
  './src/data/SceneConsequences.js',
  './src/data/SectsData.js',
  './src/data/SignatureWeaponsData.js',
  './src/data/SkillTreeData.js',
  './src/data/SkillVisualsData.js',
  './src/data/StoryActors7.js',
  './src/data/StoryChoicesData.js',
  './src/data/StoryContinuity.js',
  './src/data/StoryEndings.js',
  './src/data/StrategyData.js',
  './src/data/SupremeArtsData.js',
  './src/data/SynergiesData.js',
  './src/data/ThinhVoChapter.js',
  './src/data/ch1Data.js',
  './src/data/dai-viet/chapter01.js',
  './src/data/dai-viet/chapter02.js',
  './src/data/dai-viet/chapter03.js',
  './src/data/dai-viet/chapter04.js',
  './src/data/dai-viet/chapter05.js',
  './src/data/dai-viet/chapter06.js',
  './src/data/dai-viet/chapter07.js',
  './src/data/dai-viet/chapter08.js',
  './src/data/dai-viet/chapter09.js',
  './src/data/dai-viet/chapter10.js',
  './src/data/dai-viet/chapter11.js',
  './src/data/dai-viet/chapter12.js',
  './src/data/dai-viet/chapter13.js',
  './src/data/dai-viet/chapter14.js',
  './src/data/dai-viet/chapter15.js',
  './src/data/dai-viet/chapter16.js',
  './src/data/dai-viet/chapter17.js',
  './src/data/dai-viet/chapter18.js',
  './src/data/dai-viet/chapter19.js',
  './src/data/dai-viet/chapter20.js',
  './src/data/dai-viet/chapter21.js',
  './src/data/dai-viet/chapter22.js',
  './src/data/dai-viet/chapter23.js',
  './src/data/dai-viet/chapter24.js',
  './src/data/dai-viet/chapter24home.js',
  './src/data/dai-viet/chapter25.js',
  './src/data/dai-viet/chapters26to28.js',
  './src/data/dai-viet/format.js',
  './src/data/rpgSystems.js',
  './src/data/sideActivities.js',
  './src/data/bountyBoardData.js',
  './src/data/stories/CompanionLorePart1.js',
  './src/data/stories/CompanionLorePart2.js',
  './src/data/stories/CompanionLorePart3.js',
  './src/data/storyAdapter.js',
  './src/engine/AudioEngine.js',
  './src/engine/BattleEngine.js',
  './src/engine/EpisodeMapDirector.js',
  './src/engine/directors/AmbushBattleDirector.js',
  './src/engine/directors/InvestigationDirector.js',
  './src/engine/directors/StoryBeatsDirector.js',
  './src/engine/directors/StorySquadDirector.js',
  './src/engine/directors/StudioHierarchyDirector.js',
  './src/engine/directors/WarfrontCouncilDirector.js',
  './src/engine/directors/CompanionSoulDirector.js',
  './src/engine/MapAtmosphere.js',
  './src/engine/MapNavigation.js',
  './src/engine/OverworldEngine.js',
  './src/engine/SceneDirector.js',
  './src/entities/Companion.js',
  './src/entities/Hero.js',
  './src/entities/HeroBuild.js',
  './src/entities/Unit.js',
  './src/main.js',
  './src/ui/CodexCasebookView.js',
  './src/ui/RosterAfkView.js',
  './src/data/MaiTuocPhongBanter100.js',
  './src/ui/BattleRenderer.js',
  './src/ui/FighterMotion.js',
  './src/ui/GearArt.js',
  './src/ui/SkillEffects.js',
  './src/ui/Visuals.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(SHELL_CACHE)
      .then((c) => Promise.allSettled(CORE_SHELL.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => !ACTIVE.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (/\.(webp|png|jpg|jpeg|svg|woff2)$/i.test(url.pathname)) {
    e.respondWith(
      caches.open(MEDIA_CACHE).then((cache) =>
        cache.match(req, { ignoreSearch: true }).then((cached) => {
          if (cached) return cached;
          return fetch(req).then((res) => {
            if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
            return res;
          });
        })
      )
    );
    return;
  }

  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
