/** Presentation only, in seconds. Supports both 6-pose (3x2) and 12-pose (4x3) atlases with smooth easing. */
export function resolvePoseFrame(state, poseInfo, time, phase = 0, is12 = false, unit = null) {
  const stunned = Boolean(unit?.statusEffects?.some((e) => e.remaining > 0 && e.type === 'stun'));
  if (!is12) {
    if (poseInfo) {
      if (poseInfo.kind === 'dodge') return 1;
      if (poseInfo.kind === 'block') return 0;
      if (poseInfo.kind === 'stun') return 4;
      return poseInfo.frame;
    }
    if (stunned) return 4;
    if (state === 'MOVE') return 1;
    if (state === 'ULTIMATE') return 3;
    if (state === 'ATTACK') return 2;
    return 0;
  }
  if (poseInfo) {
    const p = poseInfo.duration > 0 ? Math.min(1, Math.max(0, 1 - poseInfo.life / poseInfo.duration)) : 0.5;
    if (poseInfo.kind === 'dead') return 11;
    if (poseInfo.kind === 'hurt' || poseInfo.kind === 'stun') return 10;
    if (poseInfo.kind === 'dodge') return 2;
    if (poseInfo.kind === 'block') return 9;
    if (poseInfo.kind === 'ult' || poseInfo.frame === 3) return p < 0.42 ? 7 : 8;
    if (poseInfo.kind === 'attack' || poseInfo.frame === 2) return p < 0.25 ? 4 : p < 0.7 ? 5 : 6;
    if (poseInfo.frame === 4) return 10;
    if (poseInfo.frame === 5) return 11;
  }
  if (stunned) return 10;
  if (state === 'MOVE') return Math.floor((time * 7 + phase) % 2) === 0 ? 2 : 3;
  if (state === 'ULTIMATE') return Math.sin(time * 9 + phase) >= 0 ? 7 : 8;
  if (state === 'ATTACK') {
    const c = (time * 6 + phase) % 3;
    return c < 0.9 ? 4 : c < 2.1 ? 5 : 6;
  }
  if (unit?.shield > 0 && state === 'IDLE') return 9;
  return Math.sin(time * 2.4 + phase) >= 0 ? 0 : 1;
}

export function fighterMotion(frame, time, phase = 0, reduced = false, progress = null, is12 = false, kindOverride = null) {
  if (reduced) return { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };
  const fallen = is12 ? frame === 11 : frame === 5;
  if (fallen) return { x: 0, y: 0, rotation: 0, scaleX: 1, scaleY: 1 };

  const wave = Math.sin(time * 2.8 + phase);
  const beat = Math.sin(time * 13 + phase);
  const pose = {
    x: 0,
    y: wave * 1.1,
    rotation: wave * 0.008,
    scaleX: 1 - wave * 0.01,
    scaleY: 1 + wave * 0.014
  };

  const kind = kindOverride || (!is12
    ? (frame === 1 ? 'move' : frame === 2 ? 'attack' : frame === 3 ? 'ult' : frame === 4 ? 'hurt' : 'idle')
    : (frame === 2 || frame === 3 ? 'move'
      : frame >= 4 && frame <= 6 ? 'attack'
      : frame === 7 || frame === 8 ? 'ult'
      : frame === 9 ? 'guard'
      : frame === 10 ? 'hurt' : 'idle'));

  if (kind === 'move') {
    const stride = Math.abs(Math.sin(time * 11.5 + phase));
    const amp = is12 ? 1 : 1.35; // Extra springy procedural bob/lean for 6-pose fighters
    Object.assign(pose, {
      x: Math.sin(time * 11.5 + phase) * 2.6 * amp,
      y: -stride * 4.8 * amp,
      rotation: (0.05 + beat * 0.03) * amp,
      scaleX: 1 + stride * 0.034 * amp,
      scaleY: 1 - stride * 0.026 * amp
    });
  } else if (kind === 'attack') {
    const p = progress ?? Math.max(0, Math.sin(time * 15 + phase));
    // Smooth anticipation (-x) -> crisp lunge (+x) -> recovery
    const lunge = p < 0.25 ? -(p / 0.25) * 4 : p < 0.65 ? ((p - 0.25) / 0.4) * 12 : (1 - (p - 0.65) / 0.35) * 12;
    const squash = p >= 0.25 && p < 0.65 ? 0.055 : -0.02;
    Object.assign(pose, {
      x: lunge,
      y: -Math.max(0, lunge) * 0.18,
      rotation: lunge * 0.0065,
      scaleX: 1 + squash,
      scaleY: 1 - squash * 0.65
    });
  } else if (kind === 'ult') {
    const pulse = Math.sin(time * 10 + phase);
    const burst = progress !== null && progress >= 0.42 ? Math.sin(((progress - 0.42) / 0.58) * Math.PI) : 0;
    Object.assign(pose, {
      x: burst * 10,
      y: -3.5 - pulse * 2.5 - burst * 3,
      rotation: pulse * 0.025 + burst * 0.04,
      scaleX: 1 + 0.025 + pulse * 0.02 + burst * 0.05,
      scaleY: 1 + 0.025 - pulse * 0.015 + burst * 0.03
    });
  } else if (kind === 'guard') {
    Object.assign(pose, {
      x: -1.5,
      y: 0.8 + wave * 0.5,
      rotation: -0.025,
      scaleX: 1.02,
      scaleY: 0.98
    });
  } else if (kind === 'dodge') {
    const p = progress ?? 0.5;
    const evade = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);
    Object.assign(pose, {
      x: -16 * evade,
      y: -5 * evade,
      rotation: -0.11 * evade,
      scaleX: 1 - 0.06 * evade,
      scaleY: 1 + 0.05 * evade
    });
  } else if (kind === 'block') {
    const p = progress ?? 0.5;
    const impact = Math.sin(Math.min(1, Math.max(0, p)) * Math.PI);
    Object.assign(pose, {
      x: -5.5 * impact,
      y: 2.2 * impact,
      rotation: -0.04 * impact,
      scaleX: 1 + 0.055 * impact,
      scaleY: 1 - 0.05 * impact
    });
  } else if (kind === 'stun') {
    const sway = Math.sin(time * 8.5 + phase);
    Object.assign(pose, {
      x: sway * 3.8,
      y: 2.4 + Math.abs(sway) * 1.6,
      rotation: sway * 0.085,
      scaleX: 1.02 - Math.abs(sway) * 0.03,
      scaleY: 0.96 + Math.abs(sway) * 0.02
    });
  } else if (kind === 'hurt') {
    const recoil = progress !== null ? Math.sin(progress * Math.PI) : Math.abs(beat);
    Object.assign(pose, {
      x: -4.5 * recoil + beat * 2.2,
      y: -1.2 * recoil,
      rotation: -0.075 * recoil,
      scaleX: 0.95,
      scaleY: 1.04
    });
  }
  return pose;
}
