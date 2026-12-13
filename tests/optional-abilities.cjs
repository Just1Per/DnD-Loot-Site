'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),M=require('../js/modules/character-sheet-model'),R=require('../js/modules/character-rules'),Modifiers=require('../js/modules/character-modifiers'),Tools=require('../js/modules/character-tool-checks');
const make=(optional={},build={})=>M.normalize({build:{edition:'2014',classId:'fighter',scoreMode:'base',optionalAbility:{type:'honor',base:14,...optional},...build},hpMax:30,hpCurrent:7,hpTemp:3});
test('optional ability is disabled by default, retains manual values when hidden and never replaces an ordinary score',()=>{
 const legacy=M.normalize({});assert.equal(legacy.build.optionalAbility.type,'none');const off=M.derive(legacy,4);assert.equal(off.mods.hos,undefined);assert.equal(off.saves.hos,undefined);const data=make({origin:1,feat:1,level:2,magic:1,minimum:22,proficient:true,saveBonus:3}),before=JSON.stringify(data),r=M.derive(data,4);assert.equal(r.optionalAbility.score,22);assert.equal(r.mods.hos,6);assert.equal(r.saves.hos,11);assert.deepEqual(Object.keys(r.scores),['str','dex','con','int','wis','cha']);assert.equal(JSON.stringify(data),before);data.build.optionalAbility.type='none';assert.equal(M.derive(data,4).mods.hos,undefined);assert.equal(M.normalize(data).build.optionalAbility.minimum,22);data.build.optionalAbility.type='sanity';assert.equal(M.derive(data,4).optionalAbility.name,'Sanity');assert.equal(M.derive(data,4).optionalAbility.score,22);
});
test('ordinary bonus caps, penalties, magic minimum, final totals and save roundtrips share bounded arithmetic',()=>{
 const data=make({base:19,origin:3,feat:2,level:2,magic:2});let r=M.derive(data,4);assert.equal(r.optionalAbility.score,22);assert.deepEqual(r.optionalAbility.components,{base:19,origin:1,feat:0,level:0,magic:2,minimum:0});data.build.optionalAbility.magic=-30;assert.equal(M.derive(data,4).optionalAbility.score,1);data.build.optionalAbility.minimum=30;assert.equal(M.derive(data,4).mods.hos,10);data.build.scoreMode='total';assert.equal(M.derive(data,4).optionalAbility.score,19);assert.equal(M.derive(data,4).hpMax,30);assert.deepEqual(M.normalize(JSON.parse(JSON.stringify(data))),data);
});
test('optional point-buy base uses the same 27 points; none preserves the existing six-score budget',()=>{
 const spread={str:14,dex:14,con:14,int:10,wis:10,cha:10};assert.equal(M.pointBuy(spread).spent,27);assert.equal(M.pointBuy(spread,{type:'none',base:15}).spent,27);assert.equal(M.pointBuy(spread,{type:'honor',base:10}).spent,29);assert.equal(M.pointBuy(spread,{type:'sanity',base:8}).valid,true);assert.deepEqual(M.pointBuy(spread,{type:'honor',base:16}).invalid,['hos']);
});
test('universal Monk save training follows actual class levels and edition while manual training stays independent',()=>{
 for(const edition of ['2014','2024'])for(const level of [13,14,20]){const data=make({}, {edition,classId:'monk'}),r=M.derive(data,level);assert.equal(r.optionalAbility.inheritedProficiency,level>=14);assert.equal(r.saves.hos,2+(level>=14?r.pb:0));}
 const data=make({}, {classId:'monk'});data.adobe={classLevels:[{classId:'fighter',level:7},{classId:'monk',level:13}]};assert.equal(M.derive(data,20).optionalAbility.inheritedProficiency,false);data.build.optionalAbility.proficient=true;assert.equal(M.derive(data,20).saves.hos,8);
});
test('Paladin aura, carried/attuned global save bonuses and all-save formulas apply without altering HP or resources',()=>{
 const data=make({proficient:true,saveBonus:1},{classId:'paladin'});data.abilities.cha=16;data.equipmentState.loadout=[{id:'ring',equipped:true,attuned:true}];data.adobe={modifiers:{'save.all':'2','save.hos':'HoS+1'}};const r=M.derive(data,8,[{id:'ring',quantity:1,item:{name:'Ring of Protection'}}]);assert.equal(r.saves.hos,14);assert.equal(data.hpCurrent,7);assert.equal(data.hpTemp,3);assert.equal(data.hpMax,30);
});
test('HoS formulas are bounded, support original-character contexts and become unavailable when the stat is off',()=>{
 const data=make(),r=M.derive(data,4);assert.equal(Modifiers.evaluate('2+HoS+Prof',r),6);assert.equal(Modifiers.evaluate('oHoS',{mods:{str:0},original:r}),2);assert.throws(()=>Modifiers.evaluate('HoS.constructor()',r));data.build.optionalAbility.type='none';assert.throws(()=>Modifiers.evaluate('HoS',M.derive(data,4)),/unavailable/);assert.equal(Modifiers.pathKey('build.optionalAbility.saveBonus',data),'save.hos');assert.equal(Modifiers.validKey('save.hos'),true);
});
test('optional saving throw proficiency dice omit fixed PB exactly once, including inherited training',()=>{
 for(const classId of ['fighter','monk']){const data=make({proficient:classId==='fighter',saveBonus:1},{classId});data.adobe={proficiencyDice:true};const r=M.derive(data,14);assert.equal(r.optionalAbility.save,3);assert.equal(r.optionalAbility.saveDice,'d10');assert.equal(r.optionalAbility.saveProficient,true);}
});
test('custom checks use the current optional modifier, inherited half proficiency and retain an inactive name',()=>{
 const data=make({}, {classId:'bard'}),r=M.derive(data,6),row=Tools.project({name:'Etiquette (HoS)',bonus:1},r);assert.equal(row.ability,'hos');assert.equal(row.total,4);assert.ok(Tools.choices(r).includes('hos'));assert.equal(Tools.edit({name:'Etiquette'},'ability','hos',r).name,'Etiquette (HoS)');data.build.optionalAbility.type='none';assert.equal(Tools.project(row,M.derive(data,6)).total,null);assert.match(Tools.describe(Tools.project(row,M.derive(data,6))),/HOS unavailable/);assert.equal(Tools.choices(M.derive(data,6)).includes('hos'),false);
});
test('malformed imported optional fields normalize safely without activating the variant',()=>{
 const bad=R.optionalAbility({type:'<script>',base:Infinity,origin:'3',feat:100,level:-5,magic:-100,minimum:100,proficient:'true',saveBonus:1000});assert.deepEqual(bad,{type:'none',base:10,origin:0,feat:30,level:0,magic:-30,minimum:30,proficient:false,saveBonus:100});
});
