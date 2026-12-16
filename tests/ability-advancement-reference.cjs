'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),P=require('../js/modules/character-play-rules'),M=require('../js/modules/character-sheet-model'),C=require('../js/modules/character-class-feature-choices'),catalog=require('../data/rules/catalog.json');
const make=(classId='fighter',edition='2014')=>M.normalize({build:{classId,edition,scoreMode:'total'},abilities:{str:10,dex:14,con:12,int:16,wis:13,cha:8},hpCurrent:7,hpTemp:3,coins:{gp:42}});
const view=(d,level)=>P.abilityReference(d,level,M.derive(d,level).scores,catalog.feats);
test('all thirteen class minimums retain the pinned AND/OR facts under both editions',()=>{
 const facts={artificer:[['int']],barbarian:[['str']],bard:[['cha']],cleric:[['wis']],druid:[['wis']],fighter:[['str'],['dex']],monk:[['dex','wis']],paladin:[['str','cha']],ranger:[['dex','wis']],rogue:[['dex']],sorcerer:[['cha']],warlock:[['cha']],wizard:[['int']]};
 for(const edition of ['2014','2024']){
  const rows=view(make('fighter',edition),5).multiclass;assert.equal(rows.length,13);
  for(const row of rows){assert.deepEqual(row.alternatives.map(all=>all.map(r=>r.ability)),facts[row.classId]);assert.ok(row.alternatives.flat().every(r=>r.minimum===13));assert.equal(row.source,row.classId==='artificer'?'TCE':edition==='2024'?'XPHB':'PHB');}
  assert.equal(rows.find(r=>r.classId==='fighter').meets,true,'DEX alone qualifies for Fighter');assert.equal(rows.find(r=>r.classId==='monk').meets,true);assert.equal(rows.find(r=>r.classId==='paladin').meets,false,'both STR and CHA are required');
 }
});
test('milestones follow class level 1–20 with Fighter/Rogue extras and revised level-19 Boons',()=>{
 const ids=Object.keys(M.abilities);assert.equal(ids.length,6);
 for(const edition of ['2014','2024'])for(const classId of ['artificer','barbarian','bard','cleric','druid','fighter','monk','paladin','ranger','rogue','sorcerer','warlock','wizard'])for(let level=1;level<=20;level++){
  const d=make(classId,edition),r=view(d,level),row=r.milestones[0],expected=[4,8,12,16,19,...classId==='fighter'?[6,14]:classId==='rogue'?[10]:[]].sort((a,b)=>a-b);
  assert.deepEqual(row.milestones.map(m=>m.level),expected);assert.equal(row.total,expected.filter(n=>n<=level).length);assert.equal(row.milestones.filter(m=>m.unlocked).length,row.total);assert.equal(row.milestones.at(-1).kind,edition==='2024'&&classId!=='artificer'?'boon':'asi');
 }
});
test('multiclass capped assignments, duplicate rows and unassigned levels share the existing choice budget',()=>{
 for(const edition of ['2014','2024']){
  const d=make('fighter',edition);d.adobe={classLevels:[{classId:'fighter',level:1},{classId:'wizard',level:3}]};let r=view(d,4);assert.equal(r.budget.total,0);assert.deepEqual(r.milestones.map(m=>[m.classId,m.level]),[['fighter',1],['wizard',3]]);assert.deepEqual(r.multiclass.filter(row=>row.selected).map(row=>row.classId),['fighter','wizard']);
  d.adobe.classLevels=[{classId:'wizard',level:4},{classId:'fighter',level:6}];r=view(d,6);assert.deepEqual(r.milestones.map(m=>m.level),[4,2]);assert.equal(r.budget.total,1);
  d.adobe.classLevels=[{classId:'fighter',level:1},{classId:'fighter',level:19}];r=view(d,20);assert.equal(r.milestones.length,1);assert.equal(r.budget.total,0);
  d.adobe.classLevels=[{classId:'fighter',level:1}];assert.equal(view(d,10).budget.total,0,'unassigned levels do not unlock improvements');
 }
});
test('revised Artificer source changes its level-19 label and invalid saved source is explicit',()=>{
 const d=make('artificer','2024');assert.equal(view(d,19).milestones[0].milestones.at(-1).kind,'asi');assert.equal(C.setArtificerSource(d,'efa'),true);let r=view(d,19);assert.equal(r.milestones[0].source,'EFOTA');assert.equal(r.milestones[0].milestones.at(-1).kind,'boon');assert.equal(r.multiclass.find(row=>row.classId==='artificer').source,'EFOTA');
 d.build.edition='2014';r=view(d,19);assert.equal(r.milestones[0].eligible,false);assert.equal(r.multiclass.some(row=>row.classId==='artificer'),false);
});
test('reference projection does not spend ASIs, rewrite scores, grant feats or mutate stored resources',()=>{
 const d=make();d.advancement.asiSpent=1;d.rulesChoices.grants.__dm={bonusAsis:1,bonusFeats:1,usedAsis:0};d.build.abilityAdjustments.str.level=2;const before=JSON.stringify(d),r=view(d,4);assert.deepEqual(r.budget,P.budget(d,4,catalog.feats));assert.equal(r.budget.normalRemaining,0);assert.equal(r.budget.bonusAsiRemaining,1);assert.equal(JSON.stringify(d),before);
 const missing=P.abilityReference(d,4,{str:NaN,dex:undefined},catalog.feats);assert.equal(missing.multiclass.find(row=>row.classId==='fighter').meets,false);assert.ok(missing.multiclass.find(row=>row.classId==='fighter').alternatives.flat().every(row=>row.score===null));
});
test('manual half proficiency rounds down, never stacks with automatic training, and obeys proficiency dice',()=>{
 for(let level=1;level<=20;level++){
  const d=make(),pb=M.proficiency(level);d.skills.arcana.rank=.5;const normalized=M.normalize(JSON.parse(JSON.stringify(d)));assert.equal(normalized.skills.arcana.rank,.5);assert.equal(M.derive(normalized,level).skills.arcana,3+Math.floor(pb/2));
  d.build.classId='bard';assert.equal(M.derive(d,Math.max(2,level)).skills.arcana,3+Math.floor(M.proficiency(Math.max(2,level))/2));
  d.build.classId='fighter';d.build.classSkills=['arcana'];d.skills.athletics.rank=.5;assert.equal(M.derive(d,level).skills.arcana,3+Math.floor(pb/2),'invalid class skill cannot silently grant training');d.build.classSkills=['athletics'];assert.equal(M.derive(d,level).skills.athletics,pb,'inherited proficiency is higher than half');
  d.adobe={proficiencyDice:true};assert.equal(M.derive(d,level).skills.arcana,3);assert.equal(M.derive(d,level).skills.athletics,0);
 }
});
test('primary guidance lists assigned classes without starting-class score gates or phantom multiclass levels',()=>{
 const facts={artificer:[['int']],barbarian:[['str']],bard:[['cha']],cleric:[['wis']],druid:[['wis']],fighter:[['str'],['dex']],monk:[['dex','wis']],paladin:[['str','cha']],ranger:[['dex','wis']],rogue:[['dex']],sorcerer:[['cha']],warlock:[['cha']],wizard:[['int']]};
 for(const edition of ['2014','2024'])for(const [classId,alternatives]of Object.entries(facts)){
  const d=make(classId,edition);Object.assign(d.abilities,{str:8,dex:8,int:8,wis:8,cha:8});const before=JSON.stringify(d),r=view(d,1);
  assert.deepEqual(r.primary,[{classId,level:1,source:classId==='artificer'?'TCE':edition==='2024'?'XPHB':'PHB',alternatives}]);assert.equal(r.multiclass.find(row=>row.classId===classId).meets,false);assert.equal(JSON.stringify(d),before);
 }
 const d=make();d.adobe={classLevels:[{classId:'fighter',level:2},{classId:'wizard',level:4},{classId:'cleric',level:2}]};assert.deepEqual(view(d,4).primary.map(row=>[row.classId,row.level]),[['fighter',2],['wizard',2]]);
 d.adobe.classLevels=[{classId:'fighter',level:1},{classId:'fighter',level:5},{classId:'unknown',level:1}];assert.deepEqual(view(d,7).primary.map(row=>row.classId),['fighter']);
 const a=make('artificer','2024');C.setArtificerSource(a,'efa');assert.equal(view(a,4).primary[0].source,'EFOTA');a.build.edition='2014';assert.deepEqual(view(a,4).primary,[]);
});
