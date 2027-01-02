'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),P=require('../js/modules/character-paper-combat');
test('paper combat normalizes bounded separate reminders and counters without altering other records',()=>{
 const raw={actions:{action:['A'.repeat(5000),...Array(20).fill('other')],bonus:['Bonus'],reaction:['React']},ammunition:[{name:'Arrows',amount:40,loaded:20},{name:'Bullets',amount:80,loaded:50}]},before=JSON.stringify(raw),data=P.normalize(raw);
 assert.equal(data.actions.action.length,12);assert.equal(data.actions.action[0].length,4000);assert.equal(data.actions.bonus[0],'Bonus');assert.equal(data.actions.reaction[0],'React');assert.equal(data.ammunition.length,2);assert.equal(JSON.stringify(raw),before);
 assert.equal(P.normalize({ammunition:[{name:'constructor',amount:4}]}).ammunition[0].loaded,4);
});
test('action moves cross paper-page boundaries and opposing overflow columns without changing text',()=>{
 let raw=P.normalize();raw.actions.action[5]='Sixth';raw.actions.action[6]='Seventh';const before=JSON.stringify(raw);let next=P.operation(raw,'action',5,'down');assert.equal(next.index,6);assert.equal(next.data.actions.action[6],'Sixth');assert.equal(next.data.actions.action[5],'Seventh');assert.equal(JSON.stringify(raw),before);
 next=P.operation(next.data,'action',6,'opposite');assert.equal(next.index,9);assert.equal(next.data.actions.action[9],'Sixth');
 assert.throws(()=>P.operation(raw,'bonus',6,'opposite'));assert.throws(()=>P.operation(raw,'action',0,'up'));assert.throws(()=>P.operation(raw,'reaction',11,'down'));
});
test('insert stops at the first empty row; full rows reject atomically and deletion follows the source page boundary',()=>{
 const raw=P.normalize();raw.actions.action=['A','B','','D',...Array(8).fill('')];const result=P.operation(raw,'action',0,'insert');assert.deepEqual(result.data.actions.action.slice(0,4),['','A','B','D']);
 const full=P.normalize({actions:{action:Array.from({length:12},(_,i)=>String(i))}}),before=JSON.stringify(full);assert.throws(()=>P.operation(full,'action',0,'insert'),/No empty/);assert.equal(JSON.stringify(full),before);
 raw.actions.action[6]='Overflow';const deleted=P.operation(raw,'action',0,'delete');assert.equal(deleted.data.actions.action[6],'Overflow');assert.equal(deleted.data.actions.action[0],'B');
 const cleared=P.operation(full,'action',2,'clear');assert.equal(cleared.data.actions.action[2],'');assert.equal(cleared.data.actions.action[3],'3');
});
test('ammunition use, undo and reload preserve the total and never refill by resting or reset',()=>{
 let data=P.editAmmo(P.normalize(),0,'name','Arrows');data=P.editAmmo(data,0,'amount',40);
 for(let i=0;i<20;i++)data=P.editAmmo(data,0,'spend');assert.deepEqual(data.ammunition[0],{name:'Arrows',amount:20,loaded:0});
 const before=JSON.stringify(data);assert.throws(()=>P.editAmmo(data,0,'spend'),/Reload/);assert.equal(JSON.stringify(data),before);
 data=P.editAmmo(data,0,'reload');assert.deepEqual(data.ammunition[0],{name:'Arrows',amount:20,loaded:20});data=P.editAmmo(data,0,'spend');data=P.editAmmo(data,0,'undo');assert.deepEqual(data.ammunition[0],{name:'Arrows',amount:20,loaded:20});assert.throws(()=>P.editAmmo(data,0,'undo'),/full/);
 data=P.editAmmo(data,0,'amount',0);assert.throws(()=>P.editAmmo(data,0,'spend'),/No ammunition/);assert.equal(P.editAmmo(data,0,'reload').ammunition[0].amount,0);
});
test('all source ammunition variants expose only their own exact logical positions',()=>{
 for(const [name,icon]of Object.entries(P.ammoTypes)){const row=P.ammoProjection({name,amount:100,loaded:100});assert.equal(row.icon,icon);assert.equal(row.loaded,P.limits[icon]);assert.equal(P.ammoSlots(row).length,row.capacity);for(const [i,slot]of P.ammoSlots(row).entries())assert.equal(P.sourceAmmoSlot(row,slot),i);}
 assert.equal(P.sourceAmmoSlot({name:'Arrows'},'Top.Axe.2'),1);assert.equal(P.sourceAmmoSlot({name:'Handaxes'},'Top.1'),-1);assert.equal(P.sourceAmmoSlot({name:'Spears'},'Base.11'),0);assert.equal(P.sourceAmmoSlot({name:'Bullets'},'Top.1'),-1);
});
test('invalid text, selections and amounts reject without replacing the saved paper data',()=>{
 const raw=P.normalize(),before=JSON.stringify(raw);for(const value of ['',-1,1.1,1000001,'1+2'])assert.throws(()=>P.editAmmo(raw,0,'amount',value));for(const [group,index]of [['constructor',0],['action',-1],['reaction',12]])assert.throws(()=>P.editAction(raw,group,index,'x'));assert.throws(()=>P.editAction(raw,'action',0,'x'.repeat(4001)));assert.equal(JSON.stringify(raw),before);
 const text='<img src=x onerror=alert(1)> Ærlig påmindelse';assert.equal(P.editAction(raw,'reaction',0,text).actions.reaction[0],text);
});

test('second ability DC preferences are bounded and do not change primary casting or combat rows',()=>{const raw=P.normalize(),before=JSON.stringify(raw);let data=P.editDC(raw,'visible',true);data=P.editDC(data,'ability','wis');data=P.editDC(data,'bonus',-2);assert.deepEqual(data.secondaryDC,{visible:true,ability:'wis',bonus:-2});assert.equal(JSON.stringify(raw),before);for(const [key,value]of [['visible','yes'],['ability','constructor'],['bonus',-31],['bonus','1+2'],['bonus',1.5]])assert.throws(()=>P.editDC(data,key,value));assert.deepEqual(P.normalize({secondaryDC:{ability:'no',bonus:500}}).secondaryDC,{visible:false,ability:'int',bonus:30});});

test('hit dice combine actual class pools by die size, cap total level and preserve spent values through multiclass changes',()=>{const hitDieFor=id=>({fighter:10,ranger:10,wizard:6,rogue:8,barbarian:12}[id]),classes=[{classId:'fighter',level:3},{classId:'ranger',level:2},{classId:'wizard',level:2}],raw=P.normalize({hitDiceUsed:{10:4,6:1}});assert.deepEqual(P.hitDice(raw,classes,hitDieFor,7).map(r=>[r.die,r.count,r.used,r.remaining]),[[10,5,4,1],[6,2,1,1]]);assert.equal(P.hitDice(raw,classes,hitDieFor,2)[0].storedUsed,4);assert.equal(P.hitDice(raw,classes,hitDieFor,2)[0].used,2);assert.equal(P.hitDice(raw,classes,hitDieFor,7)[0].used,4);assert.equal(P.hitDice(raw,[{classId:'rogue',level:5}],hitDieFor,5)[0].used,0);assert.equal(raw.hitDiceUsed[10],4);assert.throws(()=>P.setHitDiceUsed(raw,classes,10,6,hitDieFor,7));assert.throws(()=>P.setHitDiceUsed(raw,classes,12,1,hitDieFor,7));assert.equal(P.setHitDiceUsed(raw,classes,10,3,hitDieFor,7).hitDiceUsed[10],3);});

test('Long Rest recovery uses edition rules and an atomic explicit allocation without changing other counters',()=>{const die=id=>id==='fighter'?10:6,classes=[{classId:'fighter',level:3},{classId:'wizard',level:2}],raw=P.normalize({hitDiceUsed:{10:3,6:2},ammunition:[{name:'Arrows',amount:10,loaded:10}]}),before=JSON.stringify(raw);assert.equal(P.hitDiceRecovery(raw,classes,die,5,'2014').budget,2);assert.equal(P.hitDiceRecovery(raw,classes,die,5,'2024').budget,5);assert.throws(()=>P.recoverHitDice(raw,classes,{10:3},die,5,'2014'));assert.throws(()=>P.recoverHitDice(raw,classes,{10:1,6:3},die,5,'2014'));assert.throws(()=>P.recoverHitDice(raw,classes,{constructor:1},die,5,'2024'));assert.equal(JSON.stringify(raw),before);const next=P.recoverHitDice(raw,classes,{10:1,6:1},die,5,'2014');assert.equal(next.hitDiceUsed[10],2);assert.equal(next.hitDiceUsed[6],1);assert.deepEqual(next.ammunition,raw.ammunition);assert.deepEqual(P.recoverHitDice(raw,classes,{10:3,6:2},die,5,'2024').hitDiceUsed,{6:0,8:0,10:0,12:0});assert.equal(P.hitDiceRecovery(P.normalize({hitDiceUsed:{6:1}}),[{classId:'wizard',level:1}],die,1,'2014').budget,1);});
test('Healer actions use the selected feat source, including background grants, with no free HP, dice or kit effects',()=>{
 const M=require('../js/modules/character-sheet-model'),F=require('../js/modules/character-feat-rules'),id=source=>Object.keys(F.definitions).find(k=>F.definitions[k].name==='Healer'&&F.definitions[k].source===source);
 assert.equal(F.healerReminder({name:'Healer',source:'Unknown'}),null);assert.equal(F.healerReminder({name:'Healer',source:'XPHB',personal:true}),null);assert.doesNotMatch(F.healerReminder(F.definitions[id('XPHB')]).detail,/undefined|NaN|Bonus \(\)/);
 for(const source of ['PHB','XPHB'])for(const edition of ['2014','2024']){
  const data=M.normalize({build:{edition,classId:'cleric'},rulesChoices:{feats:[id(source)]},hpCurrent:7,hpTemp:3,coins:{gp:42}}),before=JSON.stringify(data),d=M.derive(data,5),row=P.actionRows(data,d,'action')[0];
  assert.equal(row.manual,false);assert.equal(row.report.def.source,source);assert.equal(P.actionRows(data,d,'reaction').some(row=>row.text.includes('Healer')),false);assert.equal(P.actionRows(data,d,'bonus').some(row=>row.text.includes('Healer')),false);
  if(source==='PHB'){assert.match(row.detail,/1d6 \+ 4 \+ the target’s maximum Hit Dice/);assert.match(row.detail,/Short or Long Rest/);assert.doesNotMatch(row.detail,/Battle Medic|Proficiency Bonus/);}else{assert.match(row.text,/Battle Medic \(Utilize\)/);assert.match(row.detail,/Proficiency Bonus \(3\)/);assert.match(row.detail,/target spends one Hit Die/);assert.match(row.detail,/reroll a 1/);assert.doesNotMatch(row.detail,/1d6 \+ 4/);}
  assert.equal(JSON.stringify(data),before);
 }
 const bg=M.normalize({build:{edition:'2024',classId:'cleric',background:'hermit-2024'}}),derived=M.derive(bg,1);assert.equal(P.featActions(derived).length,1);assert.equal(P.featActions(derived)[0].report.originLabel,'Background');
});
test('automatic Healer reminders preserve manual rows, hide/restore, continuation and full overflow without storing generated text',()=>{
 const M=require('../js/modules/character-sheet-model'),F=require('../js/modules/character-feat-rules'),id=Object.keys(F.definitions).find(k=>F.definitions[k].name==='Healer'&&F.definitions[k].source==='XPHB'),data=M.normalize({build:{edition:'2024',classId:'fighter'},rulesChoices:{feats:[id]}});data.adobe={paperCombat:P.normalize({actions:{action:Array(6).fill('Keep manual')}})};const d=M.derive(data,4),before=JSON.stringify(data),rows=P.actionRows(data,d,'action');assert.equal(rows[0].manual,true);assert.match(rows[6].text,/Healer/);assert.equal(data.adobe.paperCombat.actions.action[6],'');assert.equal(P.featActionOverflow(data,d).length,0);
 const key=rows[6].key;data.adobe.paperCombat=P.hideFeatAction(data.adobe.paperCombat,key);assert.ok(P.actionRows(data,d,'action').every(row=>row.manual));data.adobe.paperCombat=P.restoreFeatActions(data.adobe.paperCombat);assert.equal(JSON.stringify(data),before);
 data.adobe.paperCombat.actions.action=Array(12).fill('Keep all twelve');assert.match(P.describeFeatActions(P.featActionOverflow(data,d)),/Battle Medic/);data.adobe.paperCombat=P.hideFeatAction(data.adobe.paperCombat,key);assert.equal(P.featActionOverflow(data,d).length,0);
 assert.deepEqual(P.normalize({hiddenFeatActions:['feat:x','feat:x','constructor','feat:bad/route']}).hiddenFeatActions,['feat:x']);assert.throws(()=>P.hideFeatAction(data.adobe.paperCombat,'constructor'));
 assert.equal(P.featActions({feats:{reports:[{eligible:false,def:{name:'Healer',source:'XPHB'}}]}}).length,0);assert.equal(P.featActions({feats:{reports:[{eligible:true,warnings:['blocked'],def:{name:'Healer',source:'XPHB'}}]}}).length,0);
});

test('manual paper wording stays separate, saving throw reminders retain automatic text, and clearing restores defaults',()=>{
 const key='Saving Throw advantages / disadvantages',raw=P.normalize({actions:{action:['Keep action']},hitDiceUsed:{6:1}}),before=JSON.stringify(raw);
 let next=P.editText(raw,key,'Poisoned\nAdvantage against giants','Poisoned');
 assert.equal(P.textValue(next,key,'Poisoned'),'Poisoned\nAdvantage against giants');
 assert.equal(P.textValue(next,key,'Exhaustion'),'Exhaustion\nAdvantage against giants');
 next=P.editText(next,'Vision','See in magical darkness','Darkvision 60 ft');
 assert.equal(P.textValue(P.normalize(JSON.parse(JSON.stringify(next))),'Vision','Darkvision 120 ft'),'See in magical darkness');
 next=P.editText(next,'Vision','','Darkvision 120 ft');assert.equal(P.textValue(next,'Vision','Darkvision 120 ft'),'Darkvision 120 ft');
 next=P.editText(next,key,'Exhaustion','Exhaustion');assert.equal(next.textOverrides,undefined);assert.equal(JSON.stringify(next),before);assert.equal(JSON.stringify(raw),before);
 assert.throws(()=>P.editText(raw,'AC','99','10'));assert.throws(()=>P.editText(raw,'Vision','x'.repeat(4001),''));
 assert.deepEqual(P.normalize({textOverrides:{constructor:'bad',Vision:5,AC:'99'}}),P.normalize());
});
