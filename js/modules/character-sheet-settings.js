'use strict';
/* Private sheet preferences. Catalog filters never revoke saved selections or campaign rules. */
var CharacterSheetSettings=(()=>{
 const categories=['classes','races','backgrounds','backgroundFeatures','feats','weapons','armor','ammunition','gear','spells','creatures'];
 const areas=['attacks','background','class','feat','race'];
 const text=(value,max=200)=>typeof value==='string'?value.replace(/[\u0000-\u001f]/g,' ').slice(0,max):'';
 const list=value=>[...new Set((Array.isArray(value)?value:[]).filter(v=>typeof v==='string'&&v.length&&v.length<=200))].slice(0,2000);
 const adobe=data=>data?.adobe||data?.rulesChoices?.grants?.__adobe?.data||{};
 const source=row=>{let value=row?.source||row?.book||row?.sourceName||'Unspecified';if(Array.isArray(value))value=Array.isArray(value[0])?value[0][0]:value[0];if(value&&typeof value==='object')value=value.json||value.abbreviation;return text(value,120).trim()||'Unspecified';};
 const key=row=>text(String(row?.id||row?.name+'|'+source(row)));
 function normalize(raw={}){return{excludedBooks:list(raw?.excludedBooks).slice(0,200),excludedEntries:Object.fromEntries(categories.map(kind=>[kind,list(raw?.excludedEntries?.[kind])])),manual:Object.fromEntries(areas.map(kind=>[kind,raw?.manual?.[kind]===true])),initialized:Object.fromEntries(areas.map(kind=>[kind,raw?.initialized?.[kind]===true]))};}
 const settings=data=>normalize(adobe(data).settings);
 const manual=(data,area)=>adobe(data).settings?.manual?.[area]===true;
 function selectable(data,row,kind){const p=adobe(data).settings;return !(Array.isArray(p?.excludedBooks)&&p.excludedBooks.includes(source(row)))&&!(Array.isArray(p?.excludedEntries?.[kind])&&p.excludedEntries[kind].includes(key(row)));}
 function effective(data){
  const current=adobe(data).settings;if(!areas.some(area=>current?.manual?.[area]===true))return data;const p=normalize(current);
  const a=adobe(data),d={...data,build:{...data.build},adobe:{...a,settings:p}},b=d.build;
  if(p.manual.race){b.race='';b.raceFeat='';b.humanOriginFeat='';b.raceSkills=[];b.raceTools=[];}
  if(p.manual.background){b.background='';b.backgroundAbilities=[];b.backgroundFeat='';b.backgroundSkills=[];b.backgroundTools=[];b.backgroundLanguages=[];}
  if(p.manual.class){b.classId='';b.classSkills=[];b.autoSlots=false;d.adobe.classLevels=[];d.adobe.classFeatureChoices={};d.adobe.hpMode='manual';if(Number.isFinite(a.manualHPMax))d.hpMax=a.manualHPMax;}
  return d;
 }
 function training(data){return ['class','race','background'].some(area=>manual(data,area))?text(adobe(data).manualProficiencies,2000).split(/[;\n]+/).map(value=>value.trim()).filter(Boolean):[];}
 function attackRows(raw){return Array.from({length:5},(_,i)=>Object.fromEntries(['name','hit','damage','damageType','range','notes','ability'].map(k=>[k,text(raw?.[i]?.[k],k==='notes'?2000:200)])));}
 function attackOperation(raw,index,command){
  if(!Number.isInteger(index)||index<0||index>4)throw Error('Choose a manual attack row.');const rows=attackRows(raw),blank=()=>attackRows()[0],empty=row=>!Object.values(row).some(Boolean);let next=index;
  if(command==='up'||command==='down'){next=index+(command==='up'?-1:1);if(next<0||next>4)throw Error('This row is already at the edge.');[rows[index],rows[next]]=[rows[next],rows[index]];}
  else if(command==='clear')rows[index]=blank();
  else if(command==='delete'){rows.splice(index,1);rows.push(blank());}
  else if(command==='insert'){const end=rows.findIndex((row,i)=>i>index&&empty(row));if(end<0)throw Error('No empty row below this attack. Nothing was removed.');rows.splice(end,1);rows.splice(index,0,blank());}
  else throw Error('Choose an available attack command.');return{rows,index:next};
 }
 function featRows(raw){let remaining=120000;return (Array.isArray(raw)?raw:[]).slice(0,32).map(row=>{const description=text(row?.description,Math.min(12000,remaining));remaining-=description.length;return{name:text(row?.name),note:text(row?.note),description};});}
 function featureRows(raw){return Array.from({length:16},(_,i)=>({name:text(raw?.[i]?.name),max:raw?.[i]?.unlimited?'∞':text(String(raw?.[i]?.max??''),200),used:Math.max(0,Math.min(1000000,Math.trunc(Number(raw?.[i]?.used)||0))),recovery:text(raw?.[i]?.recovery)}));}
 function reset(data,identity,{normalize:normalizer,resetSources=false,ownedIds=[]}={}){
  if(typeof normalizer!=='function')throw Error('Sheet normalizer is required.');
  const previous=settings(data),ids=[...new Set([...(data.equipmentState?.loadout||[]).map(row=>row.id),...ownedIds].filter(id=>typeof id==='string'&&id.length<=200))].slice(0,200),next=normalizer({rulesChoices:{grants:{__dm:data.rulesChoices?.grants?.__dm||{}}},advancement:{asiSpent:data.advancement?.asiSpent||0},equipmentState:{loadout:ids.map(id=>({id,equipped:false,attuned:false}))},build:{edition:data.build.edition},dmNotes:data.dmNotes,adobe:{settings:resetSources?{}:{excludedBooks:previous.excludedBooks,excludedEntries:previous.excludedEntries}}});
  return{data:next,identity:{...identity,name:'Unnamed adventurer',class:'',level:1}};
 }
 return{categories,areas,normalize,settings,manual,source,key,selectable,effective,training,attackRows,attackOperation,featRows,featureRows,reset};
})();
if(typeof globalThis!=='undefined')globalThis.CharacterSheetSettings=CharacterSheetSettings;
if(typeof module!=='undefined'&&module.exports)module.exports=CharacterSheetSettings;
