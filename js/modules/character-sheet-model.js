/* Framework-independent character sheet data and calculations. */
var CharacterSheetModel = (() => {
  const ClassChoices=typeof CharacterClassFeatureChoices!=='undefined'?CharacterClassFeatureChoices:require('./character-class-feature-choices');
  const AttackProgression=typeof CharacterAttackProgression!=='undefined'?CharacterAttackProgression:require('./character-attack-progression');
  const Actions=typeof CharacterActions!=='undefined'?CharacterActions:require('./character-actions');
  const Play=typeof CharacterPlayRules!=='undefined'?CharacterPlayRules:require('./character-play-rules');
  const Rules = typeof CharacterRules !== 'undefined' ? CharacterRules : require('./character-rules');
  const Catalog = typeof CharacterCatalog !== 'undefined' ? CharacterCatalog : require('./character-catalog');
  const Feats=typeof CharacterFeatRules!=='undefined'?CharacterFeatRules:require('./character-feat-rules');
  const ItemChoices=typeof CharacterMagicItemChoices!=='undefined'?CharacterMagicItemChoices:require('./character-magic-item-choices');
  const Equipment=typeof CharacterEquipment!=='undefined'?CharacterEquipment:require('./character-equipment');
  const Magic=typeof CharacterMagicItems!=='undefined'?CharacterMagicItems:typeof require==='function'?require('./character-magic-items'):null;
  const abilities = {
    str: 'Strength',
    dex: 'Dexterity',
    con: 'Constitution',
    int: 'Intelligence',
    wis: 'Wisdom',
    cha: 'Charisma'
  };
  const skills = {
    acrobatics: [
      'Acrobatics',
      'dex'
    ],
    animalHandling: [
      'Animal Handling',
      'wis'
    ],
    arcana: [
      'Arcana',
      'int'
    ],
    athletics: [
      'Athletics',
      'str'
    ],
    deception: [
      'Deception',
      'cha'
    ],
    history: [
      'History',
      'int'
    ],
    insight: [
      'Insight',
      'wis'
    ],
    intimidation: [
      'Intimidation',
      'cha'
    ],
    investigation: [
      'Investigation',
      'int'
    ],
    medicine: [
      'Medicine',
      'wis'
    ],
    nature: [
      'Nature',
      'int'
    ],
    perception: [
      'Perception',
      'wis'
    ],
    performance: [
      'Performance',
      'cha'
    ],
    persuasion: [
      'Persuasion',
      'cha'
    ],
    religion: [
      'Religion',
      'int'
    ],
    sleightOfHand: [
      'Sleight of Hand',
      'dex'
    ],
    stealth: [
      'Stealth',
      'dex'
    ],
    survival: [
      'Survival',
      'wis'
    ]
  };
  const text = value => String(value ?? '').slice(0, 12000);
  const number = (value, fallback = 0, min = -1000, max = 1000000) => Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Math.trunc(Number(value)))) : fallback;
  const mod = value => Math.floor((number(value, 10, 1, 30) - 10) / 2);
  const proficiency = level => 2 + Math.floor((number(level, 1, 1, 20) - 1) / 4);
  const signed = value => (value >= 0 ? '+' : '') + value;
  const textFields = [
    'species',
    'background',
    'alignment',
    'experience',
    'appearance',
    'personality',
    'ideals',
    'bonds',
    'flaws',
    'backstory',
    'allies',
    'enemies',
    'notes',
    'features',
    'languages',
    'proficiencies',
    'resistances',
    'conditions',
    'equipment',
    'hitDice',
    'resources'
  ];
  const numberFields = {
    ac: 10,
    speed: 30,
    hpMax: 0,
    hpCurrent: 0,
    hpTemp: 0,
    initiativeBonus: 0,
    spellAttackBonus: 0,
    spellDCBonus: 0,
    deathSuccess: 0,
    deathFailure: 0,
    passiveBonus: 0
  };
  function normalize(raw = {}) {
    raw = raw && typeof raw === 'object' ? raw : {};
    const result = {
      personalGear: (Array.isArray(raw.personalGear)?raw.personalGear:[]).filter(g=>g&&typeof g==='object').slice(0,200).map((g,i)=>({
        id: 'personal-'+String(g.id||i).replace(/^personal-/, '').replace(/[^a-zA-Z0-9_-]/g,'').slice(0,80),
        name: String(g.name||'Item').slice(0,160), quantity: number(g.quantity,1,0,9999),
        weight: Math.max(0,Math.min(99999,Number(g.weight)||0)), location: String(g.location||'Backpack').slice(0,80),
        ...(['left','right'].includes(g.inventorySide)?{inventorySide:g.inventorySide}:{}),
        carried: g.carried!==false, notes: String(g.notes||'').slice(0,500),
        edition: g.edition==='2024'?'2024':'2014'
      })).filter((g,i,a)=>a.findIndex(x=>x.id===g.id)===i),
      actions: Actions.normalize(raw.actions),
      profile: Play.normalizeProfile(raw.profile),
      advancement: Play.normalizeAdvancement(raw.advancement),
      equipmentState: Equipment.choices(raw.equipmentState),
      build: Rules.normalize(raw.build),
      rulesChoices: Catalog.normalize(raw.rulesChoices),
      abilities: {},
      saves: {},
      skills: {},
      coins: {},
      slots: [],
      attacks: [],
      spells: [],
      dmNotes: typeof raw.dmNotes==='string'?raw.dmNotes.slice(0,6000):'',
      inspiration: !!raw.inspiration,
      spellAbility: abilities[raw.spellAbility] ? raw.spellAbility : 'int'
    };
    // Older Feats controls stored Origin Skilled training on the feat effect.
    // Read it into the existing build fields only when no new choices are present.
    if(result.build.edition==='2024')for(const [field,key] of [['humanFeatChoices','origin-human'],['backgroundFeatChoices','origin-background']]){
      if(!result.build[field].some(Boolean)){
        const legacy=Feats.choice(result.rulesChoices.effects?.[key]).training;
        if(legacy.some(Boolean))result.build[field]=legacy;
      }
    }
    for (const key of textFields)
      result[key] = text(raw[key]);
    for (const [key, defaultValue] of Object.entries(numberFields))
      result[key] = number(raw[key] ?? defaultValue, defaultValue, key.endsWith('Bonus') ? -1000 : 0, key.startsWith('death') ? 3 : 1000000);
    for (const key of Object.keys(abilities)) {
      result.abilities[key] = number(raw.abilities?.[key] ?? 10, 10, 1, 30);
      result.saves[key] = {
        proficient: !!raw.saves?.[key]?.proficient,
        bonus: number(raw.saves?.[key]?.bonus)
      };
    }
    for (const key of Object.keys(skills)) {
      const rank = Number(raw.skills?.[key]?.rank ?? 0);
      result.skills[key] = {
        rank: [
          0,
          0.5,
          1,
          2
        ].includes(rank) ? rank : 0,
        bonus: number(raw.skills?.[key]?.bonus)
      };
    }
    for (const key of [
        'cp',
        'sp',
        'ep',
        'gp',
        'pp'
      ])
      result.coins[key] = number(raw.coins?.[key], 0, 0);
    for (let i = 0; i < 9; i++) {
      const max = number(raw.slots?.[i]?.max, 0, 0, 99);
      result.slots.push({
        max,
        used: number(raw.slots?.[i]?.used, 0, 0, max)
      });
    }
    result.attacks = (Array.isArray(raw.attacks) ? raw.attacks : []).slice(0, 30).map(a => ({
      ...(typeof a?.id==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(a.id)?{id:a.id}:{}),
      name: text(a?.name),
      ability: abilities[a?.ability] ? a.ability : 'str',
      proficient: !!a?.proficient,
      rangedWeapon: !!a?.rangedWeapon,
      bonus: number(a?.bonus),
      damage: text(a?.damage),
      range: text(a?.range),
      notes: text(a?.notes)
    }));
    result.spells = (Array.isArray(raw.spells) ? raw.spells : []).slice(0, 150).map(s => ({
      name: text(s?.name),
      catalogId: text(s?.catalogId),
      classId: String(s?.classId||'').toLowerCase().replace(/[^a-z0-9-]/g,'').slice(0,60),
      level: number(s?.level, 0, 0, 9),
      prepared: !!s?.prepared,
      casting: text(s?.casting),
      range: text(s?.range),
      duration: text(s?.duration),
      components: text(s?.components),
      // Catalogue data is only a starting point. These source columns belong to
      // the character row so a player can annotate or replace every text field
      // on the printable spell sheet without losing the selected catalogue ID.
      save: text(s?.save),
      school: text(s?.school),
      book: text(s?.book),
      page: text(s?.page),
      shortDescription: typeof s?.shortDescription==='string'?s.shortDescription.slice(0,400):'',
      notes: text(s?.notes)
    }));
    return result;
  }
  const pointBuyPresets=Object.freeze([
    {id:'focused',name:'Three strong scores',scores:[15,15,15,8,8,8],description:'Three strong abilities and three weaknesses.'},
    {id:'standard',name:'Standard array',scores:[15,14,13,12,10,8],description:'The classic spread, also legal with Point Buy.'},
    {id:'balanced',name:'Balanced spread',scores:[14,14,14,10,10,10],description:'Three strong abilities with no negative base modifiers.'}
  ].map(row=>Object.freeze({...row,scores:Object.freeze(row.scores)})));
  function pointBuy(abilities={},optional={}) {
    const costs={8:0,9:1,10:2,11:3,12:4,13:5,14:7,15:9};
    const rows=Object.keys(CharacterSheetModel.abilities).map(key=>({key,score:Number(abilities[key]),cost:costs[abilities[key]]??null}));
    if(['honor','sanity'].includes(optional.type))rows.push({key:'hos',score:Number(optional.base),cost:costs[optional.base]??null});
    const invalid=rows.filter(r=>r.cost===null).map(r=>r.key),spent=rows.reduce((n,r)=>n+(r.cost||0),0);
    return {rows,invalid,spent,remaining:27-spent,budget:27,valid:!invalid.length&&spent<=27};
  }
  function derive(data, level, loot = []) {
    const Settings=globalThis.CharacterSheetSettings||(typeof require==='function'?require('./character-sheet-settings'):null);data=Settings.effective(data);
    const Override=globalThis.CharacterModifiers||(typeof require==='function'?require('./character-modifiers'):null),d=normalize(data),pb=Override?Override.proficiency(data,proficiency(level)):proficiency(level),mods={},saves={},checks={};
    loot=ItemChoices.project(loot,d.equipmentState.loadout);
    const modifierExpressions=(data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).modifiers,modifierReport=[],bonus=(key,base=0)=>Override?Override.value(modifierExpressions,key,base,{mods,pb},modifierReport):base;
    // Keep class assignments available to core rules before feats/equipment are calculated.
    const assigned=(data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).classLevels;
    if(Array.isArray(assigned))d.adobe={settings:Settings.settings(data),classLevels:assigned.filter(entry=>entry&&typeof entry.classId==='string').slice(0,8).map(entry=>({classId:entry.classId,level:number(entry.level,1,1,20),subclassId:String(entry.subclassId||'')})),classFeatureChoices:ClassChoices.normalize((data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).classFeatureChoices)};
    else if((data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).classFeatureChoices)d.adobe={classFeatureChoices:ClassChoices.normalize((data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).classFeatureChoices)};
    const backgroundFeatures=(data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).backgroundFeatures;if(backgroundFeatures)d.adobe={...d.adobe,backgroundFeatures};
    // Item effects must follow the physical bearer, including in the standalone engine.
    const companions=(data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}).companions;
    if(Array.isArray(companions)){const Carriers=globalThis.CharacterCompanionEquipment||(typeof require==='function'?require('./character-companion-equipment'):null);d.adobe={...d.adobe,companions:companions.slice(0,12).map(row=>({equipment:Carriers.normalize(row?.equipment)}))};}
    const PersonalFeats=globalThis.CharacterPersonalFeats||(typeof require==='function'?require('./character-personal-feats'):null),personalFeats=PersonalFeats?.records(data)||{};if(Object.keys(personalFeats).length)d.adobe={...d.adobe,personalFeats};
    const effects = Rules.evaluate(d, level, Object.keys(skills));
    effects.proficiencies=[...new Set([...effects.proficiencies,...Settings.training(data)])];
    const languageTraining=(globalThis.CharacterLanguages||(typeof require==='function'?require('./character-languages'):null))?.apply(effects,d,{level});
    const classOrders=ClassChoices.orders(d,{level});
    effects.proficiencies=[...new Set([...effects.proficiencies,...classOrders.proficiencies])];
    const artificerFeatures=ClassChoices.artificerFeatures(d,{level,attunedCount:Equipment.attunementState(d,loot,level).active.size});
    effects.skills=[...new Set([...effects.skills,...artificerFeatures.skills])];
    const Colleges=globalThis.CharacterBardSubclasses||(typeof require==='function'?require('./character-bard-subclasses'):null),bardTraining=Colleges.derive(d,{level});
    effects.skills=[...new Set([...effects.skills,...bardTraining.skills])];effects.proficiencies=[...new Set([...effects.proficiencies,...bardTraining.proficiencies])];effects.languages=[...new Set([...(effects.languages||[]),...bardTraining.languages])];
    const saveTraining=ClassChoices.saveTraining(d,{level});
    if(artificerFeatures.soulOfArtifice)saveTraining.reports.push({id:'soul-of-artifice',name:'Soul of Artifice',classId:'artificer',abilities:[],detail:'All saving throws, including death saves, gain +'+artificerFeatures.saveBonus+' from '+artificerFeatures.attuned+' attuned magic items.'});
    effects.saves=[...new Set([...effects.saves,...saveTraining.abilities])];
    const invocationEffects=ClassChoices.invocationEffects(d,{level});
    effects.skills=[...new Set([...effects.skills,...invocationEffects.skills])];
    effects.traits.push(...invocationEffects.reports.map(row=>row.name+' · '+row.detail));
    effects.specialSenses=[...(effects.specialSenses||[]),...invocationEffects.senses];
    if(invocationEffects.truesight)effects.truesight=Math.max(effects.truesight||0,invocationEffects.truesight);
    if(invocationEffects.blindsight)effects.blindsight=Math.max(effects.blindsight||0,invocationEffects.blindsight);
    effects.concentrationAdvantage=!!effects.concentrationAdvantage||invocationEffects.concentrationAdvantage;
    const Domains=globalThis.CharacterClericSubclasses||(typeof require==='function'?require('./character-cleric-subclasses'):null),domainTraining=Domains.derive(d,{level,saves:effects.saves});
    effects.skills=[...new Set([...effects.skills,...domainTraining.skills])];effects.proficiencies=[...new Set([...effects.proficiencies,...domainTraining.proficiencies])];effects.saves=[...new Set([...effects.saves,...domainTraining.saves])];effects.languages=[...new Set([...(effects.languages||[]),...domainTraining.languages])];
    const Archetypes=globalThis.CharacterFighterSubclasses||(typeof require==='function'?require('./character-fighter-subclasses'):null),fighterTraining=Archetypes.derive(d,{level,saves:effects.saves,skills:effects.skills});
    effects.skills=[...new Set([...effects.skills,...fighterTraining.skills])];effects.saves=[...new Set([...effects.saves,...fighterTraining.saves])];effects.proficiencies=[...new Set([...effects.proficiencies,...fighterTraining.proficiencies])];effects.languages=[...new Set([...(effects.languages||[]),...fighterTraining.languages])];effects.runeToolExpertise=fighterTraining.toolExpertise;
    if(d.build.autoSlots&&fighterTraining.active&&['eldritch-knight','eldritch-knight-2024'].includes(fighterTraining.id)){const P=globalThis.CharacterProgression||(typeof require==='function'?require('./character-progression'):null),raw=d.adobe?.classLevels||[],rows=[];let left=Math.min(20,Math.max(1,Number(level)||1));const seen=new Set();for(const e of raw){const actual=Math.min(left,Math.max(0,Number(e.level)||0));left-=actual;if(actual&&!seen.has(e.classId))rows.push({...e,level:actual});seen.add(e.classId);}effects.slotMax=rows.length===1?[...P.MULTICLASS_SLOTS[Math.ceil(fighterTraining.level/3)]]:P.spellSlots(rows,d.build.edition);}

    const Runtime=globalThis.CharacterSubclassRuntime||(typeof require==='function'?require('./character-subclass-runtime'):null),subclassTraining=Runtime.derive(d,{level,proficiencies:effects.proficiencies});
    for(const row of subclassTraining){effects.skills=[...new Set([...effects.skills,...(row.skills||[])])];effects.saves=[...new Set([...effects.saves,...(row.saves||[])])];effects.proficiencies=[...new Set([...effects.proficiencies,...(row.proficiencies||[])])];effects.languages=[...new Set([...(effects.languages||[]),...(row.languages||[])])];}
    const trickster=subclassTraining.find(r=>r.classId==='rogue'&&r.id.startsWith('arcane-trickster'));if(d.build.autoSlots&&trickster){const P=globalThis.CharacterProgression||(typeof require==='function'?require('./character-progression'):null),raw=d.adobe?.classLevels||[],rows=[];let left=Math.min(20,Math.max(1,Number(level)||1));const seen=new Set();for(const e of raw){const actual=Math.min(left,Math.max(0,Number(e.level)||0));left-=actual;if(actual&&!seen.has(e.classId))rows.push({...e,level:actual});seen.add(e.classId);}effects.slotMax=rows.length===1?[...P.MULTICLASS_SLOTS[Math.ceil(trickster.level/3)]]:P.spellSlots(rows,d.build.edition);}
    const artisanTool=ClassChoices.artisanTool(d,level);
    if(ClassChoices.artificerLevels(d,level).starting)effects.proficiencies=effects.proficiencies.filter(name=>name!=='Choose one artisan tool');
    if(artisanTool&&!effects.proficiencies.includes(artisanTool))effects.proficiencies.push(artisanTool);
    const originOverride=Rules.abilityOverrideState('origin',d.build,effects.asi,d.build.edition==='2024'?d.background:d.species),scores={};
    for(const key of Object.keys(abilities)){
      const amount=originOverride.enabled?d.build.abilityOverrides.origin.values[key]:effects.asi[key]||0;
      scores[key]=d.build.scoreMode==='base'?Rules.applyAbilityBonus(d.abilities[key],amount,20):d.abilities[key];
    }
    const originCon = scores.con;
    const abilityComponents=Object.fromEntries(Object.keys(abilities).map(key=>[key,{
      entered:d.abilities[key],origin:scores[key]-d.abilities[key],level:0,feats:0,classFeatures:0,magic:0,items:0,minimum:0,
      automatic:d.build.scoreMode==='base'
    }]));
    // Class ASIs entered here are explicit allocations, not awards or ASI-budget spending.
    if(d.build.scoreMode==='base')for(const key of Object.keys(abilities)){
      const before=scores[key];scores[key]+=Math.max(0,Math.min(d.build.abilityAdjustments[key].level,20-before));
      abilityComponents[key].level=scores[key]-before;
    }
    const beforeFeats={...scores};
    const feats=Feats.apply(d,level,effects,scores,Object.keys(skills),Rules.tools);
    const featOverride=Feats.applyAbilityOverride(d,feats,beforeFeats,scores);
    for(const key of Object.keys(abilities))abilityComponents[key].feats=scores[key]-beforeFeats[key];
    const beforeClassFeatures={...scores};
    const classAbilityFeatures=ClassChoices.abilityFeatures(d,{level}).map(feature=>{
      const appliedAbilityIncreases={};for(const key of feature.abilities){const increase=d.build.scoreMode==='base'?Math.max(0,Math.min(feature.increase,feature.max-scores[key])):0;appliedAbilityIncreases[key]=increase;scores[key]+=increase;}
      return{...feature,appliedAbilityIncreases,automatic:d.build.scoreMode==='base'};
    });
    for(const key of Object.keys(abilities))abilityComponents[key].classFeatures=scores[key]-beforeClassFeatures[key];
    const classExpertise=ClassChoices.expertise(d,{level,effects,feats});
    classExpertise.skills=[...new Set([...classExpertise.skills,...domainTraining.expertise,...fighterTraining.expertise,...subclassTraining.flatMap(r=>r.expertise||[])])];
    const weaponTraining=ClassChoices.weaponTraining(d,{level,effects,feats});
    effects.proficiencies=[...new Set([...effects.proficiencies,...weaponTraining.proficiencies])];
    effects.featSpellcasting=Feats.spellGrants(d,{level,reports:feats.reports}).length>0||Catalog.grants(d).some(grant=>{const key=grant.key==='human'?'origin-human':grant.key==='background'?'origin-background':grant.key,report=feats.reports.find(row=>row.key===key);return report?.eligible&&!report.warnings.length&&!Catalog.validateGrant(grant,d.rulesChoices.grants[grant.key],d).errors.length;});
    const baseWalkingSpeed=Number(effects.speed)||0;
    if(d.build.scoreMode==='base')for(const key of Object.keys(abilities)){
      const before=scores[key];scores[key]=Math.max(1,Math.min(30,before+d.build.abilityAdjustments[key].magic));
      abilityComponents[key].magic=scores[key]-before;
    }
    const beforeItems={...scores};
    const magicItems=Magic?Magic.apply(d,scores,effects,loot,level):{active:[],reports:[],warnings:[]};
    for(const key of Object.keys(abilities)){
      const row=abilityComponents[key];row.items=scores[key]-beforeItems[key];
      if(d.build.scoreMode==='base')scores[key]=Math.max(scores[key],d.build.abilityAdjustments[key].minimum);
      row.minimum=scores[key]-beforeItems[key]-row.items;row.total=scores[key];row.modifier=mod(scores[key]);
    }
    if(d.build.scoreMode==='base')effects.hpBonus+=Math.max(1,Math.min(20,Number(level)||1))*(mod(scores.con)-mod(originCon));
    const optional=Rules.optionalAbilityScores(d.build.optionalAbility,d.build.scoreMode);if(optional.enabled)mods.hos=optional.modifier;
    for(const key of Object.keys(abilities))mods[key]=mod(scores[key]);
    const saveAll=bonus('save.all'),skillAll=bonus('skill.all');
    for (const key of Object.keys(abilities)) {
      mods[key] = mod(scores[key]);
      saves[key] = mods[key] + (d.saves[key].proficient || effects.saves.includes(key) ? pb : 0) + bonus('save.'+key,d.saves[key].bonus)+saveAll + artificerFeatures.saveBonus+(effects.itemSavingThrowBonus||0)+(effects.itemAbilitySaveBonuses?.[key]||0);
    }
    optional.inheritedProficiency=saveTraining.deathSaveProficiency;
    optional.saveProficient=optional.proficient||optional.inheritedProficiency;
    if(optional.enabled)saves.hos=optional.modifier+(optional.saveProficient?pb:0)+bonus('save.hos',optional.saveBonus)+saveAll+artificerFeatures.saveBonus+(effects.itemSavingThrowBonus||0);
    const Aura=globalThis.CharacterPaladinAuras||(typeof require==='function'?require('./character-paladin-auras'):null),paladinAuras=Aura.derive(d,{level,mods});for(const key of Object.keys(saves))saves[key]+=paladinAuras.bonus;
    classOrders.skillBonuses={};for(const report of classOrders.reports){report.bonus=report.skills.length?Math.max(1,mods.wis):0;for(const key of report.skills)classOrders.skillBonuses[key]=(classOrders.skillBonuses[key]||0)+report.bonus;}
    const Check=globalThis.CharacterToolChecks||(typeof require==='function'?require('./character-tool-checks'):null);
    const PathSkills=globalThis.CharacterBarbarianSubclasses||(typeof require==='function'?require('./character-barbarian-subclasses'):null);effects.skills=[...new Set([...effects.skills,...PathSkills.derive(d,{level,mods}).skills])];
    for (const [key, [, ability]] of Object.entries(skills)){
      const rank=Math.max(d.skills[key].rank,effects.skills.includes(key)?1:0,feats.expertise.includes(key)?2:0,classExpertise.skills.includes(key)?2:0);
      checks[key]=mods[ability]+Math.max(Math.floor(pb*rank),rank>=1?0:Check.untrained(pb,effects,ability,'skill'))+bonus('skill.'+key,d.skills[key].bonus)+skillAll+(classOrders.skillBonuses[key]||0)+(effects.itemAbilityCheckBonus||0);
    }
    const toolTraining=ClassChoices.toolTraining(d,{level,effects,mods,classExpertise});
    const rangerFeatures=ClassChoices.rangerFeatures(d,{level,mods});
    effects.specialSenses=[...(effects.specialSenses||[]),...rangerFeatures.senses];
    if(rangerFeatures.blindsight)effects.blindsight=Math.max(effects.blindsight||0,rangerFeatures.blindsight);
    effects.ignoreUnseenAttackDisadvantage=!!effects.ignoreUnseenAttackDisadvantage||rangerFeatures.ignoreUnseenAttackDisadvantage;
    const Paths=globalThis.CharacterBarbarianSubclasses||(typeof require==='function'?require('./character-barbarian-subclasses'):null),barbarianSubclass=Paths.derive(d,{level,mods,languages:effects.languages});
    effects.languages=[...new Set([...(effects.languages||[]),...barbarianSubclass.languages])];
    effects.resistances=[...new Set([...(effects.resistances||[]),...barbarianSubclass.resistances])];
    for(const sense of barbarianSubclass.senses)effects[sense.type]=(effects[sense.type]||0)+sense.increase;
    effects.traits=[...(effects.traits||[]),...barbarianSubclass.reports.map(row=>row.name+' · '+row.detail),...barbarianSubclass.spells.map(row=>row.name+' · '+row.casting+(row.ability?' · '+row.ability.toUpperCase():''))];
    const bardSubclass=Colleges.derive(d,{level,mods});effects.traits=[...(effects.traits||[]),...bardSubclass.reports.map(row=>row.name+' · '+row.detail)];
    const clericSubclass=Domains.derive(d,{level,mods,saves:effects.saves});effects.resistances=[...new Set([...(effects.resistances||[]),...clericSubclass.resistances])];effects.immunities=[...new Set([...(effects.immunities||[]),...clericSubclass.immunities])];if(clericSubclass.darkvision)effects.darkvision=Math.max(effects.darkvision||0,clericSubclass.darkvision);effects.traits=[...(effects.traits||[]),...clericSubclass.reports.map(row=>row.name+' · '+row.detail)];
    const Circles=globalThis.CharacterDruidSubclasses||(typeof require==='function'?require('./character-druid-subclasses'):null),druidSubclass=Circles.derive(d,{level,mods});effects.languages=[...new Set([...(effects.languages||[]),...druidSubclass.languages])];effects.resistances=[...new Set([...(effects.resistances||[]),...druidSubclass.resistances])];effects.immunities=[...new Set([...(effects.immunities||[]),...druidSubclass.immunities])];effects.traits=[...(effects.traits||[]),...druidSubclass.reports.map(row=>row.name+' · '+row.detail)];
    const fighterSubclass=Archetypes.derive(d,{level,mods,saves:effects.saves,skills:effects.skills});effects.resistances=[...new Set([...(effects.resistances||[]),...fighterSubclass.resistances])];effects.immunities=[...new Set([...(effects.immunities||[]),...fighterSubclass.immunities])];effects.advantageSkills=[...new Set([...(effects.advantageSkills||[]),...fighterSubclass.advantageSkills])];effects.initiativeAdvantage=!!effects.initiativeAdvantage||fighterSubclass.initiativeAdvantage;if(fighterSubclass.darkvision)effects.darkvision=Math.max(effects.darkvision||0,fighterSubclass.darkvision);effects.traits=[...(effects.traits||[]),...fighterSubclass.reports.map(row=>row.name+' · '+row.detail)];
    const berserker=ClassChoices.berserker(d,{level,mods});
    const warDomain=ClassChoices.warDomain(d,{level,mods});
    const lifeDomain=ClassChoices.lifeDomain(d,{level});
    const lightDomain=ClassChoices.lightDomain(d,{level,mods});
    const tempestDomain=ClassChoices.tempestDomain(d,{level,mods});
    const natureDomain=ClassChoices.natureDomain(d,{level});
    const knowledgeDomain=ClassChoices.knowledgeDomain(d,{level,mods});
    const trickeryDomain=ClassChoices.trickeryDomain(d,{level});

    if(clericSubclass.pick('legacy-blessing')==='blessed-strikes'){for(const row of [warDomain,lifeDomain,tempestDomain,natureDomain,trickeryDomain])row.divineStrike=null;lightDomain.potentSpellcasting=null;knowledgeDomain.potentSpellcasting=null;}
    if(warDomain.avatar){effects.resistances=[...new Set([...(effects.resistances||[]),'Bludgeoning, Piercing, and Slashing (nonmagical attacks)'])];effects.traits=[...(effects.traits||[]),warDomain.avatar.detail];}
    if(warDomain.divineStrike)effects.traits=[...(effects.traits||[]),warDomain.divineStrike.detail];
    for(const detail of [lifeDomain.disciple,lifeDomain.blessedHealer,lifeDomain.divineStrike?.detail,lifeDomain.supremeHealing])if(detail)effects.traits=[...(effects.traits||[]),detail];
    for(const detail of [lightDomain.bonusCantrip,lightDomain.improvedFlare,lightDomain.potentSpellcasting,lightDomain.corona])if(detail)effects.traits=[...(effects.traits||[]),detail];
    for(const detail of [tempestDomain.wrath,tempestDomain.thunderbolt,tempestDomain.divineStrike?.detail,tempestDomain.stormborn])if(detail)effects.traits=[...(effects.traits||[]),detail];
    for(const detail of [natureDomain.acolyte,natureDomain.dampen,natureDomain.divineStrike?.detail,natureDomain.master])if(detail)effects.traits=[...(effects.traits||[]),detail];
    for(const detail of [knowledgeDomain.blessings,knowledgeDomain.potentSpellcasting,knowledgeDomain.visions])if(detail)effects.traits=[...(effects.traits||[]),detail];
    for(const detail of [trickeryDomain.blessing,trickeryDomain.divineStrike?.detail,trickeryDomain.improved])if(detail)effects.traits=[...(effects.traits||[]),detail];
    if(tempestDomain.stormborn)effects.conditionalSpeeds=[...(effects.conditionalSpeeds||[]),{type:'fly',speed:effects.speed||30,condition:'While not underground or indoors'}];
    const additionalSubclasses=Runtime.derive(d,{level,mods});for(const row of additionalSubclasses){effects.resistances=[...new Set([...(effects.resistances||[]),...(row.resistances||[]).filter(Boolean)])];effects.immunities=[...new Set([...(effects.immunities||[]),...(row.immunities||[])])];if(row.darkvisionBonus)effects.darkvision=(effects.darkvision||0)+row.darkvisionBonus;if(row.darkvision)effects.darkvision=Math.max(effects.darkvision||0,row.darkvision);if(row.blindsight)effects.blindsight=Math.max(effects.blindsight||0,row.blindsight);effects.traits=[...(effects.traits||[]),...row.reports.map(r=>r.name+' · '+r.detail)];}
    const result = {
      effects,
      languageTraining,
      rangerFeatures,
      druidElementalFury:ClassChoices.elementalFury(d,{level,mods}),
      clericBlessedStrikes:ClassChoices.blessedStrikes(d,{level,mods}),
      berserker,
      barbarianSubclass,
      bardSubclass,
      clericSubclass,
      druidSubclass,
      fighterSubclass,
      additionalSubclasses,
      warDomain,
      lifeDomain,
      lightDomain,
      tempestDomain,
      natureDomain,
      knowledgeDomain,
      trickeryDomain,
      clericIntervention:(globalThis.CharacterClericIntervention||(typeof require==='function'?require('./character-cleric-intervention'):null))?.summary(d,{level})||'',
      paladinAuras,
      attackAction:AttackProgression.derive(d,level),
      toolTraining,
      artificerFeatures,
      classAbilityFeatures,
      classOrders,
      saveTraining,
      deathSaveBonus:(saveTraining.deathSaveProficiency?pb:0)+artificerFeatures.saveBonus+paladinAuras.bonus+(effects.itemSavingThrowBonus||0)+(effects.itemDeathSaveBonus||0),
      invocationEffects,
      cantripInvocations:ClassChoices.cantripInvocations(d,{level,mods}),
      classResources:ClassChoices.classResources(d,{level,mods,featReports:feats.reports,attunedCount:artificerFeatures.attuned}),
      classExpertise,
      weaponTraining,
      feats,
      ac: d.ac + feats.acBonus,
      scores,
      abilityComponents,
      optionalAbility:optional,
      abilityOverrideInfo:{origin:originOverride,feats:featOverride},
      hpMax: Settings.manual(data,'class')?d.hpMax:Math.max(0,d.hpMax + (d.build.scoreMode === 'base' ? effects.hpBonus : 0)),
      pb,
      mods,
      saves,
      skills: checks,
      initiative: mods.dex + bonus('initiative',d.initiativeBonus) + (effects.initiativeBonus || 0) + (!effects.initiativeProficiency?Check.untrained(pb,effects,'dex','initiative'):0)+(effects.itemAbilityCheckBonus||0),
      passive: 10 + checks.perception + bonus('passive',d.passiveBonus) + feats.passiveBonus,
      spellAttack: mods[d.spellAbility] + pb + bonus('spell.attack',d.spellAttackBonus)+(effects.itemSpellAttackBonus||0),
      spellDC: 8 + mods[d.spellAbility] + pb + bonus('dc.primary',d.spellDCBonus)+(effects.itemSpellDCBonus||0),
      attacks: d.attacks.map(a => mods[a.ability] + (a.proficient ? pb : 0) + a.bonus + (a.rangedWeapon ? feats.rangedBonus : 0))
    };
    result.magicItems=magicItems;
    const Carry=globalThis.CharacterCarrying||(typeof require==='function'?require('./character-carrying'):null);
    result.carrying=Carry.limits(data,{scores,effects});
    if(barbarianSubclass.carryMultiplier)for(const key of ['capacity','pushDragLift'])result.carrying[key]*=barbarianSubclass.carryMultiplier;
    result.gear=Equipment.derive(d,result,loot,level,Magic?.infer);
    if(Magic)result.gear=Magic.augmentGear(d,result.gear,magicItems);
    const acModifiers={magic:bonus('ac.magic'),misc1:bonus('ac.misc1'),misc2:bonus('ac.misc2')},extraAC=acModifiers.magic+acModifiers.misc1+acModifiers.misc2;result.gear.adjustment+=extraAC;result.gear.ac+=extraAC;result.ac=result.gear.ac;
    result.modifiers={ac:acModifiers,expressions:Override?Override.normalize(modifierExpressions):{},report:modifierReport,allSkills:skillAll,allSaves:saveAll,spellAttackBonus:bonus('spell.attack',d.spellAttackBonus)+(effects.itemSpellAttackBonus||0),spellDCBonus:bonus('dc.primary',d.spellDCBonus)+(effects.itemSpellDCBonus||0)};
    const ItemResources=globalThis.CharacterItemResources||(typeof require==='function'?require('./character-item-resources'):null);
    result.itemResources=ItemResources?ItemResources.project(data,result.gear):[];
    const Movement=globalThis.CharacterClassMovement||(typeof require==='function'?require('./character-class-movement'):null);
    result.classMovement=Movement.apply(d,{level,effects,gear:result.gear,baseSpeed:baseWalkingSpeed,magicItems});
    (globalThis.CharacterSpeciesForms||(typeof require==='function'?require('./character-species-forms'):null))?.applyMovement(data,result,{level});
    for(const speed of barbarianSubclass.speeds)effects[speed.type]=Math.max(effects[speed.type]||0,speed.walking?effects.speed:speed.speed);
    for(const speed of druidSubclass.speeds)effects[speed.type]=Math.max(effects[speed.type]||0,speed.walking?effects.speed:speed.speed);
    Runtime.apply(d,result,{level});
    result.fighterCombat=Archetypes.apply(d,result,{level});if(result.fighterCombat.size){result.carrying=Carry.limits(data,{scores,effects});if(barbarianSubclass.carryMultiplier)for(const key of ['capacity','pushDragLift'])result.carrying[key]*=barbarianSubclass.carryMultiplier;}
    result.druidCombat=Circles.apply(d,result,{level});
    result.clericCombat=Domains.apply(d,result,{level});
    result.bardCombat=Colleges.apply(d,result,{level});
    result.barbarianCombat=Paths.apply(d,result,{level});
    if(result.barbarianCombat.size){result.carrying=Carry.limits(data,{scores,effects});if(barbarianSubclass.carryMultiplier)for(const key of ['capacity','pushDragLift'])result.carrying[key]*=barbarianSubclass.carryMultiplier;}
    (globalThis.CharacterSpeciesForms||(typeof require==='function'?require('./character-species-forms'):null))?.apply(data,result,{level});
    result.actions=Actions.derive(d,level,result,loot,Catalog.data?.spells||[]);
    if(Override){result.gear.attacks=result.gear.attacks.map(row=>Override.attack(row,'attack:gear:'+row.id,modifierExpressions,{mods,pb},level));result.manualAttacks=d.attacks.map((row,i)=>Override.attack({...row,hit:result.attacks[i]},'attack:attack:'+row.id,modifierExpressions,{mods,pb},level));result.attacks=result.manualAttacks.map((row,i)=>row.attack??result.attacks[i]);result.actions=result.actions.map((row,i)=>Override.attack(row,'attack:attack:'+d.actions[i]?.id,modifierExpressions,{mods,pb},level));}

    result.inventoryWeight=Carry.weight(data,result.gear.entries.map(row=>row.entry));
    result.weight=result.inventoryWeight;
    const PaperWeight=globalThis.CharacterPaperWeight||(typeof require==='function'?require('./character-paper-weight'):null);
    if(PaperWeight?.normalize(data.adobe?.paperWeight||data.rulesChoices?.grants?.__adobe?.data?.paperWeight).mode==='adobe'){
      const Fields=globalThis.CharacterPaperWeightFields||(typeof require==='function'?require('./character-paper-weight-fields'):null);
      result.paperWeight=PaperWeight.calculate(data.adobe?.paperWeight||data.rulesChoices?.grants?.__adobe?.data?.paperWeight,Fields.collect(data,result));result.weight=result.paperWeight.weight;
    }
    if(invocationEffects.swimEqualWalk)effects.swim=Math.max(effects.swim||0,effects.speed||0);
    result.encumberedMovement=Carry.movement(data,{limits:{...result.carrying,mode:'basic'},weight:{total:0,unknown:0},scores,effects,gear:result.gear,magicItems,encumberedReference:true});
    result.movement=Carry.movement(data,{limits:result.carrying,weight:result.weight,scores,effects,gear:result.gear,magicItems});
    Object.assign(effects,result.movement.speeds);
    if(Override)Override.dice({...d,adobe:data.adobe||data.rulesChoices?.grants?.__adobe?.data||{}},result);
    if(effects.featDarkvisionBonus)effects.darkvision=(effects.darkvision||0)+effects.featDarkvisionBonus;
    (globalThis.CharacterFeatForms||(typeof require==='function'?require('./character-feat-forms'):null))?.apply(data,result,{level});
    if(optional.enabled){optional.save=result.saves.hos;optional.saveDice=result.proficiencyDice&&optional.saveProficient?result.proficiencyDisplay:'';optional.check=optional.modifier+skillAll+(effects.itemAbilityCheckBonus||0)+(result.proficiencyDice?0:Check.untrained(pb,effects,'hos'));}
    Carry.applyRolls(data,result);
    return result;
  }
  function damage(data, amount) {
    const d = normalize(data), n = number(amount, 0, 0);
    const absorbed = Math.min(n, d.hpTemp);
    d.hpTemp -= absorbed;
    d.hpCurrent = Math.max(0, d.hpCurrent - (n - absorbed));
    if(d.hpCurrent===0)(globalThis.CharacterFeatForms||(typeof require==='function'?require('./character-feat-forms'):null))?.end(d);
    if(d.hpCurrent===0)(globalThis.CharacterSpeciesForms||(typeof require==='function'?require('./character-species-forms'):null))?.onZeroHP(d);
    if(d.hpCurrent===0){const Paths=globalThis.CharacterBarbarianSubclasses||(typeof require==='function'?require('./character-barbarian-subclasses'):null);Paths.endDivineForm(d,{level:20});}
    return d;
  }
  function restoreHP(data, amount, maximum) {
    const current=number(data.hpCurrent,0,0),cap=number(maximum,current,0),next=Math.max(current,Math.min(cap,current+number(amount,0,0)));
    data.hpCurrent=next;
    if(next>current){data.deathSuccess=0;data.deathFailure=0;}
    return next-current;
  }
  function heal(data, amount, level = 1, loot = []) {
    const d = normalize(data);
    if(d.hpCurrent===0)(globalThis.CharacterFeatForms||(typeof require==='function'?require('./character-feat-forms'):null))?.end(d);
    if(d.hpCurrent===0)(globalThis.CharacterSpeciesForms||(typeof require==='function'?require('./character-species-forms'):null))?.onZeroHP(d);
    if(d.hpCurrent===0){const Paths=globalThis.CharacterBarbarianSubclasses||(typeof require==='function'?require('./character-barbarian-subclasses'):null);Paths.endDivineForm(d,{level});}
    restoreHP(d,amount,derive(data,level,loot).hpMax);
    return d;
  }
  return {
    abilities,
    skills,
    textFields,
    numberFields,
    normalize,
    derive,
    mod,
    proficiency,
    pointBuy,
    pointBuyPresets,
    signed,
    damage,
    heal,
    restoreHP
  };
})();
if (typeof module !== 'undefined' && module.exports)
  module.exports = CharacterSheetModel;
