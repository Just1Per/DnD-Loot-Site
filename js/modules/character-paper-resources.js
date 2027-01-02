'use strict';
/* Paper resource fields reference the same guarded class/feat counters as Combat. */
var CharacterPaperResources=(()=>{
 const feats=()=>typeof CharacterFeatRules!=='undefined'?CharacterFeatRules:require('./character-feat-rules');
 const classes=()=>typeof CharacterClassFeatureChoices!=='undefined'?CharacterClassFeatureChoices:require('./character-class-feature-choices');
 function rows(data,derived,level){
  const Combat=globalThis.CharacterFeatCombat||(typeof require==='function'?require('./character-feat-combat'):null),Reactions=globalThis.CharacterFeatReactions||(typeof require==='function'?require('./character-feat-reactions'):null),reminders=Combat?.reminders(data,derived)||[],byKey=new Map(reminders.map(r=>[r.report.key,r])),featRows=(derived.feats?.reports||[]).flatMap(report=>{const pool=feats().resource(report.def,level),reminder=byKey.get(report.key);if(!pool&&!reminder||(Combat?.cues[report.def.name]||Reactions?.forFeat(report.def))&&!reminder)return[];return[{name:report.def.name+' · '+report.def.edition,max:pool?.max??'',used:pool?report.choice.used:'',remaining:pool?Math.max(0,pool.max-report.choice.used):'',recovery:pool?pool.resets.join(', '):'Trigger',resourceKey:'feat:'+report.key,resourceType:'feat',resourceId:report.key,editableUsed:!!pool,combatReminder:!!reminder,warnings:report.warnings,description:reminder?[pool?.label,reminder.detail].filter(Boolean).join(' · '):pool.label}];});
  return[
   ...featRows.filter(row=>row.combatReminder),
   ...(derived.classResources||[]).map(row=>({...row,resourceKey:'class:'+row.id,resourceType:'class',resourceId:row.id,editableUsed:!row.useDisabled&&!row.unlimited&&!row.managedSlots&&!row.managedWildShape&&!row.managedActivation&&!row.channelEffects})),
   ...featRows.filter(row=>!row.combatReminder),
   ...(derived.itemResources||[]).map(row=>({...row,name:row.name+(row.initialized?'':' · set counter'),recovery:row.definition.recovery+(row.definition.reminder?' · '+row.definition.reminder:''),resourceKey:'item:'+row.id,resourceType:'item',resourceId:row.id,editableUsed:row.initialized,used:row.initialized?row.used:'',description:row.sourceEdition+' item reference'}))
  ];
 }
 const validKey=key=>typeof key==='string'&&/^(?:class|feat|item):[^/\r\n]{1,200}$/.test(key);
 const manualFields=['name','max','used','recovery'],manualLimit=200;
 function manualRow(raw){const manual=Object.fromEntries(manualFields.map(key=>[key,typeof raw?.[key]==='string'?raw[key].slice(0,manualLimit):'']));return Object.values(manual).some(value=>value.trim())?manual:null;}
 function normalizeSlots(raw){return Array.from({length:16},(_,i)=>{const row=raw?.[i],manual=manualRow(row?.manual);return{key:validKey(row?.key)?row.key:'',name:String(row?.name||'').slice(0,200),empty:row?.empty===true||!!manual,...(manual?{manual}:{})};});}
 function restoreSlots(raw){return normalizeSlots(raw).map(row=>row.manual?{key:'',name:'',empty:true,manual:row.manual}:{key:'',name:'',empty:false});}
 function editManual(data,derived,level,index,field,value){if(!Number.isInteger(index)||index<0||index>=16||!manualFields.includes(field)||typeof value!=='string'||value.length>manualLimit)throw Error('Choose a valid manual feature field (maximum '+manualLimit+' characters).');const row=displayRows(data,derived,level)[index];if(row&&!row.manual)throw Error('Choose Write manual text in the feature row options first.');const slots=normalizeSlots(data.adobe?.paperCombat?.resourceSlots),current=slots[index],manual=manualRow({...current.manual,[field]:value});slots[index]={key:current.key,name:current.name,empty:true,...(manual?{manual}:{})};return slots;}

 function normalizeHidden(raw){return [...new Set((Array.isArray(raw)?raw:[]).filter(validKey))].slice(0,200);}
 function displayRows(data,derived,level){const all=rows(data,derived,level),slots=normalizeSlots(data.adobe?.paperCombat?.resourceSlots),reserved=new Set([...slots.map(row=>row.key).filter(Boolean),...normalizeHidden(data.adobe?.paperCombat?.hiddenResources)]),queue=all.filter(row=>!reserved.has(row.resourceKey));return slots.map(slot=>slot.manual?{...slot.manual,manual:true,editableUsed:false,description:'Manual paper reminder; not a shared rule resource.'}:slot.empty?null:slot.key?all.find(row=>row.resourceKey===slot.key)||{name:(slot.name||'Saved feature')+' (unavailable)',resourceKey:slot.key,max:'',used:'',recovery:'',editableUsed:false,unavailable:true}:queue.shift()||null);}
 function overflowRows(data,derived,level){const shown=new Set(displayRows(data,derived,level).filter(row=>row&&!row.manual).map(row=>row.resourceKey)),hidden=new Set(normalizeHidden(data.adobe?.paperCombat?.hiddenResources));return rows(data,derived,level).filter(row=>!shown.has(row.resourceKey)&&!hidden.has(row.resourceKey));}
 function describeRows(rows){return rows.map(row=>row.combatReminder&&row.max===''?row.name+'\n'+row.description:row.name+(row.description?'\n'+row.description:'')+'\nMaximum: '+(row.unlimited?'Unlimited':row.max)+(row.unit?' '+row.unit:'')+' · Used: '+(row.used===null||row.used===''?'Not recorded':row.used)+'\nRecovery: '+(row.recovery||'See feature rules')).join('\n\n');}
 function operation(data,derived,level,index,command){
  if(!Number.isInteger(index)||index<0||index>15)throw Error('Choose an available paper feature row.');
  const visible=displayRows(data,derived,level),stored=normalizeSlots(data.adobe?.paperCombat?.resourceSlots),hidden=normalizeHidden(data.adobe?.paperCombat?.hiddenResources),slots=visible.map((row,i)=>row&&!row.manual?{key:row.resourceKey,name:row.name,empty:false}:{...stored[i]});let selected=index;
  if(['clear','delete'].includes(command)&&visible[index]?.resourceKey&&!hidden.includes(visible[index].resourceKey)){if(hidden.length>=200)throw Error('Restore automatic rows before hiding more features.');hidden.push(visible[index].resourceKey);}
  if(command==='up'||command==='down'){selected=index+(command==='up'?-1:1);if(selected<0||selected>15)throw Error('This row is already at the edge.');[slots[index],slots[selected]]=[slots[selected],slots[index]];}
  else if(command==='insert'){if(!visible[index])throw Error('This row is already empty.');const end=visible.findIndex((row,i)=>i>index&&!row);if(end<0)throw Error('No empty row below this feature. Nothing was removed.');for(let i=end;i>index;i--)slots[i]=slots[i-1];slots[index]={key:'',name:'',empty:true};}
  else if(command==='delete'){const end=index<8&&!visible[7]?8:16;for(let i=index;i<end-1;i++)slots[i]=slots[i+1];slots[end-1]={key:'',name:'',empty:true};}
  else if(command==='clear')slots[index]={key:visible[index]?.resourceKey||stored[index].key||'',name:visible[index]?.manual?stored[index].name:visible[index]?.name||'',empty:true};else if(command==='manual'){const row=visible[index];if(!row||row.manual)throw Error('This row is already available for manual text.');slots[index]={key:row.resourceKey,name:row.name,empty:true};}else throw Error('Choose an available feature command.');
  return{slots:normalizeSlots(slots),hidden,index:selected};
 }
 function setUsed(data,derived,key,value,level){
  const row=rows(data,derived,level).find(row=>row.resourceKey===key);if(!row?.editableUsed)throw Error('Use this feature’s shared controls to apply its related effects.');
  if(row.resourceType==='item'){const next=structuredClone(data);next.adobe||={};next.adobe.itemResources=(typeof CharacterItemResources!=='undefined'?CharacterItemResources:require('./character-item-resources')).setUsed(next,derived.gear,row.resourceId,value);return next;}
  if(!Number.isInteger(value)||value<0||value>row.max&&value!==row.used)throw Error('Enter used points or uses within this feature’s current allowance.');
  if(value===row.used)return data;const next=structuredClone(data);
  if(row.resourceType==='feat'){if(!feats().setUsed(next,row.resourceId,value,{level,reports:derived.feats.reports}))throw Error('This feat’s uses cannot be changed with the current character choices.');}
  else if(!classes().setClassResourceUsed(next,row.resourceId,value,{level,mods:derived.mods}))throw Error('This feature requires its shared controls. No changes were applied.');
  return next;
 }
 return{rows,displayRows,normalizeSlots,normalizeHidden,overflowRows,describeRows,operation,setUsed,editManual,restoreSlots,manualLimit};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CharacterPaperResources;
