/**
 * Chapter Title Card Banner (v9.8.0):
 * Replaces all long video/canvas cutscenes with a clean, dramatic wuxia title card
 * displayed whenever the player enters a new chapter. Dynamically binds to the
 * active chapter's metadata so any chapter rename, summary edit, or new chapter
 * (Ch 1..21, 21B, 22..28+, or alternate branches) automatically stays in sync:
 *   "Chapter <number>"
 *   "<Chapter Name>"
 *   "<Location / Setting>"
 *   "<Chapter Summary>"
 * Auto-dismisses smoothly after ~3.4s or immediately on tap/click/key.
 */

export function formatChapterNumber(chapter) {
  if (chapter === 21.5 || String(chapter) === '21.5') return '21B';
  return String(chapter ?? 1);
}

export function cleanChapterName(rawTitle = '') {
  return String(rawTitle || '')
    .replace(/^Chương\s+[0-9A-Za-z.]+\s*[·:\-–—]\s*/i, '')
    .replace(/^Chapter\s+[0-9A-Za-z.]+\s*[·:\-–—]\s*/i, '')
    .trim();
}

export function formatChapterSummary(rawSummary = '', maxLen = 180) {
  const clean = String(rawSummary || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen - 1);
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export function formatChapterBannerText(chapter, rawTitle = '', { location = '', chapterSummary = '' } = {}) {
  const num = formatChapterNumber(chapter);
  const title = cleanChapterName(rawTitle);
  const place = String(location || '').trim();
  const summary = formatChapterSummary(chapterSummary);
  return {
    label: `Chapter ${num}`,
    title: title || 'Hồi mở đầu',
    location: place,
    summary
  };
}

export class ChapterBannerUI {
  constructor(sound = null) {
    this.sound = sound;
    this._timer = null;
    this._onDone = null;
    this._active = false;
    this._boundDismiss = () => this.dismiss();
    this._boundKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.dismiss();
      }
    };
  }

  show({ chapter, chapterTitle, location = '', chapterSummary = '', durationMs = 3400, onDone = null } = {}) {
    this.dismiss(true);
    const payload = formatChapterBannerText(chapter, chapterTitle, { location, chapterSummary });
    const modal = typeof document !== 'undefined' ? document.getElementById('chapter-banner-modal') : null;
    if (!modal) {
      onDone?.();
      return { ...payload, shown: false };
    }
    const labelEl = document.getElementById('chapter-banner-number');
    const titleEl = document.getElementById('chapter-banner-title');
    const locationEl = document.getElementById('chapter-banner-location');
    const summaryEl = document.getElementById('chapter-banner-summary');
    if (labelEl) labelEl.textContent = payload.label;
    if (titleEl) titleEl.textContent = payload.title;
    if (locationEl) {
      locationEl.textContent = payload.location;
      locationEl.hidden = !payload.location;
    }
    if (summaryEl) {
      summaryEl.textContent = payload.summary;
      summaryEl.hidden = !payload.summary;
    }

    this._onDone = onDone;
    this._active = true;
    modal.hidden = false;
    modal.classList.remove('is-leaving');
    modal.classList.add('is-visible');
    modal.addEventListener('click', this._boundDismiss, { once: true });
    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', this._boundKey);
    }
    try {
      this.sound?.sfx?.('levelup');
    } catch {
      /* optional audio */
    }
    this._timer = setTimeout(() => this.dismiss(), Math.max(1000, Number(durationMs) || 3400));
    return { ...payload, shown: true };
  }

  dismiss(silent = false) {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
    const modal = typeof document !== 'undefined' ? document.getElementById('chapter-banner-modal') : null;
    if (modal) {
      modal.removeEventListener('click', this._boundDismiss);
      modal.classList.remove('is-visible');
      modal.hidden = true;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('keydown', this._boundKey);
    }
    const cb = this._onDone;
    this._onDone = null;
    const wasActive = this._active;
    this._active = false;
    if (!silent && wasActive && typeof cb === 'function') cb();
  }
}
