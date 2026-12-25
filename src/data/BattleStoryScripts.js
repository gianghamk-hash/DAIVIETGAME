import { BATTLE_SCRIPTS_PART1 } from './BattleScriptsPart1.js';
import { BATTLE_SCRIPTS_PART2 } from './BattleScriptsPart2.js';

export const BATTLE_STORY_SCRIPTS = Object.freeze({
  ...BATTLE_SCRIPTS_PART1,
  ...BATTLE_SCRIPTS_PART2,
});

export function battleSetupLines(q) {
  const script = BATTLE_STORY_SCRIPTS[q.id];
  return script ? script.map(line => [...line]) : null;
}
