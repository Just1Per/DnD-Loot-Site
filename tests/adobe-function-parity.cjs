'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),A=require('../scripts/audit-adobe-functions.cjs'),base=path.resolve(__dirname,'../docs/adobe-inventory');
const read=name=>JSON.parse(fs.readFileSync(path.join(base,name),'utf8'));
const source=read('inventory.json'),comparison=read('populated-reference.json'),review=read('function-review.json');
test('current audit covers both source callback vocabularies without claiming full or dynamic parity',()=>{
 const report=A.build(source,comparison,review);assert.deepEqual(report.unresolvedCalls,[]);assert.equal(report.families.length,23);assert.equal(report.sources[0].sourceVersion,'MPMB 13.0.4 Printer Friendly');assert.equal(report.sources[1].sourceVersion,'MPMB 12.999 Printer Friendly');assert.notEqual(report.sources[0].sourceSha256,report.sources[1].sourceSha256);assert.deepEqual(report.dynamicReviewQueue.map(q=>q.sites),[287,428]);assert.ok(report.families.every(f=>f.status!=='complete'));assert.ok(report.families.find(f=>f.id==='abilities').tests.includes('tests/adobe-ability-components-browser.cjs'));assert.equal('percentage'in report,false);
});
test('new source callbacks remain visible and cannot inherit implementation status by discovery',()=>{
 const changed=structuredClone(source);changed.widgets.push({kind:'button',actions:[{calls:['NewUnreviewedMenu']}]});const r=A.build(changed,comparison,review);assert.deepEqual(r.unresolvedCalls,[{source:'paper-template',call:'NewUnreviewedMenu',status:'needs-review'}]);assert.equal(r.families.length,23);
});
test('duplicate classification, nonexistent evidence and falsely completed branches are rejected',()=>{
 const duplicate=structuredClone(review);duplicate.families[0].sourceCalls=['LoadAmmo'];assert.throws(()=>A.build(source,comparison,duplicate),/Duplicate source/);
 const missing=structuredClone(review);missing.families[0].tests=['tests/missing-evidence.cjs'];assert.throws(()=>A.build(source,comparison,missing),/Missing\/unsafe evidence/);
 const complete=structuredClone(review);complete.families[0].status='complete';assert.throws(()=>A.build(source,comparison,complete),/remaining branches/);
});
test('compact reference snapshots omit filled values, widget labels, callback arguments and raw source',()=>{
 const synthetic={...source,widgets:[{kind:'button',field:'PRIVATE_CHARACTER_NAME',value:'PRIVATE_VALUE',actions:[{calls:['PickFeature'],script:'PRIVATE_SCRIPT',args:['PRIVATE_ARGUMENT']}]}]};synthetic.modules=[{name:'AbilityScores',bytes:10,sha256:'a'.repeat(64),functionDefinitions:1,script:'PRIVATE_MODULE_SCRIPT'}];synthetic.dynamicUI=[{module:'AbilityScores',kind:'dialog',line:1,review:'unexpanded',args:['PRIVATE_UI_ARGUMENT']}];assert.throws(()=>A.reference({...synthetic,sourceVersion:'Unverified'}),/labelled/);const snapshot=A.reference(synthetic),text=JSON.stringify(snapshot);assert.deepEqual(snapshot.buttonCalls,{PickFeature:1});for(const value of ['PRIVATE_CHARACTER_NAME','PRIVATE_VALUE','PRIVATE_SCRIPT','PRIVATE_ARGUMENT','PRIVATE_MODULE_SCRIPT','PRIVATE_UI_ARGUMENT'])assert.equal(text.includes(value),false);assert.equal(snapshot.widgets,undefined);
});
test('checked-in report and Markdown are reproducible and stale outputs fail CI',()=>{
 const report=A.build(source,comparison,review);assert.deepEqual(read('function-parity.json'),report);assert.equal(fs.readFileSync(path.join(base,'function-parity.md'),'utf8'),A.markdown(report));A.main(['--check']);
});
