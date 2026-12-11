'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../js/modules/character-sheet-model');
const make=()=>M.normalize({build:{edition:'2014',classId:'fighter',race:'human',scoreMode:'base'},abilities:{str:14,dex:10,con:12,int:10,wis:10,cha:10},hpMax:30,hpCurrent:7,hpTemp:3});
const sum=row=>['entered','origin','level','feats','classFeatures','magic','items','minimum'].reduce((n,key)=>n+row[key],0);
test('ability components reconcile with shared totals, limited level entries, saves, checks, AC and HP',()=>{
 const data=make();data.build.abilityAdjustments.str.level=2;data.build.abilityAdjustments.con.level=2;data.build.abilityAdjustments.dex.magic=2;
 const before=JSON.stringify(data),r=M.derive(data,4);assert.equal(r.scores.str,17);assert.equal(r.scores.con,15);assert.equal(r.skills.athletics,3);assert.equal(r.saves.con,4);assert.equal(r.hpMax,34);assert.equal(r.ac,11);assert.equal(data.hpCurrent,7);assert.equal(data.hpTemp,3);
 for(const row of Object.values(r.abilityComponents)){assert.equal(sum(row),row.total);assert.equal(row.modifier,M.mod(row.total));}assert.equal(JSON.stringify(data),before);assert.deepEqual(M.derive(data,4).abilityComponents,r.abilityComponents);
 data.abilities.str=19;assert.equal(M.derive(data,4).abilityComponents.str.level,0);data.abilities.str=18;assert.equal(M.derive(data,4).abilityComponents.str.level,1);
});
test('magic adjustment is bounded before item floors; a manual minimum raises without lowering or stacking',()=>{
 const data=make();Object.assign(data.build.abilityAdjustments.str,{level:2,magic:2,minimum:19});let r=M.derive(data,4);assert.equal(r.scores.str,19);assert.equal(r.abilityComponents.str.minimum,0);
 data.build.abilityAdjustments.str.minimum=21;r=M.derive(data,4);assert.equal(r.scores.str,21);assert.equal(r.abilityComponents.str.minimum,2);
 data.equipmentState.loadout=[{id:'belt',equipped:true,attuned:true}];const loot=[{id:'belt',quantity:1,item:{name:'Belt of Hill Giant Strength'}}];r=M.derive(data,4,loot);assert.equal(r.scores.str,21);assert.equal(r.abilityComponents.str.items,2);assert.equal(r.abilityComponents.str.minimum,0);
 data.build.abilityAdjustments.str.magic=-30;r=M.derive(data,4,loot);assert.equal(r.abilityComponents.str.magic,-16);assert.equal(r.scores.str,21);assert.equal(sum(r.abilityComponents.str),21);
 data.equipmentState.loadout=[];data.build.abilityAdjustments.str.minimum=0;r=M.derive(data,4);assert.equal(r.scores.str,1);assert.equal(r.mods.str,-5);
 data.build.abilityAdjustments.str.magic=30;r=M.derive(data,4);assert.equal(r.scores.str,30);assert.equal(sum(r.abilityComponents.str),30);
});
test('origin edition, feat increases and actual class capstones remain separate components',()=>{
 const data=make();data.build.edition='2024';data.build.background='acolyte-2024';data.build.backgroundAbilities=['int','wis'];data.build.classId='barbarian';data.adobe={classLevels:[{classId:'barbarian',level:20}]};data.abilities.str=20;let r=M.derive(data,20);assert.equal(r.abilityComponents.str.origin,0);assert.equal(r.abilityComponents.int.origin,2);assert.equal(r.abilityComponents.str.classFeatures,4);assert.equal(r.scores.str,24);
 data.adobe.classLevels=[{classId:'barbarian',level:19},{classId:'fighter',level:1}];assert.equal(M.derive(data,20).abilityComponents.str.classFeatures,0);
 const [feat]=Object.entries(require('../js/modules/character-feat-rules').definitions).find(([,d])=>d.name==='Resilient'&&d.edition==='2014');
 // Ability increases use the same feat report that powers the sheet, not a second implementation.
 data.rulesChoices.feats=[feat];data.rulesChoices.effects[feat]={abilities:['con']};r=M.derive(data,20);assert.equal(r.abilityComponents.con.feats,1);assert.equal(sum(r.abilityComponents.con),r.scores.con);
});
test('final totals preserve manual entries as inactive references and never double add HP or scores',()=>{
 const data=make();data.build.scoreMode='total';Object.assign(data.build.abilityAdjustments.con,{level:2,magic:4,minimum:25});const r=M.derive(data,4);assert.equal(r.scores.con,12);assert.equal(r.hpMax,30);assert.equal(r.abilityComponents.con.automatic,false);for(const field of ['origin','level','feats','classFeatures','magic','minimum'])assert.equal(r.abilityComponents.con[field],0);assert.equal(M.normalize(data).build.abilityAdjustments.con.minimum,25);
});
test('normalization rejects malformed manual components and preserves bounded numeric save/import values',()=>{
 const data=make();data.build.abilityAdjustments={str:{level:Infinity,magic:'30',minimum:null},dex:{level:-2,magic:-100,minimum:100},con:{level:21.9,magic:1.9,minimum:18.9},unknown:{level:20}};
 const normalized=M.normalize(data);assert.deepEqual(normalized.build.abilityAdjustments.str,{level:0,magic:0,minimum:0});assert.deepEqual(normalized.build.abilityAdjustments.dex,{level:0,magic:-30,minimum:30});assert.deepEqual(normalized.build.abilityAdjustments.con,{level:20,magic:1,minimum:18});assert.equal(Object.keys(normalized.build.abilityAdjustments).length,6);assert.deepEqual(M.normalize(normalized).build,normalized.build);assert.deepEqual(M.derive(JSON.parse(JSON.stringify(normalized)),4).scores,M.derive(normalized,4).scores);
});

test('negative Constitution adjustments cannot produce a negative maximum HP or alter current/temp HP',()=>{
 const data=make();data.hpMax=10;data.build.abilityAdjustments.con.magic=-30;const r=M.derive(data,4);assert.equal(r.scores.con,1);assert.equal(r.hpMax,0);assert.equal(data.hpCurrent,7);assert.equal(data.hpTemp,3);assert.equal(data.hpMax,10);
});
