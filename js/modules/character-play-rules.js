/* Pure play helpers. Advancement state is shared by the Adobe-style web engine. */
var CharacterPlayRules = (()=>{
 const alignments={
 'Lawful Good':'Acts with honor, compassion, and duty.', 'Neutral Good':'Helps others without strict allegiance to rules or rebellion.', 'Chaotic Good':'Fights injustice guided by personal conscience.',
 'Lawful Neutral':'Follows laws, traditions, or a personal code.', 'True Neutral':'Seeks balance or survival without a strong moral allegiance.', 'Chaotic Neutral':'Values personal freedom and resists authority.',
 'Lawful Evil':'Uses rules and hierarchies to exploit and oppress.', 'Neutral Evil':'Pursues personal benefit without remorse.', 'Chaotic Evil':'Acts through hatred, greed, and destructive violence.'};
 // Daily lifestyle prices in the supplied MPMB 13.0.4 Lists.Lifestyles table.
 // Guidance only: choosing a lifestyle never spends a character's coins.
 const lifestyles=Object.freeze([
  ['wretched','Wretched','—'],['squalid','Squalid','1 sp'],['poor','Poor','2 sp'],
  ['modest','Modest','1 gp'],['comfortable','Comfortable','2 gp'],
  ['wealthy','Wealthy','4 gp'],['aristocratic','Aristocratic','10 gp min.']
 ].map(([id,name,cost])=>Object.freeze({id,name,cost})));
 const lifestyle=value=>{const key=String(value??'').trim().toLowerCase();return lifestyles.find(row=>row.id===key)||null;};
 // Body measurements are descriptive; retain unit-bearing or custom sheet text.
 const measurement=value=>{if(typeof value==='string'){value=value.trim().slice(0,120);if(!value||!Number.isFinite(Number(value)))return value;}return Math.max(0,Math.min(100000,Number(value)||0));};
 const norm=(raw={})=>({playerName:String(raw.playerName||'').slice(0,120),faith:String(raw.faith||'').slice(0,200),organization:String(raw.organization||'').slice(0,200),organizationNotes:String(raw.organizationNotes||'').slice(0,12000),lifestyle:String(raw.lifestyle||'').slice(0,200),gender:['male','female','other'].includes(raw.gender)?raw.gender:'',age:Math.max(0,Math.min(100000,Number(raw.age)||0)),size:['small','medium','large'].includes(raw.size)?raw.size:'',height:measurement(raw.height),weight:measurement(raw.weight),hair:String(raw.hair||'').slice(0,200),eyes:String(raw.eyes||'').slice(0,200),skin:String(raw.skin||'').slice(0,200)});
 const text=(value,max=1000)=>String(value??'').slice(0,max);
 const advancement=(raw={})=>{
  const classLevels=(Array.isArray(raw.classLevels)?raw.classLevels:[]).slice(0,20).map(v=>({classId:text(v?.classId||v?.class||'',80).toLowerCase(),level:Math.max(1,Math.min(20,Math.trunc(Number(v?.level)||1))),subclassId:text(v?.subclassId||v?.subclass||'',100).toLowerCase()})).filter(v=>v.classId);
  const hpRolls=(Array.isArray(raw.hpRolls)?raw.hpRolls:[]).slice(0,19).map(v=>Math.max(0,Math.min(20,Math.trunc(Number(v)||0))));
  while(hpRolls.length<19)hpRolls.push(0);
  const extraPages=[...new Set((Array.isArray(raw.extraPages)?raw.extraPages:[]).filter(v=>['spells','companion','rules'].includes(v)))];
  const companionRaw=raw.companion&&typeof raw.companion==='object'?raw.companion:{};
  const abilities={};for(const key of ['str','dex','con','int','wis','cha'])abilities[key]=Math.max(1,Math.min(30,Math.trunc(Number(companionRaw.abilities?.[key])||10)));
  return {
   asiSpent:Math.max(0,Math.min(7,Math.trunc(Number(raw.asiSpent)||0))),lessons:raw.lessons===true,
   useExperience:raw.useExperience===true,xp:Math.max(0,Math.min(1000000000,Math.trunc(Number(raw.xp)||0))),
   hpMode:['fixed','average','rolled','max','manual'].includes(raw.hpMode)?raw.hpMode:'fixed',hpRolls,
   classLevels,extraPages,
   companion:{name:text(companionRaw.name,160),type:text(companionRaw.type,100),size:text(companionRaw.size,40),ac:Math.max(0,Math.min(99,Math.trunc(Number(companionRaw.ac)||10))),hpMax:Math.max(0,Math.min(99999,Math.trunc(Number(companionRaw.hpMax)||0))),hpCurrent:Math.max(0,Math.min(99999,Math.trunc(Number(companionRaw.hpCurrent)||0))),speed:text(companionRaw.speed,100),initiative:Math.max(-50,Math.min(50,Math.trunc(Number(companionRaw.initiative)||0))),proficiency:Math.max(0,Math.min(20,Math.trunc(Number(companionRaw.proficiency)||0))),abilities,saves:text(companionRaw.saves,1000),skills:text(companionRaw.skills,2000),senses:text(companionRaw.senses,1000),attacks:text(companionRaw.attacks,4000),traits:text(companionRaw.traits,6000),notes:text(companionRaw.notes,6000)}
  };
 };
 function budget(data,level,catalog){
  const b=data.build||{},classId=b.classId,modern=b.edition==='2024',classIds=['artificer','barbarian','bard','cleric','druid','fighter','monk','paladin','ranger','rogue','sorcerer','warlock','wizard'];
  const adobe=data.adobe||data.rulesChoices?.grants?.__adobe?.data||{},assigned=Array.isArray(adobe.classLevels)?adobe.classLevels:[];
  const entries=assigned.length?assigned:[{classId,level}],seen=new Set(),classBudgets=[];let levelsRemaining=Math.max(1,Math.min(20,Math.trunc(Number(level)||1)));
  for(const entry of entries){
   const actual=Math.min(levelsRemaining,Math.max(0,Math.trunc(Number(entry?.level)||0)));levelsRemaining-=actual;
   if(!actual||!classIds.includes(entry?.classId)||seen.has(entry.classId))continue;seen.add(entry.classId);
   const milestones=[4,8,12,16,19,...(entry.classId==='fighter'?[6,14]:entry.classId==='rogue'?[10]:[])].sort((a,b)=>a-b);
   classBudgets.push({classId:entry.classId,level:actual,levels:milestones,total:milestones.filter(n=>n<=actual).length});
  }
  const known=classBudgets.length>0,levels=classBudgets.flatMap(row=>row.levels).sort((a,b)=>a-b),total=classBudgets.reduce((sum,row)=>sum+row.total,0),spent=advancement(data.advancement).asiSpent;
  const dm=data.rulesChoices?.grants?.__dm||{},bonusFeats=Math.max(0,Math.min(10,Math.trunc(Number(dm.bonusFeats)||0))),bonusAsis=Math.max(0,Math.min(10,Math.trunc(Number(dm.bonusAsis)||0))),bonusAsiUsed=Math.max(0,Math.min(10,Math.trunc(Number(dm.usedAsis)||0)));
  const CFC=typeof CharacterClassFeatureChoices!=='undefined'?CharacterClassFeatureChoices:require('./character-class-feature-choices');
  const styles=CFC.fightingStyleState(data,{level,catalog}),style=modern?styles.total:0;
  const warlock=(data.adobe?.classLevels||[]).find(entry=>entry.classId==='warlock');
  const invocations=modern&&warlock?CFC.status(data,{...warlock,level:Math.min(warlock.level,level)},'2024').find(group=>group.id==='eldritch-invocations'):null;
  const lessons=invocations?.valid.filter(id=>id==='lessons-of-the-first-ones').length||0;
  let featUsed=0,styleUsed=modern?styles.rows.length:0,lessonUsed=0;
  for(const id of data.rulesChoices.feats){const f=catalog.find(v=>v.id===id);if(modern&&styles.aliases.includes(id))continue;if(f?.category==='FS'&&styleUsed<style)styleUsed++;else if(f?.category==='O'&&lessonUsed<lessons)lessonUsed++;else featUsed++;}
  const bonusFeatCovered=Math.min(featUsed,bonusFeats),normalFeatUsed=Math.max(0,featUsed-bonusFeatCovered);
  const normalUsed=normalFeatUsed+spent,normalRemaining=Math.max(0,total-normalUsed),bonusFeatRemaining=Math.max(0,bonusFeats-bonusFeatCovered),bonusAsiRemaining=Math.max(0,bonusAsis-bonusAsiUsed);
  const remaining=normalRemaining+bonusFeatRemaining,asiRemaining=normalRemaining+bonusAsiRemaining;
  const over=Math.max(0,normalUsed-total,bonusAsiUsed-bonusAsis);
  return {total,remaining,asiRemaining,normalRemaining,bonusFeatRemaining,bonusAsiRemaining,style:Math.max(0,style-styleUsed),lessons:Math.max(0,lessons-lessonUsed),over,levels,classBudgets,known,bonusFeats,bonusAsis,featUsed,asiUsed:spent,bonusAsiUsed};
 }
 function eligible(data,level,feat,catalog,scores){
  if(!feat)return 'Feat unavailable';
  if(feat.minimumLevel>level)return `Requires level ${feat.minimumLevel}`;
  const F=typeof CharacterFeatRules!=='undefined'?CharacterFeatRules:require('./character-feat-rules');
  const definition=F.definitions[feat.id];
  const selected=(data.rulesChoices.feats||[]).map(id=>catalog.find(f=>f.id===id)).filter(Boolean);
  if(selected.some(f=>(feat.personal?f.id===feat.id:!f.personal&&f.name===feat.name)&&(!definition?.repeatable||f.edition!==feat.edition)))return 'This feat is already selected';
  const req=definition?.requirements||[];
  if(scores&&req.length&&!req.some(r=>level>=r.level&&(!r.ability.length||r.ability.some(a=>Object.entries(a).every(([k,v])=>scores[k]>=v)))))return 'Level / ability prerequisite is not met';
  if(data.build.edition==='2014'&&data.build.race==='variant-human'&&!data.build.raceFeat&&feat.edition==='2014'&&!feat.personal)return '';
  const b=budget(data,level,catalog);
  if(feat.category==='FS'){
   const CFC=typeof CharacterClassFeatureChoices!=='undefined'?CharacterClassFeatureChoices:require('./character-class-feature-choices');
   if(CFC.fightingStyleState(data,{level,catalog}).rows.some(row=>row.option.name===feat.name))return 'This Fighting Style is already selected in class choices';
   return b.style?'':'No available Fighting Style choice; class choices and Feats share the same allowance';
  }
  if(feat.category==='O'&&b.lessons)return '';
  return b.remaining?'':'No available feat / ASI choice at this class level';
 }
 // Compact numeric facts checked against pinned PHB/XPHB and TCE/EFA class metadata.
 // Each inner list requires all its abilities; the outer list offers alternatives.
 const multiclassAbilities={artificer:[['int']],barbarian:[['str']],bard:[['cha']],cleric:[['wis']],druid:[['wis']],fighter:[['str'],['dex']],monk:[['dex','wis']],paladin:[['str','cha']],ranger:[['dex','wis']],rogue:[['dex']],sorcerer:[['cha']],warlock:[['cha']],wizard:[['int']]};
 function abilityReference(data,level,scores={},catalog=[]){
  const b=budget(data,level,catalog),modern=data.build?.edition==='2024',CFC=typeof CharacterClassFeatureChoices!=='undefined'?CharacterClassFeatureChoices:require('./character-class-feature-choices'),artificer=CFC.artificerSource(data),source=id=>id==='artificer'?artificer.source:modern?'XPHB':'PHB';
  const milestones=b.classBudgets.map(row=>({...row,source:source(row.classId),eligible:row.classId!=='artificer'||artificer.eligible,milestones:row.levels.map(at=>({level:at,unlocked:at<=row.level,kind:modern&&at===19&&(row.classId!=='artificer'||artificer.id==='efa')?'boon':'asi'}))}));
  const selected=new Set(milestones.map(row=>row.classId)),multiclass=Object.entries(multiclassAbilities).filter(([id])=>id!=='artificer'||artificer.eligible).map(([classId,alternatives])=>({classId,source:source(classId),selected:selected.has(classId),alternatives:alternatives.map(keys=>keys.map(ability=>({ability,minimum:13,score:Number.isFinite(scores[ability])?scores[ability]:null}))),meets:alternatives.some(keys=>keys.every(key=>Number.isFinite(scores[key])&&scores[key]>=13))}));
  // Primary abilities are advice, independent of the multiclass 13-score check.
  const primary=milestones.filter(row=>row.eligible).map(row=>({classId:row.classId,level:row.level,source:row.source,alternatives:multiclassAbilities[row.classId].map(keys=>[...keys])}));
  return{edition:modern?'2024':'2014',budget:b,milestones,multiclass,primary};
 }
 // Advancement/prerequisite rules advise player choices; campaign catalogue policy is checked by callers.
 function featSelection(data,level,feat,catalog,scores){
  if(!feat)return {blocked:'Feat unavailable',guidance:''};
  const F=typeof CharacterFeatRules!=='undefined'?CharacterFeatRules:require('./character-feat-rules'),definition=F.definition(data,feat.id),identity=definition?.personal?'personal:'+feat.id:definition?.name||feat.name;
  const duplicate=F.entries(data,level).some(entry=>{const other=F.definition(data,entry.id)||catalog.find(row=>row.id===entry.id);return (other?.personal?'personal:'+entry.id:other?.name)===identity&&(!definition?.repeatable||other.edition!==feat.edition);});
  const guidance=eligible(data,level,feat,catalog,scores);
  const variant=data.build.edition==='2014'&&data.build.race==='variant-human'&&!data.build.raceFeat&&feat.edition==='2014'&&!feat.personal;
  const blocked=duplicate?'This feat is already selected':!variant&&data.rulesChoices.feats.length>=30?'Maximum 30 additional feats.':'';
  return {blocked,guidance:blocked?'':guidance};
 }
 return {alignments,lifestyles,lifestyle,normalizeProfile:norm,normalizeAdvancement:advancement,budget,abilityReference,eligible,featSelection};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CharacterPlayRules;
