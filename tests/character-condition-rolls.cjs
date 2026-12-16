'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../js/modules/character-sheet-model'),S=require('../js/modules/character-spellcasting'),T=require('../js/modules/character-tool-checks');
const make=(edition,level=4)=>{const d=M.normalize({build:{edition,classId:'wizard',race:edition==='2024'?'human-2024':'human',scoreMode:'final'},abilities:{str:14,dex:14,con:12,int:16,wis:12,cha:10},spellAbility:'int',attacks:[{id:'one',name:'Custom weapon',ability:'str',proficient:true,damage:'1d6+2'}],actions:[{id:'spell-test',name:'Spell attack',kind:'spell',ability:'int',damage:'1d10'}]});d.adobe={classLevels:[{classId:'wizard',level}]};return d;};
test('2024 Exhaustion affects every displayed D20 total once across levels without altering ability modifiers, DCs, damage or private resources',()=>{
 for(const level of [1,4,5,9,13,17,20])for(let severity=0;severity<=6;severity++){
  const d=make('2024',level),base=M.derive(d,level),original=JSON.stringify(d);d.conditions='Exhaustion '+severity;const before=JSON.stringify(d),r=M.derive(d,level),penalty=severity?-2*severity:0;
  assert.equal(r.conditionRolls.d20Penalty,penalty);for(const key of Object.keys(base.skills))assert.equal(r.skills[key],base.skills[key]+penalty);for(const key of Object.keys(base.saves))assert.equal(r.saves[key],base.saves[key]+penalty);
  for(const key of ['initiative','spellAttack','deathSaveBonus'])assert.equal(r[key],base[key]+penalty,key);assert.deepEqual(r.mods,base.mods);assert.equal(r.spellDC,base.spellDC);assert.equal(r.passive,base.passive);assert.equal(r.attacks[0],base.attacks[0]+penalty);assert.equal(r.manualAttacks[0].attack,base.manualAttacks[0].attack+penalty);assert.equal(r.manualAttacks[0].damage,base.manualAttacks[0].damage);
  for(let i=0;i<base.actions.length;i++){if(base.actions[i].dc||!Number.isFinite(base.actions[i].attack))continue;assert.equal(r.actions[i].attack,base.actions[i].attack+penalty);assert.equal(r.actions[i].damage,base.actions[i].damage);}
  assert.equal(JSON.stringify(d),before);d.conditions='';assert.equal(JSON.stringify(d),original);assert.equal(M.derive(d,level).spellAttack,base.spellAttack);
 }
});
test('2014 keeps its condition table and inactive, duplicate or unlevelled annotations never add repeated 2024 penalties',()=>{
 const old=make('2014'),base=M.derive(old,4);old.conditions='Exhaustion 3';const r=M.derive(old,4);assert.equal(r.spellAttack,base.spellAttack);assert.equal(r.skills.perception,base.skills.perception);
 const d=make('2024');for(const condition of ['Exhaustion','Exhaustion 99','Exhaustion 2 (ended)','Exhaustion 3 (immune)','Not exhausted']){d.conditions=condition;assert.equal(M.derive(d,4).conditionRolls.d20Penalty,0,condition);}
 d.conditions='Exhaustion 1; Exhaustion (2)';assert.equal(M.derive(d,4).conditionRolls.d20Penalty,-4);
});
test('per-caster class/race/feat attacks and tool totals include Exhaustion once while save DCs and PB dice stay unchanged',()=>{
 const d=make('2024');d.adobe.proficiencyDice=true;const base=M.derive(d,4),p={classId:'wizard',ability:'int'},before=S.castingStats(p,base,d);d.conditions='Exhaustion 2';const r=M.derive(d,4),after=S.castingStats(p,r,d);assert.equal(after.attack,before.attack-4);assert.equal(after.dc,before.dc);assert.equal(r.proficiencyDisplay,base.proficiencyDisplay);
 for(const classId of ['wizard','race','feat-magic-initiate']){const profile={classId,ability:'int'};assert.equal(S.castingStats(profile,r,d).attack,S.castingStats(profile,base,d).attack-4);}
 const tool={name:'Repair (Dex)',rank:1,bonus:2},a=T.project(tool,base),b=T.project(tool,r);assert.equal(b.total,a.total-4);assert.equal(b.modifier,a.modifier);assert.equal(b.conditionPenalty,-4);assert.match(T.describe(b),/Exhaustion -4 included/);
});

test('native attack previews and recalculated weapon, unarmed and spell rows agree after derivation without double penalties',()=>{
 const C=require('../js/modules/character-catalog'),A=require('../js/modules/character-actions');C.set(require('../data/rules/catalog.json'));
 const bolt=C.rawData.spells.find(s=>s.name==='Fire Bolt'&&s.edition==='2024'),save=C.rawData.spells.find(s=>s.name==='Sacred Flame'&&s.edition==='2024'),d=make('2024');
 d.spells=[bolt,save].map(s=>({...C.spellRow(s),classId:'additional'}));d.actions=[{kind:'weapon',ref:'dagger'},{kind:'unarmed'},{kind:'spell',ref:bolt.id+'::additional'},{kind:'spell',ref:save.id+'::additional'}];
 const base=M.derive(d,4);d.conditions='Exhaustion 2';const r=M.derive(d,4);
 for(let i=0;i<d.actions.length;i++){const preview=A.resolve(d.actions[i],d,4,r,[],C.data.spells);assert.equal(preview.hit,r.actions[i].hit,'preview '+i);if(i<3)assert.equal(Number(r.actions[i].hit),Number(base.actions[i].hit)-4);else assert.equal(r.actions[i].hit,base.actions[i].hit);assert.equal(r.actions[i].damage,base.actions[i].damage);}
});

test('active 2024 Wild Shape retains the character condition on form D20 rolls without changing printed beast damage or passive scores',()=>{
 const W=require('../js/modules/character-wild-shape');W.setCatalogue(require('../data/rules/wild-shapes-v1.json'));const d=make('2024');d.build.classId='druid';d.adobe.classLevels=[{classId:'druid',level:4}];d.hpCurrent=20;d.hpMax=35;assert.equal(W.setKnown(d,0,'srd-2024-wolf',4),true);assert.equal(W.assume(d,'srd-2024-wolf',{level:4}),true);
 const base=W.profile(d,{level:4});d.conditions='Exhaustion 2';const snapshot=JSON.stringify(d),r=W.profile(d,{level:4});for(const key of Object.keys(base.saves))assert.equal(r.saves[key],base.saves[key]-4);for(const key of Object.keys(base.skills))assert.equal(r.skills[key],base.skills[key]-4);assert.equal(r.initiative,base.initiative-4);assert.equal(r.passive,base.passive);assert.deepEqual(r.mods,base.mods);assert.equal(r.ac,base.ac);
 const bonuses=text=>[...text.matchAll(/Attack(?: Roll)?:\s*([+−-]\d+)/gi)].map(m=>Number(m[1].replace('−','-')));assert.ok(bonuses(base.actions).length);assert.deepEqual(bonuses(r.actions),bonuses(base.actions).map(n=>n-4));assert.deepEqual(r.actions.match(/Hit:[^.]+/g),base.actions.match(/Hit:[^.]+/g));assert.equal(JSON.stringify(d),snapshot);
});
