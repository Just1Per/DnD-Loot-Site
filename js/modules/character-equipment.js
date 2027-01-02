/* Equipment mechanics are explicit DM data; descriptions are never executable rules.
   Factual weapon/armor statistics: SRD 5.1 / 5.2. See docs/character-equipment.md. */
var CharacterEquipment = (() => {
  const ItemChoices=typeof CharacterMagicItemChoices!=='undefined'?CharacterMagicItemChoices:require('./character-magic-item-choices');
  const n=(v,min=-30,max=30)=>Math.max(min,Math.min(max,Math.trunc(Number(v)||0)));
  const text=v=>String(v??'').slice(0,200);
  const rows=[
    ['Club','simple','melee','1d4','bludgeoning','light','','','Slow'],
    ['Dagger','simple','melee','1d4','piercing','finesse light thrown','20/60','','Nick'],
    ['Greatclub','simple','melee','1d8','bludgeoning','twoHanded','','','Push'],
    ['Handaxe','simple','melee','1d6','slashing','light thrown','20/60','','Vex'],
    ['Javelin','simple','melee','1d6','piercing','thrown','30/120','','Slow'],
    ['Light Hammer','simple','melee','1d4','bludgeoning','light thrown','20/60','','Nick'],
    ['Mace','simple','melee','1d6','bludgeoning','','','','Sap'],
    ['Quarterstaff','simple','melee','1d6','bludgeoning','','','1d8','Topple'],
    ['Sickle','simple','melee','1d4','slashing','light','','','Nick'],
    ['Spear','simple','melee','1d6','piercing','thrown','20/60','1d8','Sap'],
    ['Dart','simple','ranged','1d4','piercing','finesse thrown','20/60','','Vex'],
    ['Light Crossbow','simple','ranged','1d8','piercing','ammunition loading twoHanded','80/320','','Slow'],
    ['Shortbow','simple','ranged','1d6','piercing','ammunition twoHanded','80/320','','Vex'],
    ['Sling','simple','ranged','1d4','bludgeoning','ammunition','30/120','','Slow'],
    ['Battleaxe','martial','melee','1d8','slashing','','','1d10','Topple'],
    ['Flail','martial','melee','1d8','bludgeoning','','','','Sap'],
    ['Glaive','martial','melee','1d10','slashing','heavy reach twoHanded','','','Graze'],
    ['Greataxe','martial','melee','1d12','slashing','heavy twoHanded','','','Cleave'],
    ['Greatsword','martial','melee','2d6','slashing','heavy twoHanded','','','Graze'],
    ['Halberd','martial','melee','1d10','slashing','heavy reach twoHanded','','','Cleave'],
    ['Lance','martial','melee','1d10','piercing','heavy reach twoHanded','','','Topple'],
    ['Longsword','martial','melee','1d8','slashing','','','1d10','Sap'],
    ['Maul','martial','melee','2d6','bludgeoning','heavy twoHanded','','','Topple'],
    ['Morningstar','martial','melee','1d8','piercing','','','','Sap'],
    ['Pike','martial','melee','1d10','piercing','heavy reach twoHanded','','','Push'],
    ['Rapier','martial','melee','1d8','piercing','finesse','','','Vex'],
    ['Scimitar','martial','melee','1d6','slashing','finesse light','','','Nick'],
    ['Shortsword','martial','melee','1d6','piercing','finesse light','','','Vex'],
    ['Trident','martial','melee','1d8','piercing','thrown','20/60','1d10','Topple'],
    ['Warhammer','martial','melee','1d8','bludgeoning','','','1d10','Push'],
    ['War Pick','martial','melee','1d8','piercing','','','1d10','Sap'],
    ['Whip','martial','melee','1d4','slashing','finesse reach','','','Slow'],
    ['Blowgun','martial','ranged','1','piercing','ammunition loading','25/100','','Vex'],
    ['Hand Crossbow','martial','ranged','1d6','piercing','light ammunition loading','30/120','','Vex'],
    ['Heavy Crossbow','martial','ranged','1d10','piercing','heavy ammunition loading twoHanded','100/400','','Push'],
    ['Longbow','martial','ranged','1d8','piercing','heavy ammunition twoHanded','150/600','','Slow'],
    ['Musket','martial','ranged','1d12','piercing','ammunition loading twoHanded','40/120','','Slow'],
    ['Pistol','martial','ranged','1d10','piercing','ammunition loading','30/90','','Vex'],
    ['Net','martial','ranged','','','special thrown','5/15','','']
  ];
  const key=s=>s.toLowerCase().replaceAll(' ','-');
  const weapons=Object.fromEntries(rows.map(([name,group,rangeType,damage,damageType,props,range,versatile,mastery])=>[key(name),{name,group,rangeType,damage,damageType,props:props.split(' ').filter(Boolean),range,versatile,mastery}]));
  const armor=Object.fromEntries([
    ['Padded','light',11,0,true],['Leather','light',11,0,false],['Studded Leather','light',12,0,false],
    ['Hide','medium',12,0,false],['Chain Shirt','medium',13,0,false],['Scale Mail','medium',14,0,true],['Breastplate','medium',14,0,false],['Half Plate','medium',15,0,true],
    ['Ring Mail','heavy',14,0,true],['Chain Mail','heavy',16,13,true],['Splint','heavy',17,15,true],['Plate','heavy',18,15,true]
  ].map(([name,group,baseAC,strength,stealth])=>[key(name),{name,group,baseAC,strength,stealth}]));
  function normalize(raw={}) {
    raw=raw&&typeof raw==='object'?raw:{};
    return {version:1,kind:['none','weapon','armor','shield','accessory'].includes(raw.kind)?raw.kind:'none',base:Object.hasOwn(weapons,raw.base)||Object.hasOwn(armor,raw.base)?raw.base:'',edition:['2014','2024'].includes(raw.edition)?raw.edition:'character',acBonus:n(raw.acBonus),attackBonus:n(raw.attackBonus),damageBonus:n(raw.damageBonus),damage:text(raw.damage),damageType:text(raw.damageType),extraDamage:text(raw.extraDamage),notes:text(raw.notes)};
  }
  function infer(item={}) {
    if(item.mechanics)return {...normalize(item.mechanics),inferred:false};
    const parsed=parseName(item.name),bonus=parsed.bonus,kind=parsed.kind;
    return {...normalize({kind,base:parsed.base,acBonus:kind==='armor'||kind==='shield'?bonus:0,attackBonus:kind==='weapon'?bonus:0,damageBonus:kind==='weapon'?bonus:0}),inferred:kind!=='none'};
  }
  function parseName(value){
    let name=String(value||'').trim().toLowerCase().replace(/\s+/g,' '),bonus=0;
    const prefix=/^\+([123])\s+(.+)$/.exec(name),suffix=/^(.+?)\s*,?\s*(?:\+([123])|\(\+([123])\))$/.exec(name);
    if(prefix){name=prefix[2];bonus=Number(prefix[1]);}else if(suffix){name=suffix[1].trim();bonus=Number(suffix[2]||suffix[3]);}
    if(name.includes('+'))return{kind:'none',base:'',bonus:0,key:''};
    name=name.replace(/ armour$| armor$/,'').trim();const id=key(name),kind=Object.hasOwn(weapons,id)?'weapon':Object.hasOwn(armor,id)?'armor':name==='shield'?'shield':'none';
    return{kind,base:kind==='shield'?'':kind==='none'?'':id,bonus:kind==='none'?0:bonus,key:kind==='none'?'':kind+':'+id+':'+bonus};
  }
  function profile(m,edition,magicActive=true) {
    const e=m.edition==='character'?edition:m.edition;
    if(m.kind==='armor')return armor[m.base]||null;
    if(m.kind!=='weapon'||!weapons[m.base])return null;
    const w=structuredClone(weapons[m.base]);
    if(e==='2014'){
      w.mastery='';
      if(m.base==='lance'){w.damage='1d12';w.props=['reach','special'];}
      if(m.base==='trident'){w.damage='1d6';w.versatile='1d8';}
      if(m.base==='war-pick')w.versatile='';
    }else if(m.base==='net'){w.rangeType='gear';w.damage='';w.props=['special'];w.range='15';}
    w.damage=m.damage||w.damage;w.damageType=m.damageType||w.damageType;
    if(magicActive&&m.magicWeaponProfile){w.props=[...new Set([...w.props,'thrown'])];w.range=m.magicWeaponProfile.range;}
    return {...w,edition:e};
  }
  function choices(raw={}) {
    const seen=new Set();
    return {acMode:'equipment',acAdjustment:0,...(raw?.mageArmorActive===true?{mageArmorActive:true}:{}),loadout:(Array.isArray(raw?.loadout)?raw.loadout:[]).filter(v=>v&&typeof v.id==='string'&&v.id.length<=200&&!seen.has(v.id)&&seen.add(v.id)).slice(0,200).map(v=>({id:v.id,...(ItemChoices.valid(v.magicVariant)?{magicVariant:v.magicVariant}:{}),equipped:v.equipped===true,attuned:v.attuned===true,ability:['str','dex','con','int','wis','cha'].includes(v.ability)?v.ability:'auto',proficiency:['yes','no'].includes(v.proficiency)?v.proficiency:'auto',mode:['twoHanded','thrown','offhand','mounted'].includes(v.mode)?v.mode:'normal'}))};
  }
  function armorTrained(group,profs=[]) {
    return ['light','medium','heavy'].includes(group)&&profs.some(p=>['all armor',group+' armor'].includes(String(p).toLowerCase()));
  }
  function trained(w,profs) {
    const entries=profs.map(p=>p.toLowerCase());
    return entries.some(p=>p===w.name.toLowerCase()||p===w.name.toLowerCase()+'s'||p===w.group+' weapons'||p==='martial ranged weapons'&&w.group==='martial'&&w.rangeType==='ranged'||p==='melee martial weapons without heavy or two-handed'&&w.group==='martial'&&w.rangeType==='melee'&&!w.props.includes('heavy')&&!w.props.includes('twoHanded')||w.group==='martial'&&((p==='martial weapons with the light property'&&w.props.includes('light'))||(p==='martial weapons with the finesse or light property'&&(w.props.includes('light')||w.props.includes('finesse')))));
  }
  function attunementContext(data={},level){
    data=data&&typeof data==='object'?data:{};
    const stored=data.adobe||data.rulesChoices?.grants?.__adobe?.data||{},Engine=globalThis.CharacterAdobeEngine,live={...data,adobe:stored},assigned=stored.classLevels;
    const fallback=level===undefined?(assigned?.length?assigned.reduce((sum,row)=>sum+Math.max(0,Math.min(20,Math.trunc(Number(row.level)||0))),0):1):level;
    const target=Math.max(1,Math.min(20,Math.trunc(Number(Engine?.level?Engine.level(live,fallback):fallback)||1)));
    return{level:target,data:Engine?.classLevels?{...data,adobe:{...stored,classLevels:Engine.classLevels(live,target)}}:data};
  }
  function attunementLimit(data,level){
    ({data,level}=attunementContext(data,level));
    const stored=data?.adobe||data?.rulesChoices?.grants?.__adobe?.data||{},entries=stored.classLevels?.length?stored.classLevels:[{classId:data?.build?.classId,level:level||1}];
    let remaining=level,artificer=0;
    const seen=new Set();for(const entry of entries){const actual=Math.min(remaining,Math.max(0,Math.trunc(Number(entry.level)||0)));remaining-=actual;if(!seen.has(entry.classId)&&entry.classId==='artificer')artificer=actual;seen.add(entry.classId);}
    const choices=globalThis.CharacterClassFeatureChoices||(typeof require==='function'?require('./character-class-feature-choices'):null);if(artificer&&!choices?.artificerSource(data).eligible)artificer=0;const RS=globalThis.CharacterRogueSubclasses||(typeof require==='function'?require('./character-rogue-subclasses'):null),rogue=RS?.derive(data,{level}),thief=rogue?.active&&rogue.id==='thief-2024'&&rogue.level>=13;
    return Math.max(thief?4:3,artificer>=18?6:artificer>=14?5:artificer>=10?4:3);
  }
  function attunementState(data,loot=[],level){
    ({data,level}=attunementContext(data,level));
    loot=ItemChoices.project(loot,data?.equipmentState?.loadout);
    const limit=attunementLimit(data,level),owned=new Map(loot.filter(row=>row&&Number(row.quantity)>0).map(row=>[row.id,row])),candidates=[],ineligible=new Map(),Magic=globalThis.CharacterMagicItems;
    for(const choice of choices(data?.equipmentState).loadout){
      const item=owned.get(choice.id)?.item;if(!item||!choice.attuned)continue;
      if(!Magic?.requiresAttunement(item)&&!item.attunement)continue;
      const requirement=Magic?.attunementClassRequirement?.(data,item,level)||Magic?.attunementRaceRequirement?.(data,item,level);
      if(requirement&&!requirement.eligible&&!requirement.dependency){ineligible.set(choice.id,requirement.message);continue;}
      candidates.push({id:choice.id,item,requirement,dependency:requirement&&!requirement.eligible?requirement.dependency:null});
    }
    const dependencies=row=>candidates.filter(other=>!other.dependency&&Magic?.isAttunementDependency?.(other.item,row.dependency));
    const eligible=candidates.filter(row=>{if(!row.dependency||dependencies(row).length)return true;ineligible.set(row.id,row.requirement.message);return false;}),active=new Set();
    // Keep earlier selections where feasible, reserving the prerequisite belt's
    // own slot when a dependent item comes first. No circular activation passes.
    for(const row of eligible){
      if(active.has(row.id))continue;
      const options=row.dependency?dependencies(row):[],dependency=options.find(other=>active.has(other.id))||options[0],needed=1+(dependency&&!active.has(dependency.id)?1:0);
      if(active.size+needed>limit)continue;
      active.add(row.id);if(dependency)active.add(dependency.id);
    }
    return{limit,count:eligible.length,active:new Set(eligible.filter(row=>active.has(row.id)).map(row=>row.id)),ineligible};
  }
  function derive(data,stats,loot=[],level,inferItem=CharacterEquipment.infer,attackContext={}) {
    loot=ItemChoices.project(loot,data?.equipmentState?.loadout);
    const c=choices(data.equipmentState),warnings=[],sources=[],attacks=[],seen=new Set(),names=new Set();
    const owned=loot.filter(e=>e&&Number(e.quantity)>0&&typeof e.id==='string'&&!seen.has(e.id)&&seen.add(e.id));
    const entries=owned.map(e=>({entry:e,item:e.item||{},choice:c.loadout.find(v=>v.id===e.id)||{id:e.id,equipped:false,attuned:false,ability:'auto',proficiency:'auto',mode:'normal'},mechanics:inferItem(e.item)}));
    const attunement=attunementState(data,owned,level);let armorEntry=null,shieldEntry=null,attuned=attunement.count,bonus=0;
    // Only owned items can consume an attunement slot. Quantity never multiplies bonuses.
    for(const r of entries){
      r.requiresAttunement=(typeof CharacterMagicItems!=='undefined'&&CharacterMagicItems.requiresAttunement(r.item))||!!r.item.attunement;
      r.magicActive=!r.requiresAttunement;
      if(r.requiresAttunement&&r.choice.attuned){r.magicActive=attunement.active.has(r.entry.id);if(!r.magicActive)warnings.push(r.item.name+': '+(attunement.ineligible.get(r.entry.id)||'exceeds '+(attunement.limit===3?'three':attunement.limit)+' attunement slots; magic inactive.'));}
      r.profile=profile(r.mechanics,data.build.edition,r.magicActive);
      r.companionCarried=(globalThis.CharacterCompanionEquipment||(typeof require==='function'?require('./character-companion-equipment'):null))?.carrier(data,r.entry.id)>=0;r.active=r.choice.equipped&&!r.companionCarried;
      if(!r.active)continue;
      const kind=r.mechanics.kind;
      if(kind==='armor'){
        if(armorEntry||!r.profile){r.active=false;warnings.push(r.item.name+': only one valid suit of armor can apply.');continue;}
        armorEntry=r;
      }
      if(kind==='shield'){
        if(shieldEntry){r.active=false;warnings.push(r.item.name+': only one shield can apply.');continue;}
        shieldEntry=r;
      }
      const name=String(r.item.name||r.entry.itemId).trim().toLowerCase();
      if(r.magicActive&&r.mechanics.acBonus){
        if(names.has(name)){warnings.push(r.item.name+': duplicate item AC bonus ignored.');}
        else {bonus+=r.mechanics.acBonus;sources.push({name:r.item.name,value:r.mechanics.acBonus});names.add(name);}
      }
      if(r.requiresAttunement&&!r.magicActive)warnings.push(r.item.name+': magical bonuses require attunement.');
    }
    let base=10+stats.mods.dex,baseLabel='Unarmored: 10 + DEX',unarmoredDefenseNote='',baseParts={armor:10,dex:stats.mods.dex,other:0,otherLabel:''};
    if(armorEntry){
      const p=armorEntry.profile;
      baseParts={armor:p.baseAC,dex:p.group==='heavy'?0:p.group==='medium'?Math.min(2,stats.mods.dex):stats.mods.dex,other:0,otherLabel:''};
      base=baseParts.armor+baseParts.dex;
      baseLabel=p.name;
    } else {
      const adobe=data.adobe||data.rulesChoices?.grants?.__adobe?.data||{};
      const rawClasses=Array.isArray(adobe.classLevels)&&adobe.classLevels.length?adobe.classLevels:[{classId:data.build?.classId,level:level||1,subclassId:''}];
      let remaining=level===undefined?20:Math.max(1,Math.min(20,Math.trunc(Number(level)||1)));const seenClasses=new Set(),classLevels=[];
      for(const entry of rawClasses){if(!entry)continue;const actual=Math.min(remaining,Math.max(0,Math.trunc(Number(entry.level)||0)));remaining-=actual;if(actual&&!seenClasses.has(entry.classId))classLevels.push({...entry,level:actual});seenClasses.add(entry.classId);}
      // Legacy multiclassing cannot grant Unarmored Defense a second time. The
      // revised rules instead permit choosing one of multiple AC formulas.
      const defenses=classLevels.filter(entry=>['barbarian','monk'].includes(entry.classId)),firstDefense=defenses[0]?.classId,modern=data.build?.edition==='2024',defenseAvailable=id=>modern?defenses.some(entry=>entry.classId===id):firstDefense===id;
      if(defenses.length>1)unarmoredDefenseNote=modern?'2024 multiclass armor calculation: use one eligible formula at a time, never combine them. The highest eligible formula is shown.':'2014 multiclass Unarmored Defense: '+(firstDefense==='barbarian'?'Barbarian':'Monk')+' is the first granting class. The later class does not grant a second Unarmored Defense formula.';
      const subclass=(id,sub,min=1)=>classLevels.some(entry=>entry.classId===id&&entry.subclassId===sub&&Number(entry.level||0)>=min);
      const formula=(armor,dex,other,label,shield=true,otherLabel='')=>({value:armor+dex+other,armor,dex,other,otherLabel,label,shield});
      const alternatives=[formula(10,stats.mods.dex,0,'Unarmored: 10 + DEX')];
      if(c.mageArmorActive)alternatives.push(formula(13,stats.mods.dex,0,'Mage Armor: 13 + DEX'));
      const race=stats.effects?.race||(typeof CharacterRules!=='undefined'?CharacterRules.races?.[data.build?.race]:null);
      if(race?.naturalArmor){
        const ability=race.naturalArmor.ability,mod=ability?Number(stats.mods?.[ability]||0):0;
        alternatives.push(formula(Number(race.naturalArmor.base||10),ability==='dex'?mod:0,ability&&ability!=='dex'?mod:0,(race.name||'Racial')+' natural armor',true,ability&&ability!=='dex'?ability.toUpperCase():''));
      }
      if(defenseAvailable('barbarian'))alternatives.push(formula(10,stats.mods.dex,stats.mods.con,'Barbarian Unarmored Defense',true,'CON'));
      if(defenseAvailable('monk')&&!shieldEntry)alternatives.push(formula(10,stats.mods.dex,stats.mods.wis,'Monk Unarmored Defense',false,'WIS'));
      if(data.build?.edition==='2014'&&subclass('sorcerer','draconic-bloodline',1))alternatives.push(formula(13,stats.mods.dex,0,'Draconic Resilience'));
      if(data.build?.edition==='2024'&&subclass('sorcerer','draconic-bloodline',3))alternatives.push(formula(10,stats.mods.dex,stats.mods.cha,'Draconic Resilience',true,'CHA'));
      const best=alternatives.sort((a,b)=>b.value-a.value)[0];
      base=best.value;baseLabel=best.label;baseParts={armor:best.armor,dex:best.dex,other:best.other,otherLabel:best.otherLabel};
    }
    const profs=stats.effects.proficiencies;
    if(armorEntry){
      const p=armorEntry.profile;
      if(!armorTrained(p.group,profs))warnings.push(p.name+': armor training not found; check STR/DEX penalties and spellcasting restrictions.');
      if(p.stealth)warnings.push(p.name+': disadvantage on Stealth.');
      if(p.strength>stats.scores.str&&(stats.carrying?.mode||data.adobe?.carrying?.mode||data.rulesChoices?.grants?.__adobe?.data?.carrying?.mode)!=='variant')warnings.push(p.name+': strength requirement not met; Movement includes the applicable speed rule and exceptions.');
    }
    let shield=shieldEntry?2:0;
    const raceForAC=stats.effects?.race||(typeof CharacterRules!=='undefined'?CharacterRules.races?.[data.build?.race]:null);
    if(raceForAC?.acBonus){
      const condition=raceForAC.acBonusCondition||'always',heavy=armorEntry?.profile?.group==='heavy';
      if(condition==='always'||condition==='not-heavy'&&!heavy)bonus+=Number(raceForAC.acBonus)||0;
    }
    if(shieldEntry&&!profs.some(v=>v.toLowerCase()==='shields')){
      warnings.push('Shield training not found'+(data.build.edition==='2024'?'; shield AC is inactive.':'; check armor penalties.'));
      if(data.build.edition==='2024'){shield=0;if(shieldEntry.magicActive){const source=sources.find(s=>s.name===shieldEntry.item.name);if(source){bonus-=source.value;sources.splice(sources.indexOf(source),1);}}}
    }
    const Martial=globalThis.CharacterMonkMartialArts||(typeof require==='function'?require('./character-monk-martial-arts'):null),martialArts=Martial?.state(data,level,entries);
    for(const r of entries){
      const w=r.profile,m=r.mechanics,ch=r.choice;
      if(m.kind!=='weapon'||!w||r.companionCarried)continue;
      const notes=[];
      let ability=ch.ability==='auto'?(w.props.includes('finesse')?(stats.mods.dex>stats.mods.str?'dex':'str'):w.rangeType==='ranged'?'dex':'str'):ch.ability;
      const Patrons=globalThis.CharacterWarlockSubclasses||(typeof require==='function'?require('./character-warlock-subclasses'):null),patron=Patrons?.derive(data,{level,mods:stats.mods});if(ch.ability==='auto'&&patron?.active&&patron.base==='hexblade'&&patron.pick('hex-weapon')===String(r.entry.id).toLowerCase().replace(/[^a-z0-9]+/g,'-')&&!w.props.includes('twoHanded'))ability='cha';
      const monkWeapon=martialArts?.active&&(Martial.weapon(w,martialArts.edition)||martialArts.kenseiWeapons?.includes(w.name));if(monkWeapon&&ch.ability==='auto')ability=w.rangeType==='ranged'&&!w.props.includes('finesse')&&!w.props.includes('thrown')?'dex':Martial.ability(stats.mods);
      let useTwo=w.props.includes('twoHanded')||ch.mode==='twoHanded'&&!!w.versatile;
      if(m.base==='lance')useTwo=ch.mode!=='mounted';
      const isThrown=ch.mode==='thrown'&&w.props.includes('thrown');
      const useVersatile=ch.mode==='twoHanded'&&w.versatile&&!isThrown;
      const trainedAuto=trained(w,profs),proficient=ch.proficiency==='yes'||ch.proficiency!=='no'&&trainedAuto;
      const Traditions=globalThis.CharacterWizardSubclasses||(typeof require==='function'?require('./character-wizard-subclasses'):null),tradition=Traditions?.derive(data,{level,mods:stats.mods}),song=tradition?.active&&['bladesinging','bladesinger-frhof'].includes(tradition.id)&&tradition.pick('song-active')==='active'&&Traditions.songAllowed(tradition,{entries});if(song&&tradition.modern&&proficient&&ch.ability==='auto')ability='int';const victory=song&&!tradition.modern&&tradition.level>=14&&w.rangeType==='melee'&&!isThrown?Math.max(1,stats.mods.int):0;
      const Specialists=globalThis.CharacterArtificerSubclasses||(typeof require==='function'?require('./character-artificer-subclasses'):null),specialist=Specialists?.derive(data,{level,mods:stats.mods}),MagicBridge=globalThis.CharacterMagicItems||(typeof require==='function'?require('./character-magic-items'):null);if(specialist?.active&&specialist.base==='battle-smith'&&ch.ability==='auto'&&r.magicActive&&(m.attackBonus||m.damageBonus||MagicBridge?.isMagical(r.item)))ability='int';
      const offhand=ch.mode==='offhand'&&w.props.includes('light');
      const ab=stats.mods[ability],extra=offhand?Math.min(0,ab):ab;
      const MonkSub=globalThis.CharacterMonkSubclasses||(typeof require==='function'?require('./character-monk-subclasses'):null),ks=MonkSub?.derive(data,{level,mods:stats.mods}),isKensei=ks?.kenseiWeapons?.includes(w.name),sharpen=isKensei&&ks.pick('sharpen-active')==='active'&&ks.pick('sharpened-type')===ks.kenseiWeapons.map(v=>v.toLowerCase().replace(/[^a-z0-9]+/g,'-')).find(v=>v===w.name.toLowerCase().replace(/[^a-z0-9]+/g,'-'))&&!(r.magicActive&&(m.attackBonus||m.damageBonus))?Math.min(3,ks.used('sharpen-bonus')):0;
      const Oaths=globalThis.CharacterPaladinSubclasses||(typeof require==='function'?require('./character-paladin-subclasses'):null),oath=Oaths?.derive(data,{level,mods:stats.mods}),sacred=oath?.active&&oath.id.startsWith('devotion')&&oath.pick('sacred-weapon-active')==='active'&&oath.pick('sacred-item')===String(r.entry.id).toLowerCase().replace(/[^a-z0-9]+/g,'-')&&(!oath.modern||w.rangeType==='melee')&&!/unconscious/i.test(data.conditions||'')?Math.max(1,stats.mods.cha):0,hate=oath?.active&&oath.id==='oathbreaker'&&oath.level>=7&&w.rangeType==='melee'&&!isThrown?Math.max(1,stats.mods.cha):0;
      const attack=sacred+sharpen+ab+(proficient?stats.pb:0)+(r.magicActive?m.attackBonus:0)+(w.rangeType==='ranged'?stats.feats.rangedBonus:0);
      const thrownStyle=isThrown&&(globalThis.CharacterClassFeatureChoices||(typeof require==='function'?require('./character-class-feature-choices'):null))?.styles(data,level).some(s=>s.id==='thrown-weapon-fighting')?2:0;if(thrownStyle)notes.push('Thrown Weapon Fighting: +2 damage on this thrown attack.');
      const damageBonus=thrownStyle+victory+hate+sharpen+extra+(r.magicActive?m.damageBonus:0);
      const ordinaryDie=useVersatile?w.versatile:w.damage,damageDie=monkWeapon?Martial.dice(ordinaryDie,martialArts.die):ordinaryDie;if(monkWeapon&&w.damage)notes.push(Martial.note(martialArts,damageDie));
      let damage=w.damage?`${damageDie}${damageBonus?' '+(damageBonus<0?'−':'+')+' '+Math.abs(damageBonus):''} ${w.damageType}${r.magicActive&&m.extraDamage?' + '+m.extraDamage:''}`:'Special action — resolve manually';
      let thrownDamage=null;
      if(isThrown&&r.magicActive&&m.magicWeaponProfile){
        const policy=m.magicWeaponProfile,target=attackContext.id===r.entry.id?attackContext.effect:'',dice=Object.hasOwn(policy.targets,target)?policy.targets[target]:0;
        if(dice){thrownDamage={dice:dice+'d8',type:policy.type,target};damage+=' + '+thrownDamage.dice+' '+thrownDamage.type;}
        else notes.push('Choose the actual target type in an attack reference for this weapon’s additional thrown-hit damage.');
        notes.push('Returning weapon: resolve its return after the attack; '+policy.range+' range.');
      }
      if(victory)notes.push('Song of Victory: +'+victory+' melee weapon damage while active.');
      if(sacred)notes.push('Sacred Weapon: +'+sacred+' attack; '+(oath.modern?'may use Radiant damage.':'counts as magical.'));if(hate)notes.push('Aura of Hate: +'+hate+' melee weapon damage.');
      if(sharpen)notes.push('Sharpen the Blade: +'+sharpen+' attack and damage while active.');if(isKensei&&ks.level>=6)notes.push('Kensei weapon counts as magical.');if(isKensei&&w.rangeType==='ranged'&&ks.pick('shot-active')==='active'){damage+=' + 1d4 '+w.damageType;notes.push('Kensei’s Shot: extra1d4 included on each hit this turn.');}
      if(useTwo&&shieldEntry)notes.push('Two hands required: stow shield before attacking.');
      if(w.props.includes('ammunition'))notes.push('Requires ammunition; consumption is manual.');
      if(w.props.includes('loading'))notes.push('Loading limits attacks.');
      if(w.props.includes('heavy')&&(w.edition==='2024'?stats.scores[w.rangeType==='ranged'?'dex':'str']<13:stats.effects.size==='Small'))notes.push('Heavy: disadvantage.');
      if(m.base==='lance')notes.push(w.edition==='2014'?'Disadvantage against targets within 5 ft; two hands unless mounted.':'Two hands unless mounted.');
      if(offhand)notes.push('Extra Light-weapon attack: confirm eligibility; positive ability damage omitted.');
      if(m.base==='net')notes.push(w.edition==='2024'?'2024 Net uses an action/attack replacement and a save; no weapon attack roll.':'2014 Net special attack restrictions apply.');
      if(w.mastery){const mastery=stats.weaponTraining?.masteries.find(v=>v.base===m.base);notes.push(mastery?'Mastery: '+w.mastery+' · unlocked ('+mastery.source+'); resolve the effect at the table.':'Mastery: '+w.mastery+' · not selected. Choose eligible Weapon Mastery on Abilities & Skills.');}
      attacks.push({id:r.entry.id,name:r.item.name,equipped:r.active,ability,proficient,attack:w.rangeType==='gear'?null:attack,damage,damageType:w.damageType||'',...(thrownDamage?{thrownDamage}:{}),range:isThrown||w.rangeType!=='melee'?w.range:(w.props.includes('reach')?'10':'5')+' ft',properties:w.props.join(', '),notes:[...notes,m.notes].filter(Boolean),edition:w.edition});
    }
    const styles=typeof CharacterClassFeatureChoices==='undefined'?[]:CharacterClassFeatureChoices.styles(data,level);
    for(const attack of attacks){
      const entry=entries.find(e=>e.entry.id===attack.id),profile=entry?.profile;
      if(!profile)continue;
      const crossbowFeat=(stats.feats?.reports||[]).find(r=>r.def.name==='Crossbow Expert'&&r.eligible&&!r.warnings.length&&['PHB','XPHB'].includes(r.def.source)),crossbow=/crossbow$/.test(entry.mechanics.base);if(crossbow&&crossbowFeat&&(crossbowFeat.def.source==='XPHB'||attack.proficient))attack.notes=attack.notes.map(note=>note==='Loading limits attacks.'?'Crossbow Expert: ignores Loading.':note);
      if(styles.some(s=>s.name==='Archery')&&profile.rangeType==='ranged'&&!stats.feats.rangedBonus)attack.attack+=2;
      if(styles.some(s=>s.name==='Dueling')&&profile.rangeType==='melee'&&!profile.props.includes('twoHanded')&&entry.choice.mode!=='twoHanded'&&!entries.some(e=>e.active&&e.entry.id!==attack.id&&e.mechanics.kind==='weapon'))attack.damage=attack.damage.replace(/^(\d+d\d+)(?: ([+−]) (\d+))?/,(_,dice,sign,n)=>{const total=(sign==='−'?-1:1)*Number(n||0)+2;return dice+(total?' '+(total<0?'−':'+')+' '+Math.abs(total):'');});
      if((styles.some(s=>s.name==='Two-Weapon Fighting')||crossbow&&crossbowFeat?.def.source==='XPHB')&&entry.choice.mode==='offhand'&&profile.props.includes('light')&&stats.mods[attack.ability]>0){attack.notes=attack.notes.map(note=>note.replace('positive ability damage omitted.',(styles.some(s=>s.name==='Two-Weapon Fighting')?'Fighting Style':'Crossbow Expert')+' adds your ability modifier to damage.'));attack.damage=attack.damage.replace(/^(\d+d\d+)(?: ([+−]) (\d+))?/,(_,dice,sign,n)=>dice+' + '+((sign==='−'?-1:1)*Number(n||0)+stats.mods[attack.ability]));}
    }
    // Format the separate paper damage cell only after all common style effects.
    for(const attack of attacks){attack.damageDice=attack.damageType?attack.damage.replace(' '+attack.damageType,''):attack.damage;if(attack.thrownDamage){attack.damageDice=attack.damageDice.replace(' '+attack.thrownDamage.type,'');attack.damageType=[...new Set([attack.damageType,attack.thrownDamage.type])].join(' / ');}}
    // Defense follows the owned armor actually worn, independent of the manual feat reminder.
    const defense=armorEntry&&(stats.feats.reports.some(r=>r.def.name==='Defense'&&r.automated?.length)||styles.some(s=>s.name==='Defense'))?1:0;
    return {entries,attacks,martialArts,unarmoredDefenseNote,mageArmorActive:c.mageArmorActive===true&&!armorEntry,warnings,attuned,attunementLimit:attunement.limit,base,baseParts,baseLabel,shield,bonus,defense,adjustment:0,sources,ac:base+shield+bonus+defense};
  }
  return {attunementContext,attunementLimit,attunementState,weapons,armor,normalize,infer,parseName,profile,choices,trained,armorTrained,derive};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CharacterEquipment;
