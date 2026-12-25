/**
 * Interactive Circular Wuxia Fortune Wheel (SVG + GPU CSS rotation)
 * Used for both Character Gacha (5 tiers) and Equipment Gacha (4 rarities).
 */

const SVG_NS = 'http://www.w3.org/2000/svg';

function svgEl(tag, attrs = {}) {
  const e = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  return e;
}

export const HERO_WHEEL_SEGMENTS = [
  { key: 5, label: 'Bậc 5 · Kim', short: 'THẦN 5★', color: '#d97706', accent: '#fef3c7' },
  { key: 1, label: 'Bậc 1 · Xám', short: 'PHÀM 1★', color: '#475569', accent: '#e2e8f0' },
  { key: 3, label: 'Bậc 3 · Lam', short: 'KỲ TÀI 3★', color: '#2563eb', accent: '#dbeafe' },
  { key: 2, label: 'Bậc 2 · Lục', short: 'TINH 2★', color: '#059669', accent: '#d1fae5' },
  { key: 4, label: 'Bậc 4 · Tím', short: 'TUYỆT 4★', color: '#7c3aed', accent: '#ede9fe' },
  { key: 1, label: 'Bậc 1 · Xám', short: 'PHÀM 1★', color: '#334155', accent: '#e2e8f0' },
  { key: 2, label: 'Bậc 2 · Lục', short: 'TINH 2★', color: '#047857', accent: '#d1fae5' },
  { key: 3, label: 'Bậc 3 · Lam', short: 'KỲ TÀI 3★', color: '#1d4ed8', accent: '#dbeafe' }
];

export const EQUIP_WHEEL_SEGMENTS = [
  { key: 'exceptional', label: 'Trác việt', short: 'TRÁC VIỆT', color: '#d97706', accent: '#fef3c7' },
  { key: 'common', label: 'Thường', short: 'THƯỜNG', color: '#475569', accent: '#e2e8f0' },
  { key: 'rare', label: 'Hiếm', short: 'HIẾM', color: '#059669', accent: '#d1fae5' },
  { key: 'excellent', label: 'Xuất sắc', short: 'XUẤT SẮC', color: '#7c3aed', accent: '#ede9fe' },
  { key: 'common', label: 'Thường', short: 'THƯỜNG', color: '#334155', accent: '#e2e8f0' },
  { key: 'rare', label: 'Hiếm', short: 'HIẾM', color: '#047857', accent: '#d1fae5' },
  { key: 'excellent', label: 'Xuất sắc', short: 'XUẤT SẮC', color: '#6d28d9', accent: '#ede9fe' },
  { key: 'rare', label: 'Hiếm', short: 'HIẾM', color: '#10b981', accent: '#d1fae5' }
];

/**
 * Compute target absolute rotation angle so the top pointer (12 o'clock / -90deg)
 * lands cleanly inside a slice matching `targetKey`.
 */
export function computeWheelTargetAngle(currentAngle, segments, targetKey) {
  const count = segments.length;
  const sliceDeg = 360 / count;
  const matching = [];
  segments.forEach((seg, idx) => {
    if (seg.key === targetKey) matching.push(idx);
  });
  const chosenIdx = matching.length
    ? matching[Math.floor(Math.random() * matching.length)]
    : 0;
  // Slice i spans [i * sliceDeg, (i + 1) * sliceDeg] clockwise from 12 o'clock in SVG.
  // Rotating the disc clockwise by R brings angle A to (A + R) mod 360.
  // To place the center of slice chosenIdx at 0deg (12 o'clock), we want:
  // (chosenIdx + 0.5) * sliceDeg + R ≡ 0 (mod 360)  =>  R ≡ 360 - (chosenIdx + 0.5) * sliceDeg
  const jitter = (Math.random() - 0.5) * (sliceDeg * 0.45);
  const desiredMod = (((360 - (chosenIdx + 0.5) * sliceDeg + jitter) % 360) + 360) % 360;
  const baseTurns = Math.floor(currentAngle / 360) * 360;
  const extraSpins = 5 * 360; // 5 full dramatic rotations
  let next = baseTurns + extraSpins + desiredMod;
  if (next <= currentAngle + 3 * 360) next += 360;
  return next;
}

/**
 * Builds the interactive circular SVG wheel DOM element.
 */
export function createWuxiaWheel({
  id,
  segments,
  emblemText,
  angle = 0,
  spinning = false,
  highlightLabel = '',
  onCenterClick = null,
  centerDisabled = false
}) {
  const stage = document.createElement('div');
  stage.className = 'wuxia-wheel-stage';
  stage.dataset.wheelId = id;
  if (spinning) stage.classList.add('is-spinning');

  // Top pointer needle
  const pointer = document.createElement('div');
  pointer.className = 'wuxia-wheel-pointer';
  pointer.setAttribute('aria-hidden', 'true');
  stage.append(pointer);

  // Outer ornate frame + rotating disc
  const frame = document.createElement('div');
  frame.className = 'wuxia-wheel-frame';

  const disc = document.createElement('div');
  disc.className = 'wuxia-wheel-disc';
  disc.style.transform = `rotate(${angle.toFixed(2)}deg)`;

  const size = 280;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = 132;
  const rText = 88;
  const sliceDeg = 360 / segments.length;

  const svg = svgEl('svg', {
    viewBox: `0 0 ${size} ${size}`,
    class: 'wuxia-wheel-svg',
    role: 'img',
    'aria-label': `Vòng quay ${emblemText}`
  });

  // Painted Vietnamese lacquerware fortune wheel disc (v9.1.0)
  const discImg = document.createElement('img');
  discImg.src = 'assets/images/v910/fortune_wheel_disc.webp';
  discImg.alt = '';
  discImg.className = 'v910-wheel-disc-img';
  discImg.setAttribute('aria-hidden', 'true');
  disc.append(discImg);

  segments.forEach((seg, i) => {
    const startDeg = i * sliceDeg - 90;
    const endDeg = (i + 1) * sliceDeg - 90;
    const startRad = (startDeg * Math.PI) / 180;
    const endRad = (endDeg * Math.PI) / 180;
    const x1 = cx + rOuter * Math.cos(startRad);
    const y1 = cy + rOuter * Math.sin(startRad);
    const x2 = cx + rOuter * Math.cos(endRad);
    const y2 = cy + rOuter * Math.sin(endRad);

    const pathD = [
      `M ${cx} ${cy}`,
      `L ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      'Z'
    ].join(' ');

    svg.append(
      svgEl('path', {
        d: pathD,
        fill: 'transparent',
        stroke: 'rgba(254, 243, 199, 0.22)',
        'stroke-width': 1
      })
    );

    // Label along slice bisector
    const midDeg = (i + 0.5) * sliceDeg - 90;
    const midRad = (midDeg * Math.PI) / 180;
    const tx = cx + rText * Math.cos(midRad);
    const ty = cy + rText * Math.sin(midRad);
    const textRot = midDeg + 90;

    const label = svgEl('text', {
      x: tx.toFixed(1),
      y: ty.toFixed(1),
      fill: '#fff7e6',
      stroke: 'rgba(24, 12, 6, 0.85)',
      'stroke-width': '2.4',
      'paint-order': 'stroke',
      'font-size': '10.5',
      'font-weight': '800',
      'text-anchor': 'middle',
      'dominant-baseline': 'middle',
      transform: `rotate(${textRot.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})`
    });
    label.textContent = seg.short;
    svg.append(label);

    // Rim jewel stud at boundary
    const sx = cx + (rOuter + 1) * Math.cos(startRad);
    const sy = cy + (rOuter + 1) * Math.sin(startRad);
    svg.append(
      svgEl('circle', {
        cx: sx.toFixed(1),
        cy: sy.toFixed(1),
        r: 3.2,
        fill: '#fde68a',
        stroke: '#92400e',
        'stroke-width': 1
      })
    );
  });

  // Inner ring handled by painted jade lotus hub in fortune_wheel_disc.webp

  disc.append(svg);
  frame.append(disc);

  // Center medallion button (quick 1-pull trigger)
  const centerBtn = document.createElement('button');
  centerBtn.type = 'button';
  centerBtn.className = 'wuxia-wheel-center';
  centerBtn.disabled = centerDisabled || spinning;
  centerBtn.innerHTML = `<span>${emblemText}</span><small>${spinning ? 'Đang quay' : 'Quay 1'}</small>`;
  if (onCenterClick) centerBtn.addEventListener('click', onCenterClick);
  frame.append(centerBtn);

  stage.append(frame);

  const badge = document.createElement('p');
  badge.className = 'wuxia-wheel-status';
  badge.textContent = highlightLabel || 'Chạm tâm vòng hoặc nút bên dưới để khai vận';
  stage.append(badge);

  return { stage, disc, centerBtn, badge };
}
