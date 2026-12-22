// Current schema tests: server rules enforce access, revisions and DM advancement.
// Nested sheet choices are normalized by the core, rather than duplicated in rules.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {initializeTestEnvironment,assertFails,assertSucceeds}=require('@firebase/rules-unit-testing');
const sdk=require('firebase/firestore'),M=require('../js/modules/character-sheet-model');
const {createCharacterSheetStore}=require('../js/modules/character-sheet-store');
const {doc,setDoc,getDoc,getDocs,collection,deleteDoc,updateDoc}=sdk;
(async()=>{
 const env=await initializeTestEnvironment({projectId:'demo-vault-test',firestore:{host:'127.0.0.1',port:8080,rules:fs.readFileSync(path.join(__dirname,'../firestore.rules'),'utf8')}});
 let count=0;const check=async(name,fn)=>{await fn();count++;console.log('PASS',name)};
 try{
 await env.clearFirestore();await env.withSecurityRulesDisabled(async context=>{
  for(const [key,value] of Object.entries({'campaigns/a':{ownerId:'owner',name:'Coast'},'campaigns/a/members/player':{status:'active',role:'player'},'campaigns/a/members/other':{status:'active',role:'player'},'campaigns/a/members/dm':{status:'active',role:'dm'},'campaigns/a/characters/c1':{name:'Arden',class:'Bard',level:5,userId:'player'},'users/admin':{role:['admin']}}))await setDoc(doc(context.firestore(),key),value);
 });
 const users=['owner','dm','player','other','admin','outsider'];
 const db=Object.fromEntries(users.map(uid=>[uid,env.authenticatedContext(uid).firestore()]));
 const stores=Object.fromEntries(users.map(uid=>[uid,createCharacterSheetStore({...sdk,db:db[uid],auth:{currentUser:{uid}}})]));
 const identity={name:'Arden',class:'Bard',level:5};
 const data=M.normalize({notes:'Private notes',build:{race:'fairy-mpmm',scoreMode:'base',asiPattern:'111',flexibleChoices:['dex','con','wis'],raceAbility:'wis',abilityAdjustments:{con:{level:2,magic:1,minimum:19}}}});
 data.rulesChoices.effects['rule-choice-proof']={damageTypes:['cold','lightning'],castingAbility:'wis',spellIds:['Spell-xphb-placeholder'],bookSpells:['Spell-phb-ritual-proof'],spellActive:[true,false],spellClasses:['wizard']};
 const effectSpell=require('../data/rules/catalog.json').spells.find(row=>row.name==='Toll the Dead'&&row.edition==='2024');data.actions=[{kind:'spell',ref:effectSpell.id+'::cleric',effect:'wounded'}];
 data.adobe={classFeatureChoices:{'feat:rule-choice-proof:aux-misty-escape-used':['1'],'feat:rule-choice-proof:misty-escape-active':['active'],'item:wdh:blackstaff-heir':['confirmed'],'species:goblin-mpmm:fury-used':['1'],'species:goblin-mpmm:fury-turn':['1'],'species:goliath-2024:large-form-used':['1'],'species:goliath-2024:large-form-active':['active'],'species:aasimar-2024:revelation-used':['1'],'species:aasimar-2024:revelation-active':['active','wings'],'species:aasimar-2024:revelation-rider-turn':['1'],'species:aasimar-2024:healing-hands-used':['1'],'species:aasimar-2024:healing-hands-last':['self','9','7'],'species:aasimar-mpmm:healing-hands-used':['1'],'species:aasimar-mpmm:healing-hands-last':['form','12','7']}};
 const ItemResources=require('../js/modules/character-item-resources'),powerGear={entries:[{entry:{id:'private-whelm',quantity:1},item:{name:'Whelm',source:'XDMG',edition:'2024'}}]},powerRows=ItemResources.project(data,powerGear);
 for(const row of powerRows)data.adobe.itemResources=ItemResources.initialize(data,powerGear,row.id,1);
 data.adobe.itemResources=ItemResources.change(data,powerGear,powerRows.find(row=>row.definition.power==='shock').id,'spend');
 const expectedPowerCounters=structuredClone(data.adobe.itemResources);
 const originComponent=M.derive(data,5).abilityOverrideInfo.origin;data.build.abilityOverrides.origin={scope:originComponent.scope,values:{...originComponent.suggested,str:2}};
 data.build.optionalAbility={type:'sanity',base:14,origin:1,feat:1,level:2,magic:1,minimum:22,proficient:true,saveBonus:3};
 const payload={campaignId:'a',characterId:'c1',revision:0,data,identity,previousIdentity:identity};
 const ref=uid=>doc(db[uid],'campaigns/a/characterSheets/c1');
 await check('owner can open a missing sheet',async()=>assert.equal((await stores.player.load('a','c1')).revision,0));
 await check('owner saves identity and sheet atomically',async()=>assert.equal(await stores.player.save(payload),1));
 await check('current schema and private choices reload',async()=>{const saved=await stores.player.load('a','c1');assert.equal(saved.schemaVersion,14);assert.deepEqual(saved.data.build.abilityAdjustments.con,{level:2,magic:1,minimum:19});assert.deepEqual(saved.data.build.abilityOverrides.origin,data.build.abilityOverrides.origin);assert.deepEqual(saved.data.build.optionalAbility,data.build.optionalAbility);assert.deepEqual(saved.data.rulesChoices.grants.__adobe.data.classFeatureChoices,{'feat:rule-choice-proof:aux-misty-escape-used':['1'],'feat:rule-choice-proof:misty-escape-active':['active'],'item:wdh:blackstaff-heir':['confirmed'],'species:goblin-mpmm:fury-used':['1'],'species:goblin-mpmm:fury-turn':['1'],'species:goliath-2024:large-form-used':['1'],'species:goliath-2024:large-form-active':['active'],'species:aasimar-2024:revelation-used':['1'],'species:aasimar-2024:revelation-active':['active','wings'],'species:aasimar-2024:revelation-rider-turn':['1'],'species:aasimar-2024:healing-hands-used':['1'],'species:aasimar-2024:healing-hands-last':['self','9','7'],'species:aasimar-mpmm:healing-hands-used':['1'],'species:aasimar-mpmm:healing-hands-last':['form','12','7']});assert.deepEqual(saved.data.rulesChoices.grants.__adobe.data.itemResources,expectedPowerCounters);assert.equal(Object.keys(expectedPowerCounters).length,2);assert.equal(saved.data.notes,'Private notes');assert.equal(saved.data.actions[0].effect,'wounded');assert.equal(saved.data.actions[0].ref,effectSpell.id+'::cleric');assert.deepEqual(saved.data.rulesChoices.effects['rule-choice-proof'].damageTypes,['cold','lightning']);assert.equal(saved.data.rulesChoices.effects['rule-choice-proof'].castingAbility,'wis');assert.equal(saved.data.rulesChoices.effects['rule-choice-proof'].spellIds[0],'Spell-xphb-placeholder');assert.equal(saved.data.rulesChoices.effects['rule-choice-proof'].bookSpells[0],'Spell-phb-ritual-proof');assert.deepEqual(saved.data.rulesChoices.effects['rule-choice-proof'].spellActive.slice(0,2),[true,false]);assert.equal(saved.data.rulesChoices.effects['rule-choice-proof'].spellClasses[0],'wizard');assert.deepEqual(saved.data.build.flexibleChoices,['dex','con','wis']);});
 await check('campaign DM and owner can read the sheet',async()=>{await assertSucceeds(getDoc(ref('dm')));await assertSucceeds(getDoc(ref('owner')));});
 await check('other player, global admin and outsider cannot read',async()=>{for(const uid of ['other','admin','outsider'])await assertFails(getDoc(ref(uid)));});
 await check('shared roster does not contain private sheet data',async()=>{const row=(await getDoc(doc(db.other,'campaigns/a/characters/c1'))).data();assert.equal(row.notes,undefined);assert.equal(row.data,undefined);});
 await check('bulk sheet listing is denied',()=>assertFails(getDocs(collection(db.player,'campaigns/a/characterSheets'))));
 await check('DM can update the sheet',async()=>assert.equal(await stores.dm.save({...payload,revision:1,data:M.normalize({notes:'DM edit'})}),2));
 await check('stale saves preserve newer data',async()=>{await assert.rejects(stores.player.save({...payload,revision:1}),/changed/);assert.equal((await stores.player.load('a','c1')).data.notes,'DM edit');});
 await check('simultaneous saves have one winner',async()=>{const saves=await Promise.allSettled([stores.player.save({...payload,revision:2}),stores.dm.save({...payload,revision:2})]);assert.equal(saves.filter(r=>r.status==='fulfilled').length,1);});
 for(const uid of ['other','admin','outsider'])await check(uid+' cannot forge a sheet update',()=>assertFails(updateDoc(ref(uid),{revision:4,updatedBy:uid})));
 await check('forged author is rejected',()=>assertFails(updateDoc(ref('player'),{revision:4,updatedBy:'dm'})));
 await check('unsupported schema envelope is rejected',()=>assertFails(updateDoc(ref('player'),{revision:4,updatedBy:'player',schemaVersion:101})));
 await check('non-map sheet data is rejected',()=>assertFails(updateDoc(ref('player'),{revision:4,updatedBy:'player',data:[]})));
 await check('legacy client cannot downgrade schema',()=>assertFails(updateDoc(ref('player'),{revision:4,updatedBy:'player',schemaVersion:1})));
 await check('skipped revisions are rejected',()=>assertFails(updateDoc(ref('player'),{revision:5,updatedBy:'player'})));
 await check('2024 choices persist through the core store',async()=>{const modern=M.normalize({build:{edition:'2024',race:'human-2024',humanOriginFeat:'Tough',background:'criminal-2024',backgroundAbilities:['dex','con']}});assert.equal(await stores.player.save({...payload,revision:3,data:modern}),4);const saved=await stores.player.load('a','c1');assert.equal(saved.schemaVersion,14);assert.equal(saved.data.rulesChoices.grants.__adobe.data.classFeatureChoices,undefined,'replacement sheet data does not inherit an old active form');assert.equal(saved.data.build.humanOriginFeat,'Tough');});
 await check('returning to 2014 retains schema protection',async()=>{assert.equal(await stores.player.save({...payload,revision:4}),5);assert.equal((await stores.player.load('a','c1')).schemaVersion,14);});
 await check('player reset retains protected DM grants, ASI spending and DM notes under real rules',async()=>{
  const resetIdentity={name:'Reset proof',class:'Cleric',level:4},before=M.normalize({build:{edition:'2024',classId:'cleric'},dmNotes:'DM note retained',notes:'Clear this',advancement:{asiSpent:1},rulesChoices:{grants:{__dm:{bonusFeats:2,bonusAsis:1,usedAsis:1}}}});
  await env.withSecurityRulesDisabled(async context=>{await setDoc(doc(context.firestore(),'campaigns/a/characters/reset-proof'),{...resetIdentity,userId:'player'});await setDoc(doc(context.firestore(),'campaigns/a/characterSheets/reset-proof'),{schemaVersion:14,revision:1,data:before,updatedAt:1,updatedBy:'dm'});});
  const next=require('../js/modules/character-sheet-settings').reset(before,resetIdentity,{normalize:M.normalize});
  assert.equal(await stores.player.save({campaignId:'a',characterId:'reset-proof',revision:1,data:next.data,identity:next.identity,previousIdentity:resetIdentity}),2);
  const saved=await stores.player.load('a','reset-proof');assert.equal(saved.data.dmNotes,before.dmNotes);assert.deepEqual(saved.data.rulesChoices.grants.__dm,before.rulesChoices.grants.__dm);assert.equal(saved.data.advancement.asiSpent,1);assert.equal(saved.data.notes,'');assert.equal((await getDoc(doc(db.player,'campaigns/a/characters/reset-proof'))).data().level,1);
 });
 await check('concurrent identity changes are preserved',async()=>{await updateDoc(doc(db.dm,'campaigns/a/characters/c1'),{name:'Renamed'});await assert.rejects(stores.player.save({...payload,revision:5}),/Character details changed/);});
 await check('archived characters retain private sheets',async()=>{await updateDoc(doc(db.dm,'campaigns/a/characters/c1'),{active:false});await assertSucceeds(getDoc(ref('player')));});
 await check('orphan sheets cannot be created',()=>assertFails(setDoc(doc(db.owner,'campaigns/a/characterSheets/missing'),{schemaVersion:14,revision:1,data,updatedAt:1,updatedBy:'owner'})));
 await check('removed membership revokes access',async()=>{await deleteDoc(doc(db.owner,'campaigns/a/members/player'));await assertFails(getDoc(ref('player')));});
 await check('rules catalogue is root-writable and signed-in-readable',async()=>{await assertSucceeds(setDoc(doc(db.admin,'rulesCatalog/current'),{format:1,release:'test'}));await assertSucceeds(getDoc(doc(db.player,'rulesCatalog/current')));for(const uid of ['player','dm','owner'])await assertFails(setDoc(doc(db[uid],'rulesCatalog/current'),{release:'forged'}));await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(),'rulesCatalog/current')));});
 console.log('SUCCESS',count,'current sheet permission/persistence checks');
 }finally{await env.cleanup();}
})().catch(error=>{console.error(error);process.exitCode=1});
