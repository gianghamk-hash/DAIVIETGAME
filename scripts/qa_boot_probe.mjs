#!/usr/bin/env node
/**
 * Isolated DOM/Canvas boot smoke test for src/main.js
 * Mode passed via argv[2]: fresh_ch1 | ch5_no_sect | ch28_endgame
 */
const mode = process.argv[2] || 'fresh_ch1';

const store = new Map();
if (mode === 'ch5_no_sect') {
  store.set('daivietgame_save_v1', JSON.stringify({
    epIdx: 65,
    level: 10,
    silver: 5000,
    gold: 200,
    skills: { sect: 'ThieuLam', hasChosenSect: false, unlocked: [] },
    companions: ['companion_01', 'companion_08'],
  }));
} else if (mode === 'ch28_endgame') {
  store.set('daivietgame_save_v1', JSON.stringify({
    epIdx: 529,
    level: 30,
    silver: 99999,
    gold: 5000,
    skills: { sect: 'VoDang', hasChosenSect: true, unlocked: [] },
    companions: ['companion_01', 'companion_08', 'companion_03', 'companion_45'],
  }));
}

function makeEl(id = '') {
  const classes = new Set();
  const children = [];
  const attrs = new Map();
  const el = {
    id,
    tagName: 'DIV',
    style: {},
    dataset: {},
    innerHTML: '',
    textContent: '',
    value: '',
    src: '',
    width: 756,
    height: 1344,
    offsetWidth: 756,
    offsetHeight: 1344,
    clientWidth: 756,
    clientHeight: 1344,
    children,
    classList: {
      add: (...c) => c.forEach((x) => classes.add(x)),
      remove: (...c) => c.forEach((x) => classes.delete(x)),
      toggle: (c, force) => {
        if (force === undefined) {
          if (classes.has(c)) classes.delete(c); else classes.add(c);
        } else if (force) classes.add(c); else classes.delete(c);
      },
      contains: (c) => classes.has(c),
    },
    addEventListener: () => {},
    removeEventListener: () => {},
    appendChild: (c) => { children.push(c); return c; },
    removeChild: () => {},
    remove: () => {},
    querySelector: () => makeEl('q'),
    querySelectorAll: () => [],
    closest: () => null,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 756, height: 1344, right: 756, bottom: 1344 }),
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => attrs.get(k) ?? null,
    getContext: () => ({
      save() {}, restore() {}, translate() {}, scale() {}, rotate() {},
      clearRect() {}, fillRect() {}, strokeRect() {}, beginPath() {}, closePath() {},
      moveTo() {}, lineTo() {}, arc() {}, ellipse() {}, roundRect() {},
      fill() {}, stroke() {}, clip() {}, drawImage() {}, fillText() {}, strokeText() {},
      measureText: (t) => ({ width: String(t || '').length * 8 }),
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
      setTransform() {}, resetTransform() {}, setLineDash() {},
    }),
    focus() {},
    blur() {},
    scrollIntoView() {},
  };
  return el;
}

const elCache = new Map();
const getEl = (id) => {
  if (!elCache.has(id)) elCache.set(id, makeEl(id));
  return elCache.get(id);
};

globalThis.window = globalThis;
globalThis.innerWidth = 430;
globalThis.innerHeight = 932;
globalThis.devicePixelRatio = 1;
globalThis.addEventListener = () => {};
globalThis.removeEventListener = () => {};
globalThis.requestAnimationFrame = () => 1;
globalThis.cancelAnimationFrame = () => {};
globalThis.location = { href: 'http://localhost/', search: '', hash: '', reload() {} };
Object.defineProperty(globalThis, 'localStorage', {
  value: {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  },
  configurable: true,
  writable: true,
});
Object.defineProperty(globalThis, 'navigator', { value: { userAgent: 'QA-Probe', serviceWorker: { register: () => Promise.resolve() } }, configurable: true, writable: true });
globalThis.document = {
  getElementById: getEl,
  querySelector: () => makeEl('qs'),
  querySelectorAll: () => [],
  createElement: (tag) => { const e = makeEl(tag); e.tagName = String(tag).toUpperCase(); return e; },
  body: makeEl('body'),
  documentElement: makeEl('html'),
  addEventListener: () => {},
};
globalThis.Image = class MockImage {
  constructor() { this.complete = true; this.naturalWidth = 128; this.naturalHeight = 128; }
  set src(v) { this._src = v; if (this.onload) setTimeout(() => this.onload(), 0); }
  get src() { return this._src; }
};
globalThis.AudioContext = class MockAudioCtx {
  constructor() { this.state = 'running'; this.currentTime = 0; this.destination = {}; }
  resume() { return Promise.resolve(); }
  createGain() { return { gain: { value: 1, setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {} }, connect() {} }; }
  createOscillator() { return { type: 'sine', frequency: { value: 440, setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, start() {}, stop() {} }; }
};
globalThis.fetch = () => Promise.resolve({ ok: true, json: () => Promise.resolve({}), text: () => Promise.resolve('') });

const uncaught = [];
process.on('uncaughtException', (e) => uncaught.push(String(e?.stack || e)));
process.on('unhandledRejection', (e) => uncaught.push(String(e?.stack || e)));

await import('../src/main.js');
await new Promise((r) => setTimeout(r, 950));

const sectBtnText = getEl('btn-sect')?.textContent || getEl('btn-sect')?.innerHTML || '';
const sectDrawerOpen = !getEl('sect-drawer')?.classList.contains('hidden');
const hudSummary = {
  mode,
  uncaughtCount: uncaught.length,
  uncaught,
  sectBtnText: String(sectBtnText).slice(0, 80),
  sectDrawerOpen,
};
console.log(JSON.stringify(hudSummary));
if (uncaught.length > 0) process.exit(1);
process.exit(0);
