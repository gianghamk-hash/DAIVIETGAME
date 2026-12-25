import {formationRole,ROLE_TAGS,combatRole,COMBAT_ROLE_TAGS} from '../data/RoleTags.js';
export function roleTag(unit) {
  const tag=document.createElement('span'),role=formationRole(unit);
  tag.className='unit-role-tag';
  if(!role){tag.hidden=true;return tag;}
  const arch=combatRole(unit),info=COMBAT_ROLE_TAGS[arch]??ROLE_TAGS[role];
  tag.dataset.role=role;tag.dataset.archetype=arch;
  tag.textContent=info.label;
  tag.title=`${info.label} (${ROLE_TAGS[role].label}): ${info.hint}`;
  tag.setAttribute('aria-label','Vai trò: '+info.label);
  return tag;
}
