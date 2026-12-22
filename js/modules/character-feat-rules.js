/* Deterministic sheet effects. Situational combat resolution remains with the table. */
var CharacterFeatRules = (() => {
  const definitions=typeof CharacterFeatData!=='undefined'?CharacterFeatData:require('./character-feat-data');
  const Personal=typeof CharacterPersonalFeats!=='undefined'?CharacterPersonalFeats:require('./character-personal-feats');
  const Mechanics=typeof CharacterFeatMechanicsData!=='undefined'?CharacterFeatMechanicsData:require('./character-feat-mechanics-data');
  const damageTypes=['acid','cold','fire','force','lightning','necrotic','poison','psychic','radiant','thunder','bludgeoning','piercing','slashing'];
  const mechanicFacts=def=>def&&!def.personal?Mechanics.records[def.source+'|'+def.name]||{}:{};
  const resistanceChoices=def=>(mechanicFacts(def).spellPackages?.some(row=>row.resistance)?[]:mechanicFacts(def).resist||[]).filter(row=>row&&typeof row==='object'&&row.choose?.from?.every(type=>damageTypes.includes(type))).map(row=>({from:row.choose.from,count:Math.min(2,row.choose.count||1)}));
  function definition(data,id){const personal=Personal.definition(data,id),base=Object.hasOwn(definitions,id)?definitions[id]:null;return personal||(typeof CampaignRules==='undefined'?base:CampaignRules.definition(id,base));}
  const abilityKeys=['str','dex','con','int','wis','cha'];
  function choice(raw={}) {
    const safe=v=>typeof v==='string'?v.slice(0,100):'';
    return {option:Number.isInteger(raw.option)&&raw.option>=0&&raw.option<2?raw.option:0,abilities:[0,1].map(i=>abilityKeys.includes(raw.abilities?.[i])?raw.abilities[i]:''),training:[0,1,2].map(i=>safe(raw.training?.[i])),damageTypes:[0,1].map(i=>damageTypes.includes(raw.damageTypes?.[i])?raw.damageTypes[i]:''),spellClasses:Array.from({length:8},(_,i)=>['artificer','bard','cleric','druid','fighter','paladin','ranger','rogue','sorcerer','warlock','wizard'].includes(raw.spellClasses?.[i])?raw.spellClasses[i]:''),spellActive:Array.from({length:8},(_,i)=>raw.spellActive?.[i]===true),bookSpells:[...new Set((Array.isArray(raw.bookSpells)?raw.bookSpells:[]).filter(value=>typeof value==='string'&&value.length<=100))].slice(0,40),spellPackage:Number.isInteger(raw.spellPackage)&&raw.spellPackage>=0&&raw.spellPackage<20?raw.spellPackage:-1,castingAbility:abilityKeys.includes(raw.castingAbility)?raw.castingAbility:'',spellIds:Array.from({length:8},(_,i)=>safe(raw.spellIds?.[i])),expertise:safe(raw.expertise),confirmed:raw.confirmed===true,armored:raw.armored===true,used:Math.max(0,Math.min(99,Math.trunc(Number(raw.used)||0))),...(raw.ignorePrerequisites===true?{ignorePrerequisites:true}:{})};
  }
  function entries(data,level) {
    if((data.adobe||data.rulesChoices?.grants?.__adobe?.data)?.settings?.manual?.feat===true)return [];
    const seen={};const result=(data.rulesChoices?.feats||[]).map(id=>{seen[id]=(seen[id]||0)+1;return {id,key:id+(seen[id]>1?'--'+seen[id]:'')};});
    if(data.build.edition==='2014' && data.build.raceFeat) {
      const R=typeof CharacterRules!=='undefined'?CharacterRules:require('./character-rules');
      const race=R.races?.[data.build.race];
      if(data.build.race==='variant-human'||race?.feat){
        const id=Object.keys(definitions).find(id=>definitions[id].edition==='2014' && definitions[id].name.toLowerCase()===data.build.raceFeat.trim().toLowerCase());
        if(id)result.unshift({id,key:'variant',origin:true,originLabel:data.build.race==='variant-human'?'Variant Human':race?.name||'Race'});
      }
    }
    if(data.build.edition==='2024') {
      const B=typeof CharacterBackgrounds!=='undefined'?CharacterBackgrounds:require('./character-backgrounds');
      const background=B.get(data.build.background);
      const bg=background?.featChoices?.length?(background.featChoices.includes(data.build.backgroundFeat)?data.build.backgroundFeat:''):(background?.feat||data.build.backgroundFeat);
      const origins=[['origin-background',bg,'Background'],...(data.build.race==='human-2024'?[['origin-human',data.build.humanOriginFeat,'Human']]:[])];
      for(const [key,name,label] of origins.reverse())if(name) {
        const candidates=Object.keys(definitions).filter(id=>definitions[id].edition==='2024'&&definitions[id].name===name);
        const id=candidates.find(id=>definitions[id].source==='XPHB')||candidates[0];
        if(id)result.unshift({id,key,origin:true,managedOrigin:true,originLabel:label});
      }
    }
    const CFC=typeof CharacterClassFeatureChoices==='undefined'?null:CharacterClassFeatureChoices;
    for(const style of CFC?.styles(data,level)||[])if(style.featId&&!result.some(r=>r.id===style.featId))result.push({id:style.featId,key:'class-style-'+style.id,origin:true,classFeature:true,originLabel:'Class Fighting Style'});
    return result;
  }
  // Authored source-specific healing cues; these never spend or heal resources.
  function healerReminder(def,pb){
    if(def?.personal||def?.name!=='Healer'||!['PHB','XPHB'].includes(def?.source))return null;
    return {text:def.source==='XPHB'?'Healer · Battle Medic (Utilize)':'Healer · heal with kit (Action)',detail:def.source==='XPHB'?'Within 5 ft: spend one Healer’s Kit use; the target spends one Hit Die. Roll that die and heal its result + your Proficiency Bonus'+(Number.isFinite(pb)?' ('+pb+')':'')+'. Healing Rerolls: reroll a 1 on a healing die from this benefit or your spell; keep the new result. Resolve kit uses, the target’s die and HP at the table.':'Spend one Healer’s Kit use as an Action: heal 1d6 + 4 + the target’s maximum Hit Dice. That target must finish a Short or Long Rest before this healing can benefit it again. Stabilizing with the kit also restores 1 HP. Track kit uses, target recovery and HP at the table.'};
  }
  function trainingOptions(def,rules) {
    if(def.name==='Crafter')return rules.tools.filter(t=>(def.toolChoices||[]).includes(t.toLowerCase().replaceAll('’',"'"))).map(t=>'tool:'+t);
    if(def.name==='Musician')return rules.instruments.map(t=>'tool:'+t);
    if(def.name==='Linguist')return rules.languages.map(l=>'language:'+l);
    if(def.name==='Keen Mind')return ['arcana','history','investigation','nature','religion'].map(s=>'skill:'+s);
    return [];
  }
  function requirements(def,scores,level,confirmed) {
    if(!def.requirements.length)return [];
    const numeric=def.requirements.filter(r=>level>=r.level && (!r.ability.length || r.ability.some(a=>Object.entries(a).every(([k,v])=>abilityKeys.includes(k)&&Number.isFinite(v)&&scores[k]>=v))));
    if(!numeric.length)return ['Level / ability prerequisite is not met.'];
    return [];
  }
  function apply(data,level,effects,scores,skillNames,tools) {
    const masteredSchools=new Set(),reports=[],seen=new Map((effects.originFeats||[]).map(n=>[n.replace(/ \(.*\)$/,''),'2024'])), expertise=[],pb=Math.ceil(Math.max(1,Math.min(20,level))/4)+1;
    const R=typeof CharacterRules!=='undefined'?CharacterRules:require('./character-rules');
    const origins={};for(const n of effects.originFeats||[])origins[n]=(origins[n]||0)+1;
    let acBonus=0,rangedBonus=0,passiveBonus=0,speedBonus=0,athleteClimb=false;
    for(const entry of entries(data,level)) {
      const bundled=Object.hasOwn(definitions,entry.id)?definitions[entry.id]:null;
      const def=definition(data,entry.id);
      if(!def){reports.push({...entry,def:{name:entry.id,edition:'Unknown',source:'Reference',ability:[],requirements:[]},choice:choice(),warnings:['No bundled automation definition; selection preserved.'],automated:[]});continue;}
      const c=choice(data.rulesChoices?.effects?.[entry.key]),warnings=[],automated=[],identity=def.personal?'personal:'+entry.id:def.name==='Mobile'&&def.source==='PHB'?'Speedy':def.name;
      const report={...entry,def,choice:c,warnings,automated};reports.push(report);
      if(entry.managedOrigin){if(!origins[identity]){warnings.push('Duplicate or unavailable Origin feat: no effects applied.');continue;}origins[identity]--;}
      else {if(seen.has(identity)&&(!def.repeatable||seen.get(identity)!==def.edition)){warnings.push('Duplicate feat: no additional effects applied.');continue;}seen.set(identity,def.edition);}
      const moderatelyArmored=def.name==='Moderately Armored'&&['PHB','XPHB'].includes(def.source);
      const hasLightArmor=effects.proficiencies.some(v=>String(v).toLowerCase()==='light armor');
      const prerequisiteWarnings=requirements(def,scores,level,c.confirmed||(moderatelyArmored&&hasLightArmor));
      if(c.ignorePrerequisites)report.guidance=prerequisiteWarnings;else warnings.push(...prerequisiteWarnings);
      report.prerequisiteInfo=moderatelyArmored?['Light armor training: '+(hasLightArmor?'provided by your character choices.':'not detected; review your character’s training.')]:[];
      if(def.name==='War Caster'){
        const classes=data.adobe?.classLevels?.length?data.adobe.classLevels:[{classId:data.build.classId,level}];
        const spellcaster=classes.some(entry=>{const cls=R.classes[entry.classId];return cls?.caster&&Number(entry.level)>=(cls.caster==='half'&&data.build.edition==='2014'?2:1);})||!!effects.innate?.length||!!data.spells?.length||!!data.build.cantrip;
        report.prerequisiteInfo.push('Spellcasting: '+(spellcaster?'detected from your class, species or selected spells.':'not detected; review your spellcasting features.'));
      }
      if(def.source==='AU'&&def.name==='Boon of Magic School Mastery'){const school=spellPackage(def,c)?.name;if(school){if(masteredSchools.has(school))warnings.push('Choose a different mastered school for each copy of this feat.');else if(!warnings.length)masteredSchools.add(school);}}
      if(warnings.length)continue;
      report.eligible=true;
      if(def.name==='Weapon Master')automated.push('Weapon choices on Abilities & Skills');
      if(def.campaignEffects){const hp=def.campaignEffects.hpPerLevel*Math.max(1,Math.min(20,level));effects.hpBonus+=hp;if(hp)(effects.hpSources||=[]).push({kind:'feat',name:def.name,value:hp});speedBonus+=def.campaignEffects.speedBonus;if(hp)automated.push('Campaign feat HP +'+hp);if(def.campaignEffects.speedBonus)automated.push('Speed +'+def.campaignEffects.speedBonus+' ft');}
      if(def.name==='Resilient'&&def.source==='XPHB'&&(effects.saves.includes(c.abilities[0])||data.saves[c.abilities[0]]?.proficient)){warnings.push('Choose an ability without saving throw proficiency.');continue;}
      const option=def.ability[c.option]||def.ability[0];
      if(option){
        const increases={};for(const a of abilityKeys)if(option[a])increases[a]=option[a];
        const select=option.choose;
        if(select){
          const picks=c.abilities.slice(0,select.count||1);
          if(picks.some(a=>!select.from.includes(a)) || new Set(picks).size!==picks.length)warnings.push('Choose the required distinct abilities.');
          else for(const a of picks)increases[a]=(increases[a]||0)+(select.amount||1);
        }
        if(!warnings.length){
          report.abilityIncreases={...increases};report.abilityMaximum=option.max;report.appliedAbilityIncreases={};
          if(data.build.scoreMode==='base')for(const [a,n] of Object.entries(increases)){const applied=Math.max(0,Math.min(n,option.max-scores[a]));scores[a]+=applied;report.appliedAbilityIncreases[a]=applied;}
          automated.push('Ability increase (maximum '+option.max+'); '+(data.build.scoreMode==='base'?'included in totals':'reference only in Final totals mode'));
        }
      }
      if(def.armorTraining?.length){
        for(const type of def.armorTraining)effects.proficiencies.push({light:'Light armor',medium:'Medium armor',heavy:'Heavy armor',shield:'Shields'}[type]);
        automated.push('Armor training: '+def.armorTraining.map(type=>({light:'Light armor',medium:'Medium armor',heavy:'Heavy armor',shield:'Shields'}[type])).join(', '));
      }
      const facts=mechanicFacts(def),selectedPackage=spellPackage(def,c),capitalize=value=>value[0].toUpperCase()+value.slice(1);
      if(!warnings.length){
        const canonical=value=>String(value).toLowerCase().replace(/[^a-z0-9]/g,''),fixedTraining=(field,pool)=>facts[field]?.length===1?Object.entries(facts[field][0]).filter(([,value])=>value===true).flatMap(([name])=>{const match=pool.find(value=>canonical(value)===canonical(name));return match?[match]:[]}):[];
        for(const [field,target,pool]of [['skillProficiencies','skills',skillNames],['toolProficiencies','proficiencies',tools],['languageProficiencies','languages',R.languages]]){const grants=fixedTraining(field,pool);if(grants.length){effects[target].push(...grants);automated.push('Fixed '+field+': '+grants.join(', '));}}
        const fixedExpertise=fixedTraining('expertise',skillNames);if(fixedExpertise.length){expertise.push(...fixedExpertise);effects.skills.push(...fixedExpertise);automated.push('Expertise: '+fixedExpertise.join(', '));}
        const fixed=(facts.resist||[]).filter(value=>typeof value==='string'&&damageTypes.includes(value));
        if(selectedPackage?.resistance)fixed.push(selectedPackage.resistance);
        for(const group of resistanceChoices(def)){
          const picks=c.damageTypes.slice(0,group.count);
          if(picks.some(value=>!group.from.includes(value))||new Set(picks).size!==group.count)warnings.push('Choose '+group.count+' distinct permitted damage resistance'+(group.count===1?'':'s')+'.');
          else fixed.push(...picks);
        }
        if(fixed.length){effects.resistances=[...new Set([...effects.resistances,...fixed.map(capitalize)])];automated.push('Damage resistance: '+fixed.map(capitalize).join(', '));}
        const immunities=[...(facts.immune||[]).filter(value=>typeof value==='string'&&damageTypes.includes(value)).map(value=>capitalize(value)+' damage'),...(facts.conditionImmune||[]).filter(value=>typeof value==='string').map(capitalize)];
        if(immunities.length){effects.immunities=[...new Set([...(effects.immunities||[]),...immunities])];automated.push('Immunity: '+immunities.join(', '));}
        for(const sense of facts.senses||[])for(const [name,value]of Object.entries(sense))if(['darkvision','blindsight','truesight','tremorsense'].includes(name)&&Number.isFinite(value)&&value>0){effects[name]=Math.max(effects[name]||0,value);automated.push(name+' '+value+' ft');}
        for(const sense of facts.bonusSenses||[])if(Number.isFinite(sense.darkvision)&&sense.darkvision>0){effects.featDarkvisionBonus=(effects.featDarkvisionBonus||0)+sense.darkvision;automated.push('Darkvision range +'+sense.darkvision+' ft');}
      }
      if(facts.spellPackages?.length&&!selectedPackage)report.spellWarnings=['Choose one feat spell package.'];
      if(selectedPackage?.requiresKnownCantrip&&!c.confirmed)report.spellWarnings=['Confirm that you already know '+selectedPackage.requiresKnownCantrip+' before choosing its replacement cantrip.'];
      if(selectedPackage?.ability?.choose&&!selectedPackage.ability.choose.includes(c.castingAbility))report.spellWarnings=['Choose a casting ability for the granted feat spells.'];
      if(selectedPackage?.magicInitiateClass&&!magicInitiateMatches(data,selectedPackage.magicInitiateClass).length)report.spellWarnings=['Complete a 2024 Magic Initiate choice using this package’s class list first; both feats share that casting ability.'];
      if(selectedPackage){automated.push('Feat spell references and source-filtered choices');if([...(selectedPackage.grants||[]),...(selectedPackage.choices||[]),...(selectedPackage.auxResources||[])].some(row=>row.max))automated.push('Declared use counters and recovery');}
      const core=def.source==='PHB'||def.source==='XPHB'||def.source==='TCE';
      if(!core)continue;
      if(def.name==='Alert') {if(def.edition==='2024')effects.initiativeProficiency=true;effects.initiativeBonus=def.edition==='2014'?(effects.initiativeBonus||0)+5:Math.max(effects.initiativeBonus||0,pb);automated.push('Initiative');}
      if(def.name==='Tough'){if(!entry.managedOrigin){effects.hpBonus+=2*level;(effects.hpSources||=[]).push({kind:'feat',name:'Tough ('+def.edition+')',value:2*level});}automated.push('Maximum HP (+2 per level in Base mode)');}
      if(def.name==='Observant'&&def.edition==='2014'){passiveBonus+=5;automated.push('Passive Perception +5 (passive Investigation remains manual)');}
      if(def.name==='Resilient'&&!warnings.length){
        const a=c.abilities[0];
        if(a){effects.saves.push(a);automated.push('Saving throw proficiency');}
      }
      const train=(value,upgrade=false)=>{
        if(value.startsWith('skill:')&&skillNames.includes(value.slice(6))){
          const key=value.slice(6),rank=Math.max(data.skills[key]?.rank||0,effects.skills.includes(key)?1:0,expertise.includes(key)?2:0);
          if(upgrade&&rank>=1){if(rank>=2)warnings.push('Choose a skill without expertise.');else expertise.push(key);}
          else if(rank>=1)warnings.push('Choose an untrained skill.');else effects.skills.push(key);
          return;
        }
        if(!upgrade&&value.startsWith('tool:')&&tools.includes(value.slice(5))&&!effects.proficiencies.includes(value.slice(5))){effects.proficiencies.push(value.slice(5));return;}
        warnings.push('Choose valid, distinct training.');
      };
      if(def.name==='Skilled'){if(entry.managedOrigin){const values=(entry.key==='origin-human'?data.build.humanFeatChoices:data.build.backgroundFeatChoices)||[];if(values.length!==3||new Set(values).size!==3||values.some(value=>!(value.startsWith('skill:')&&skillNames.includes(value.slice(6))||value.startsWith('tool:')&&tools.includes(value.slice(5)))))warnings.push('Choose three valid, distinct skills/tools in your granted feat choices.');}else for(const value of c.training)train(value);automated.push('Three skill/tool proficiencies');}
      if(def.name==='Skill Expert'){
        train(c.training[0]);const key=c.expertise;
        if(skillNames.includes(key)&&(effects.skills.includes(key)||(data.skills[key]?.rank||0)>=1)&&!expertise.includes(key)&&(data.skills[key]?.rank||0)<2)expertise.push(key);
        else warnings.push('Choose a proficient skill without expertise.');
        automated.push('Skill proficiency and expertise');
      }
      if(def.name==='Observant'&&def.edition==='2024'){
        if(['skill:insight','skill:investigation','skill:perception'].includes(c.training[0]))train(c.training[0],true);else warnings.push('Choose Insight, Investigation or Perception.');automated.push('Proficiency or expertise in chosen skill');
      }
      if(def.name==='Keen Mind'&&def.edition==='2024'){
        if(trainingOptions(def,R).includes(c.training[0]))train(c.training[0],true);else warnings.push('Choose an eligible knowledge skill.');
        automated.push('Proficiency or expertise in the selected knowledge skill');
      }
      if(['Crafter','Musician'].includes(def.name)&&def.source==='XPHB'){
        const allowed=trainingOptions(def,R),seenChoices=new Set();
        for(const value of c.training){if(!allowed.includes(value)||seenChoices.has(value)){warnings.push('Choose three different eligible tools/instruments.');continue;}seenChoices.add(value);if(!effects.proficiencies.includes(value.slice(5)))effects.proficiencies.push(value.slice(5));}
        automated.push('Three tool/instrument proficiencies');
        if(def.name==='Musician')effects.traits.push(`Musician: eligible allies for the rest-end song: ${pb}. Assign their inspiration at the table.`);
      }
      if(def.name==='Linguist'&&def.source==='PHB'){
        const selected=new Set();for(const value of c.training){const language=value.slice(9);if(!trainingOptions(def,R).includes(value)||selected.has(value)||effects.languages.includes(language)){warnings.push('Choose three different new languages.');continue;}selected.add(value);effects.languages.push(language);}
        automated.push('Three selected languages');
      }
      if((def.name==='Mobile'&&def.source==='PHB')||(def.name==='Speedy'&&def.source==='XPHB')){speedBonus+=10;automated.push('Walking speed +10 ft');}
      if(def.name==='Athlete'&&def.source==='XPHB'){athleteClimb=true;automated.push('Climb speed equals effective walking speed');}
      if(def.name==='Boon of Speed'&&def.source==='XPHB'){speedBonus+=30;automated.push('Walking speed +30 ft');}
      if(def.name==='Boon of Fortitude'&&def.source==='XPHB'){effects.hpBonus+=40;(effects.hpSources||=[]).push({kind:'feat',name:'Boon of Fortitude',value:40});automated.push('Maximum HP +40 in Base mode');}
      if(def.name==='Boon of Skill'&&def.source==='XPHB'){
        effects.skills.push(...skillNames);const key=c.expertise;
        if(skillNames.includes(key)&&!expertise.includes(key)&&(data.skills[key]?.rank||0)<2)expertise.push(key);else warnings.push('Choose one skill without expertise.');
        automated.push('Proficiency in all skills and one expertise');
      }
      if(resource(def,level))automated.push('Tracked feature uses and recovery');
      if(def.name==='Archery'&&def.edition==='2024'){rangedBonus=2;automated.push('Ranged weapon attack +2');}
      if(def.name==='Defense'&&def.edition==='2024'){if(c.armored)acBonus=1;automated.push('AC +1 while confirmed wearing Light/Medium/Heavy armor (entered AC must exclude this bonus)');}
      if(def.name==='Boon of Truesight'&&def.edition==='2024'){effects.traits.push('Boon of Truesight: Truesight 60 ft.');automated.push('Truesight 60 ft');}
    }
    for(const report of reports){const facts=spellPackage(report.def,report.choice);if(facts?.requiredFeat&&!featDependency(facts,reports))report.spellWarnings=['Complete '+facts.requiredFeat.name+' and its college/package first.'];if(facts?.inheritFeat&&!abilityKeys.includes(dependentSpellAbility(facts,reports)))report.spellWarnings=['Complete '+facts.inheritFeat.name+(facts.inheritFeat.package?' ('+facts.inheritFeat.package+')':'')+' and its casting-ability choice first.'];}
    effects.speed+=speedBonus;
    if(athleteClimb)effects.climb=Math.max(effects.climb,effects.speed);
    effects.proficiencies=[...new Set(effects.proficiencies)];effects.skills=[...new Set(effects.skills)];effects.saves=[...new Set(effects.saves)];
    for(const r of reports)for(const message of [...r.warnings,...(r.guidance||[])])effects.warnings.push(r.def.name+': '+message);
    return {reports,expertise,acBonus,rangedBonus,passiveBonus,speedBonus};
  }
  function magicInitiateMatches(data,classId){const C=globalThis.CharacterCatalog||(typeof require==='function'?require('./character-catalog'):null);return C.grants(data).filter(grant=>grant.edition==='2024').map(grant=>C.validateGrant(grant,data.rulesChoices?.grants?.[grant.key],data)).filter(result=>!result.errors.length&&result.classId===classId);}
  function spellPackage(def,c=choice()){const facts=mechanicFacts(def);return facts.spells||facts.spellPackages?.[c.spellPackage]||null;}
  function featDependency(facts,reports){
    const required=facts?.inheritFeat||facts?.requiredFeat;if(!required)return null;
    const matches=reports.filter(report=>report.eligible&&!report.warnings.length&&report.def.source===required.source&&report.def.name===required.name&&(!required.package||spellPackage(report.def,report.choice)?.name===required.package)&&(!required.requirePackage||spellPackage(report.def,report.choice)));return matches.length===1?matches[0]:null;
  }
  function casterProfiles(data,level){const S=globalThis.CharacterSpellcasting||(typeof require==='function'?require('./character-spellcasting'):null);return S.profiles(data,level,data.abilities).filter(profile=>!['innate','none'].includes(profile.mode)&&profile.maxSpellLevel>0);}
  function mascotForm(data,{level=1,reports}={}){
    reports=featureReports(data,{level,reports});for(const report of reports){const facts=spellPackage(report.def,report.choice);if(!report.eligible||report.warnings.length||!facts?.mascots)continue;const parent=featDependency(facts,reports),college=parent?spellPackage(parent.def,parent.choice)?.name?.split(' ')[0]:'';if(facts.mascots[college])return facts.mascots[college];}return'';
  }
  function classSpellOptions(data,level,catalogue,classId){
    const S=globalThis.CharacterSpellcasting||(typeof require==='function'?require('./character-spellcasting'):null);return new Set(casterProfiles(data,level).filter(profile=>!classId||profile.classId===classId).flatMap(profile=>S.eligibleSpells({...profile,maxSpellLevel:9},catalogue).map(spell=>spell.id)));
  }
  function dependentSpellAbility(facts,reports){
    const parent=featDependency(facts,reports);if(!parent)return null;const ability=spellPackage(parent.def,parent.choice)?.ability;if(ability?.choose&&!ability.choose.includes(parent.choice.castingAbility))return null;return typeof ability==='string'?(ability==='inherit'?parent.choice.abilities[0]:ability):parent.choice.castingAbility;
  }
  function spellSlotReach(data,level=1){
    const S=globalThis.CharacterSpellcasting||(typeof require==='function'?require('./character-spellcasting'):null),P=globalThis.CharacterProgression||(typeof require==='function'?require('./character-progression'):null),profiles=S.profiles(data,level,data.abilities).filter(profile=>!['innate','none'].includes(profile.mode)&&profile.maxSpellLevel>0),ids=new Set(profiles.map(profile=>profile.classId)),entries=S.classEntries(data,level).filter(entry=>ids.has(entry.classId)),slots=P.spellSlots(entries,data.build?.edition);
    return Math.max(0,...profiles.map(profile=>profile.maxSpellLevel),...slots.flatMap((count,index)=>count?[index+1]:[]));
  }
  function spellChoices(def,c=choice(),level=1,data={}) {
    const C=globalThis.CharacterCatalog||(typeof require==='function'?require('./character-catalog'):null),catalogue=C?.data?.spells||[],schools={a:'Abjuration',c:'Conjuration',d:'Divination',e:'Enchantment',v:'Evocation',i:'Illusion',n:'Necromancy',t:'Transmutation'};let offset=0;
    return (spellPackage(def,c)?.choices||[]).map(grant=>{
      const p=grant.pool,M=globalThis.CharacterModifiers||(typeof require==='function'?require('./character-modifiers'):null),basePB=Math.ceil(Math.max(1,Math.min(20,Number(level)||1))/4)+1,pb=M?M.proficiency(data,basePB):basePB,count=p.countFrom==='proficiency'?Math.min(8,pb):p.countFrom==='half-proficiency'?Math.max(0,Math.min(8,Math.floor(pb/2))):Math.max(1,Math.min(8,p.count||1)),start=offset;offset+=count;
      const castingClasses=p.chooseClass?casterProfiles(data,level):[],selectedClass=castingClasses.find(profile=>profile.classId===c.spellClasses[start]),classIds=p.classesFromCharacter?(p.chooseClass&&!selectedClass?new Set():classSpellOptions(data,level,catalogue,selectedClass?.classId)):null,slotReach=p.maxSlot?spellSlotReach(data,level):9;
      const options=catalogue.filter(spell=>(!classIds||classIds.has(spell.id))&&spell.level<=slotReach&&(!p.actionTime||/^(?:1 )?action(?:$|,| or )/i.test(spell.casting||''))&&spell.edition===(p.classEdition?(data.build?.edition==='2024'?'2024':'2014'):def.edition)&&(!p.levels||p.levels.includes(spell.level))&&(!p.classes||p.classes.some(id=>(spell.classesByEdition?.[def.edition]||spell.classes||[]).includes(id)))&&(!p.schools||p.schools.some(id=>schools[id]===spell.school))&&(!p.ritual||spell.ritual)&&(!p.attack||spell.combat?.attack)&&(!p.names||p.names.some(name=>name.split('|')[0].replace(/#.*$/,'').toLowerCase()===spell.name.toLowerCase())));
      return{...grant,start,count,options,...(p.chooseClass?{castingClasses,castingClass:selectedClass?.classId||'',classAbility:selectedClass?.ability||''}:{})};
    }).filter(group=>group.count>0&&group.start+group.count<=8);
  }
  function applyAbilityOverride(data,result,before,scores){
    const R=typeof CharacterRules!=='undefined'?CharacterRules:require('./character-rules'),state=R.abilityOverrideState('feats',data.build,result.reports);
    if(state.enabled){
      for(const report of result.reports)if(report.abilityIncreases){
        report.automaticAbilityIncreases={...report.appliedAbilityIncreases};report.appliedAbilityIncreases={};report.abilityScoreOverride=true;
        report.automated=report.automated.map(note=>note.startsWith('Ability increase (maximum ')?'Ability increase: replaced by the custom Feat bonus row.':note);
      }
      if(data.build.scoreMode==='base')for(const key of abilityKeys)scores[key]=R.applyAbilityBonus(before[key],data.build.abilityOverrides.feats.values[key],state.maximum);
    }
    return state;
  }
  function featureReports(data,{level=1,reports}={}){
    if(Array.isArray(reports))return reports;
    if(!data?.build||!entries(data,level).length)return[];
    const R=typeof CharacterRules!=='undefined'?CharacterRules:require('./character-rules'),M=globalThis.CharacterSheetModel||(typeof require==='function'?require('./character-sheet-model'):null),copy=M.normalize(data);copy.adobe=data.adobe||data.rulesChoices?.grants?.__adobe?.data||{};
    const effects=R.evaluate(copy,level,Object.keys(M.skills)),scores={...copy.abilities},origin=R.abilityOverrideState('origin',copy.build,effects.asi,copy.build.edition==='2024'?copy.background:copy.species);
    if(copy.build.scoreMode==='base')for(const key of abilityKeys){
      scores[key]=R.applyAbilityBonus(scores[key],origin.enabled?copy.build.abilityOverrides.origin.values[key]:effects.asi[key]||0,20);
      scores[key]=R.applyAbilityBonus(scores[key],copy.build.abilityAdjustments[key].level,20);
    }
    const before={...scores},result=apply(copy,level,effects,scores,Object.keys(M.skills),R.tools);applyAbilityOverride(copy,result,before,scores);return result.reports;
  }
  function bookOptions(def,c=choice(),level=1){
    const book=spellPackage(def,c)?.copyBook,C=globalThis.CharacterCatalog||(typeof require==='function'?require('./character-catalog'):null);if(!book)return[];
    return(C?.data?.spells||[]).filter(spell=>spell.edition===def.edition&&spell.ritual&&spell.level>=1&&spell.level<=Math.min(9,Math.ceil(level/2))&&(spell.classesByEdition?.[def.edition]||spell.classes||[]).includes(book.classId));
  }
  function expandedSpells(data,{level=1,reports}={}){
    if(!data?.build||!entries(data,level).some(entry=>mechanicFacts(definition(data,entry.id)).expandedSpells?.length))return[];
    const C=globalThis.CharacterCatalog||(typeof require==='function'?require('./character-catalog'):null),catalogue=C?.data?.spells||[];
    reports=featureReports(data,{level,reports});
    return reports.filter(report=>report.eligible&&!report.warnings.length&&report.def.edition===data.build.edition).flatMap(report=>(mechanicFacts(report.def).expandedSpells||[]).flatMap(row=>row.spells.flatMap(ref=>{const [name,source='phb']=ref.split('|'),spell=catalogue.find(spell=>spell.name.toLowerCase()===name.toLowerCase()&&spell.source.toLowerCase()===source.toLowerCase());return spell?[{...spell,expandedBy:report.def.name}]:[];})));
  }
  function spellGrants(data,{level=1,reports,includeInactive=false}={}) {
    const C=globalThis.CharacterCatalog||(typeof require==='function'?require('./character-catalog'):null),catalogue=C?.data?.spells||[];
    reports=featureReports(data,{level,reports});
    return reports.flatMap(report=>{
      const c=report.choice,facts=spellPackage(report.def,c);if(!facts||!report.eligible||report.warnings.length||facts.requiredFeat&&!featDependency(facts,reports))return[];
      if(facts.requiresKnownCantrip&&!c.confirmed)return[];
      let ability=typeof facts.ability==='string'?(facts.ability==='inherit'?c.abilities[0]:facts.ability):c.castingAbility;
      if(facts.inheritFeat)ability=dependentSpellAbility(facts,reports);
      if(facts.magicInitiateClass){const matches=magicInitiateMatches(data,facts.magicInitiateClass);if(matches.length!==1)return[];ability=matches[0].ability;}
      const validAbility=abilityKeys.includes(ability)&&(!facts.ability?.choose||facts.ability.choose.includes(ability));if(!validAbility&&!facts.choices.some(grant=>grant.pool.chooseClass))return[];
      const selected=spellChoices(report.def,c,level,data).flatMap(group=>{const picks=c.spellIds.slice(group.start,group.start+group.count).map((id,index)=>({id,index})),chosen=picks.filter(pick=>pick.id);if(new Set(chosen.map(pick=>pick.id)).size!==chosen.length||!group.pool.countFrom&&(chosen.length!==group.count||chosen.some(pick=>!group.options.some(spell=>spell.id===pick.id))))return[];return chosen.flatMap(({id,index})=>{const spell=group.options.find(spell=>spell.id===id);return spell?[{...group,active:!group.activation||c.spellActive[group.start+index]===true,ref:spell.name+'|'+spell.source}]:[];});});
      const copied=facts.copyBook?bookOptions(report.def,c,level).filter(spell=>c.bookSpells.includes(spell.id)).map(spell=>({ref:spell.name+'|'+spell.source,unlock:1,usage:'Copied ritual; ritual-only casting requires your ritual book and 10 extra minutes'})):[];
      const slotReach=facts.grants.some(grant=>grant.slotLevel)?spellSlotReach(data,level):0;
      return [...facts.grants,...selected,...copied].filter(grant=>(!grant.slotLevel||grant.slotLevel<=slotReach)&&grant.unlock<=level&&(includeInactive||!grant.activation||grant.active)).flatMap(grant=>{
        const grantAbility=grant.classAbility||ability;if(!abilityKeys.includes(grantAbility)||!grant.classAbility&&!validAbility)return[];
        const [name,source='phb']=grant.ref.replace(/#.*$/,'').split('|'),spell=catalogue.find(row=>row.name.toLowerCase()===name.toLowerCase()&&row.source.toLowerCase()===source.toLowerCase());
        if(!spell)return[];
        const token=report.key.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,45),pool=grant.sharedPool?'aux-'+grant.sharedPool:spell.id.slice(-16),id='feat-spell-'+token+'-'+pool,key='feat:'+token+':'+pool+'-used';
        const parent=featDependency(facts,reports),college=parent?spellPackage(parent.def,parent.choice)?.name?.split(' ')[0]:'',mascot=facts.mascots?.[college],notes=(mascot?'Your '+college+' familiar form is '+mascot+'. ':'')+({
          'FRHoF|Emerald Enclave Fledgling':'Speak with Animals is always prepared. An eligible ritual casting lasts 8 hours; this feat grants no separate free-casting pool.',
          'EFA|Boon of Siberys':'The free casting needs no spell components. Select one spell when gaining this feat; suggested dragonmarks do not restrict the choice.',
          'SatO|Scion of the Outer Planes':'This cantrip needs no material components. The selected plane also determines resistance.',
          'DSotDQ|Divinely Favored':'Select the spell package matching your alignment; you may use a holy symbol as a spellcasting focus for spells using this feat’s casting ability.',
          'DSotDQ|Initiate of High Sorcery':'The selected moon determines the two available level-1 spell choices.',
          'AU|Magic Connoisseur':'This package must match your selected 2024 Magic Initiate list and casting ability. Replace a chosen spell only when gaining a level.',
          'SCC|Strixhaven Initiate':'Choose the package for your college and two selected cantrips; it grants one free level-1 casting per Long Rest.',
          'MTF|Svirfneblin Magic':'Nondetection is self-only and needs no material component.',
          'RHW|Second Skin':'Free Alter Self needs no components or Concentration; resolve forced transformations at the table.',
          'FRHoF|Enclave Magic':'The free Beast Sense casting needs no Concentration.',
          'LFL|Child of the Sun':'Damage cannot break Concentration on the free Faerie Fire casting.',
          'AU|Familiar Friend':'The free Find Familiar casting needs no material components.',
          'RHW|Gathered Whispers':'Message needs no material components; the free Augury casting needs no components.',
          'RHW|Living Shadow':'Mage Hand needs no spell components.',
          'RHW|Touch of Death':'Chill Touch needs no spell components.',
          'TCE|Telepathic':'The free Detect Thoughts casting needs no components.',
          'XPHB|Telepathic':'The free Detect Thoughts casting needs no components.',
          'TCE|Telekinetic':'Mage Hand needs no verbal or somatic components; resolve its invisible hand and any existing-cantrip range extension at the table.',
          'XPHB|Telekinetic':'Mage Hand needs no verbal or somatic components, may be invisible, and gains 30 ft of range and allowed distance.'
        }[report.def.source+'|'+report.def.name]||'');
        return[{...grant,spell,ability:grantAbility,id,key,token:'feat-'+token+(grant.castingClass?'-'+grant.castingClass:''),source:report.def.name+' · '+report.def.source+(grant.castingClass?' · '+grant.castingClass[0].toUpperCase()+grant.castingClass.slice(1):''),usage:(grant.resets?.includes('short')?'Once per Short or Long Rest':grant.usage)+(notes?'; '+notes:'')+(facts.instructions?'; '+facts.instructions:'')}];
      }).filter(grant=>{const used=(data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).classFeatureChoices?.[grant.key]?.[0];return includeInactive||!grant.hideWhenSpent||/^\d{1,3}$/.test(used||'')&&Number(used)<grant.max||!used;}).reduce((all,grant)=>{const prior=all.find(other=>other.spell.id===grant.spell.id);if(!prior)all.push(grant);else if(grant.max&&!prior.max){prior.max=grant.max;prior.resets=grant.resets;prior.usage+='; '+grant.usage;}return all;},[]);
    });
  }
  function spellResources(data,context={}) {
    const stored=(data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).classFeatureChoices||{},reports=featureReports(data,context);
    const grants=spellGrants(data,{...context,reports,includeInactive:true}).filter(grant=>grant.max).map(grant=>({id:grant.id,key:grant.key,name:grant.source+' · '+grant.spell.name,source:grant.source,max:grant.max,resets:grant.resets,spellCasting:true,useDisabled:!!grant.activation&&!grant.active,useLabel:grant.useLabel||'Use free casting',undoLabel:grant.undoLabel||'Undo free casting',unit:grant.unit||'free castings',description:grant.usage+'; '+grant.ability.toUpperCase()+'. Casting and targeting remain explicit; the counter does not spend a spell slot.'}));
    const auxiliary=reports.filter(report=>report.eligible&&!report.warnings.length).flatMap(report=>{const selected=spellPackage(report.def,report.choice),token=report.key.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,45);return(selected?.requiredFeat&&!featDependency(selected,reports)?[]:selected?.auxResources||[]).filter(row=>!row.unlock||row.unlock<=(context.level||1)).map(row=>({...row,id:'feat-spell-'+token+'-'+row.id,key:'feat:'+token+':aux-'+row.id+'-used',source:report.def.name+' · '+report.def.source}));});
    return[...grants,...auxiliary].map(grant=>{const raw=stored[grant.key]?.[0],used=/^\d{1,3}$/.test(raw||'')?Number(raw):grant.counterFailClosed&&raw!==undefined?grant.max:0;return{...grant,name:grant.name+(grant.useDisabled?' (inactive)':''),className:'Feat',level:context.level||1,useLabel:grant.useLabel||'Use feature',undoLabel:grant.undoLabel||'Undo use',used,remaining:Math.max(0,grant.max-used),recovery:grant.resets.includes('short')?'Short or Long Rest':'Long Rest',unit:grant.unit||'uses'};});
  }
  function resource(def,level=1) {
    if(!def||def.personal)return null;
    if(def?.name==='Lucky'&&['PHB','XPHB'].includes(def.source))return {label:'Luck points',max:def.edition==='2014'?3:Math.ceil(Math.max(1,Math.min(20,Number(level)||1))/4)+1,resets:['long']};
    const Reactions=globalThis.CharacterFeatReactions||(typeof require==='function'?require('./character-feat-reactions'):null),reactionPool=Reactions?.resource(def,level);if(reactionPool)return reactionPool;
    if(def.name==='Martial Adept'&&def.source==='PHB')return {label:'Superiority die · d6',max:1,resets:['short','long']};
    if(def.name==='Strike of the Giants'&&def.source==='BGG')return {label:'Giant strikes',max:Math.ceil(Math.max(1,Math.min(20,Number(level)||1))/4)+1,resets:['long']};
    if(def.name==='Savage Attacker'&&def.source==='PHB')return {label:'Melee weapon damage reroll',max:1,resets:['turn']};
    if(!def || def.edition!=='2024')return null;
    const r={'Boon of Fortitude':{label:'Extra healing (apply the CON bonus when eligible)',resets:['turn']},'Boon of Fate':{label:'Improve Fate',resets:['initiative','short','long']},'Boon of Combat Prowess':{label:'Peerless Aim',resets:['turn']},'Grappler':{label:'Punch and Grab',resets:['turn']},'Savage Attacker':{label:'Extra damage roll',resets:['turn']}}[def.name]||null;
    return r?{max:1,...r}:null;
  }
  function setUsed(data,key,value,{level=1,reports=[]}={}) {
    const report=reports.find(row=>row.key===key),selected=entries(data,level).find(row=>row.key===key),pool=report&&resource(report.def,level);
    if(!selected||selected.id!==report?.id||!pool||!Number.isInteger(value)||value<0)return false;
    const previous=choice(data.rulesChoices?.effects?.[key]);if(value>pool.max&&value>=previous.used||value>previous.used&&report.warnings?.length)return false;
    data.rulesChoices.effects[key]={...previous,used:value};return true;
  }
  function remove(data,key) {
    const before=entries(data).filter(e=>!e.origin),index=before.findIndex(e=>e.key===key);
    if(index<0)return;
    const removed=definitions[before[index].id];if(removed?.source==='ABH'&&removed.name==='Boon of Misty Escape')(globalThis.CharacterFeatForms||(typeof require==='function'?require('./character-feat-forms'):null))?.end(data,{ownerKey:before[index].key});
    const oldEffects={...data.rulesChoices.effects},oldGrants={...data.rulesChoices.grants};
    for(const e of before){delete data.rulesChoices.effects[e.key];delete data.rulesChoices.grants[e.key];}
    data.rulesChoices.feats.splice(index,1);before.splice(index,1);
    entries(data).filter(e=>!e.origin).forEach((e,i)=>{
      if(oldEffects[before[i].key])data.rulesChoices.effects[e.key]=oldEffects[before[i].key];
      if(oldGrants[before[i].key])data.rulesChoices.grants[e.key]=oldGrants[before[i].key];
    });
  }
  function reset(data,event,context) {
    const CFC=typeof CharacterClassFeatureChoices!=='undefined'?CharacterClassFeatureChoices:require('./character-class-feature-choices');CFC.resetClassResources(data,event,context);
    if(event==='long')for(const [key,grant] of Object.entries(data.rulesChoices.grants||{}))if(!key.startsWith('__'))grant.used=0;
    for(const e of entries(data))if(resource(definitions[e.id])?.resets.includes(event)&&data.rulesChoices.effects[e.key])data.rulesChoices.effects[e.key].used=0;
  }
  function addManual(data,feat){
    let key=feat.id;
    if(data.build.edition==='2014'&&data.build.race==='variant-human'&&feat.edition==='2014'&&!feat.personal&&!data.build.raceFeat){data.build.raceFeat=feat.name;key='variant';}
    else {if(data.rulesChoices.feats.length>=30)throw Error('Maximum 30 additional feats.');data.rulesChoices.feats.push(feat.id);const count=data.rulesChoices.feats.filter(id=>id===feat.id).length;if(count>1)key+='--'+count;}
    data.rulesChoices.effects[key]=choice({...data.rulesChoices.effects[key],ignorePrerequisites:true});return key;
  }
  return {healerReminder,reports:featureReports,definitions,definition,choice,entries,trainingOptions,resistanceChoices,mechanicFacts,spellPackage,spellChoices,spellSlotReach,mascotForm,bookOptions,expandedSpells,spellGrants,spellResources,apply,applyAbilityOverride,resource,setUsed,reset,remove,addManual};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=CharacterFeatRules;
