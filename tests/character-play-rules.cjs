const test=require('node:test'),assert=require('node:assert/strict'),P=require('../js/modules/character-play-rules'),M=require('../js/modules/character-sheet-model'),catalog=require('../data/rules/catalog.json'),A=require('../data/rules/adobe-reference.json');
const build=(c='fighter',edition='2024')=>M.normalize({build:{classId:c,edition}});
test('Feat progression grants ordinary milestones and Fighter/Rogue extras',()=>{assert.equal(P.budget(build('wizard'),3,catalog.feats).remaining,0);assert.equal(P.budget(build('wizard'),4,catalog.feats).remaining,1);assert.equal(P.budget(build(),6,catalog.feats).remaining,2);assert.equal(P.budget(build('rogue'),10,catalog.feats).remaining,3);assert.equal(P.budget(build(),19,catalog.feats).remaining,7);});
test('Feat/ASI choices share a finite budget and saved excess is reported',()=>{const d=build('wizard');d.advancement.asiSpent=1;assert.equal(P.budget(d,4,catalog.feats).remaining,0);d.rulesChoices.feats=['old-custom'];assert.equal(P.budget(d,4,catalog.feats).over,1);assert.equal(d.rulesChoices.feats.length,1);});
test('Fighting Style cannot consume an unrestricted choice',()=>{const f=catalog.feats.find(f=>f.category==='FS');assert.equal(P.eligible(build(),1,f,catalog.feats),'');assert.ok(P.eligible(build('wizard'),20,f,catalog.feats));assert.equal(P.budget(build('paladin'),1,catalog.feats).style,0);assert.equal(P.budget(build('paladin'),2,catalog.feats).style,1);});
test('Warlock Origin choices use actual limited Lessons invocations, not the old checkbox',()=>{
 const d=build('warlock');d.advancement.lessons=true;assert.equal(P.budget(d,2,catalog.feats).lessons,0);
 d.adobe={classLevels:[{classId:'warlock',level:2,subclassId:''}],classFeatureChoices:{'2024:warlock:eldritch-invocations':['lessons-of-the-first-ones','lessons-of-the-first-ones']}};
 assert.equal(P.budget(d,1,catalog.feats).lessons,0);assert.equal(P.budget(d,2,catalog.feats).lessons,2);
 d.adobe.classFeatureChoices['2024:warlock:eldritch-invocations']=['armor-of-shadows','eldritch-mind','pact-of-the-tome','lessons-of-the-first-ones'];
 assert.equal(P.budget(d,2,catalog.feats).lessons,0,'overflow invocations grant no additional Origin choices');
});
test('Variant Human 2014 starts with one eligible legacy feat',()=>{const d=build('wizard','2014'),feat=catalog.feats.find(f=>f.edition==='2014'&&f.name==='Alert');d.build.race='variant-human';assert.equal(P.eligible(d,1,feat,catalog.feats),'');d.build.raceFeat='Alert';assert.ok(P.eligible(d,1,feat,catalog.feats));});
test('Numeric prerequisites block selection before the feat grants its own increase',()=>{const f=catalog.feats.find(f=>f.edition==='2024'&&f.name==='Grappler');assert.ok(P.eligible(build(),4,f,catalog.feats,{str:12,dex:10}));assert.equal(P.eligible(build(),4,f,catalog.feats,{str:13,dex:10}),'');});
test('Profile normalizes and survives repeated normalization',()=>{const d=M.normalize({profile:{gender:'other',age:102,height:182,weight:76,size:'medium',hair:'Silver',skin:'Blue'},alignment:'Chaotic Good'});assert.deepEqual(M.normalize(d),d);assert.equal(d.profile.hair,'Silver');assert.equal(Object.keys(P.alignments).length,9);});
test('PDF gear and background pack data have unique identifiers and edition labels',()=>{assert.equal(A.gear.length,106);assert.equal(new Set(A.gear.map(g=>g.id)).size,106);assert.ok(A.packs.find(p=>p.id==='background-noble-2014'));assert.ok(A.packs.find(p=>p.id==='background-noble-2024'));assert.equal(A.story.acolyte.personality.length,8);});
test('Gear importer is create-only and safely repeatable',async()=>{const {gearTemplates,publishGear}=await import('../scripts/import-base-gear.mjs'),rows=gearTemplates(A),saved=new Map([[rows[0].id,{name:'DM customized'}]]);const db={doc:p=>p,runTransaction:fn=>fn({get:async p=>({exists:saved.has(p.split('/')[1])}),create:(p,v)=>saved.set(p.split('/')[1],v)})};assert.equal(rows.length,158);await publishGear(db,rows);await publishGear(db,rows);assert.equal(saved.size,158);assert.equal(saved.get(rows[0].id).name,'DM customized');assert.equal(rows.find(r=>r.name==='Shield').mechanics.kind,'shield');});

test('DM-approved bonus feat and ASI choices extend only their intended budgets',()=>{
 const d=build('wizard');d.rulesChoices.grants.__dm={bonusFeats:1,bonusAsis:1,usedAsis:0,approvedBy:'dm',updatedAt:1};
 let b=P.budget(d,4,catalog.feats);assert.equal(b.remaining,2);assert.equal(b.asiRemaining,2);assert.equal(b.bonusFeatRemaining,1);assert.equal(b.bonusAsiRemaining,1);
 const feat=catalog.feats.find(f=>f.edition==='2024'&&f.category==='G'&&f.minimumLevel<=4);d.rulesChoices.feats=[feat.id];b=P.budget(d,4,catalog.feats);assert.equal(b.normalRemaining,1,'bonus feat should be consumed before the normal advancement choice');
 d.rulesChoices.grants.__dm.usedAsis=1;b=P.budget(d,4,catalog.feats);assert.equal(b.bonusAsiRemaining,0);assert.equal(b.asiRemaining,1);
 d.advancement.asiSpent=1;b=P.budget(d,4,catalog.feats);assert.equal(b.asiRemaining,0);assert.equal(b.over,0);
});

test('DM bonus feat and ASI approvals extend progression without changing normal progression',()=>{
 const data=M.normalize({build:{edition:'2024',classId:'fighter'},rulesChoices:{feats:[],grants:{__dm:{bonusFeats:1,bonusAsis:1,usedAsis:0}}}});
 let b=P.budget(data,4,[]);
 assert.equal(b.normalRemaining,1);
 assert.equal(b.bonusFeatRemaining,1);
 assert.equal(b.bonusAsiRemaining,1);
 data.rulesChoices.grants.__dm.usedAsis=1;
 b=P.budget(data,4,[]);
 assert.equal(b.bonusAsiRemaining,0);
 data.rulesChoices.grants.__dm.bonusFeats=0;
 b=P.budget(data,4,[]);
 assert.equal(b.bonusFeatRemaining,0);
});


test('multiclass feat and ASI milestones use each actual class level, not total character level',()=>{
 for(const edition of ['2014','2024'])for(const [rows,totalLevel,expected]of [
  [[['fighter',1],['wizard',3]],4,0],[[['fighter',1],['wizard',4]],5,1],[[['wizard',4],['fighter',4]],8,2],
  [[['rogue',1],['fighter',9]],10,3],[[['fighter',1],['rogue',9]],10,2],[[['fighter',1],['rogue',10]],11,3],
  [[['fighter',1]],7,0],[[['fighter',4],['wizard',4]],4,1]
 ]){const d=build(rows[0][0],edition);d.adobe={classLevels:rows.map(([classId,level])=>({classId,level}))};assert.equal(P.budget(d,totalLevel,catalog.feats).total,expected,edition+JSON.stringify(rows));}
});
test('multiclass advancement preserves saved choices and DM approvals when a milestone is unavailable',()=>{
 const d=build();d.adobe={classLevels:[{classId:'fighter',level:1},{classId:'wizard',level:3}]};
 d.advancement.asiSpent=1;let b=P.budget(d,4,catalog.feats);assert.equal(b.over,1);assert.equal(b.remaining,0);assert.equal(d.advancement.asiSpent,1);
 d.advancement.asiSpent=0;d.rulesChoices.grants.__dm={bonusFeats:1,bonusAsis:1,usedAsis:0};b=P.budget(d,4,catalog.feats);assert.equal(b.remaining,1);assert.equal(b.asiRemaining,1);
 const feat=catalog.feats.find(f=>f.edition==='2024'&&f.category==='G'&&f.minimumLevel<=4);assert.equal(P.eligible(d,4,feat,catalog.feats),'');
 delete d.rulesChoices.grants.__dm;assert.match(P.eligible(d,4,feat,catalog.feats),/No available feat/);
});


test('daily lifestyle guidance matches the original table without guessing custom costs or changing coins',()=>{
 const expected=[['wretched','—'],['squalid','1 sp'],['poor','2 sp'],['modest','1 gp'],['comfortable','2 gp'],['wealthy','4 gp'],['aristocratic','10 gp min.']];
 assert.equal(P.lifestyles.length,expected.length);
 for(const [id,cost]of expected){const row=P.lifestyle(id);assert.equal(row.cost,cost);assert.equal(P.lifestyle('  '+row.name.toUpperCase()+'  '),row);assert.ok(Object.isFrozen(row));}
 for(const custom of ['',null,undefined,'Modest custom cost','Guild lodging','__proto__'])assert.equal(P.lifestyle(custom),null);
 const data=M.normalize({profile:{lifestyle:'  Modest  '},coins:{gp:42}}),before=JSON.stringify(data);assert.equal(P.lifestyle(data.profile.lifestyle).cost,'1 gp');assert.equal(JSON.stringify(data),before);assert.ok(Object.isFrozen(P.lifestyles));
});

test('body measurement text preserves Adobe units, fractions, custom notes and blank values through normalized persistence',()=>{
 for(const edition of ['2014','2024'])for(const [height,weight]of [['200cm','60kg'],['1,75 m','130 lb'],['5 ft 11 in','Varies'],['Unknown',''],['',''],['<b>180cm</b>','~60 kg']]){
  const d=M.normalize({build:{edition,classId:'cleric'},profile:{height,weight},hpCurrent:7,coins:{gp:42}}),before=JSON.stringify(d),r=M.normalize(JSON.parse(JSON.stringify(d)));assert.equal(r.profile.height,height);assert.equal(r.profile.weight,weight);assert.equal(JSON.stringify(d),before);assert.equal(r.hpCurrent,7);assert.equal(r.coins.gp,42);
 }
 for(const [input,expected]of [[181,181],['181',181],[' 181.5 ',181.5],[-5,0],[100001,100000],[null,0]]){assert.equal(P.normalizeProfile({height:input}).height,expected);assert.equal(P.normalizeProfile({weight:input}).weight,expected);}
 assert.equal(P.normalizeProfile({height:'x'.repeat(121)}).height.length,120);
});
