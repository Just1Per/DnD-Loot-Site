'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),I=require('../scripts/inspect-adobe-menus.cjs'),E=require('../scripts/build-adobe-parity-evidence.cjs');
test('source inspection never executes PDF code or exports labels, prose and filled values',()=>{
 delete global.__pdfAuditExecuted;
 const [r]=I.inspect([{name:'Synthetic',script:'globalThis.__pdfAuditExecuted=true; function Menu(){return [{cName:"PRIVATE_RULE_PROSE",cReturn:"remove",item_id:"slot"},{cReturn:"add#"+variable}];}'}]);
 assert.equal(global.__pdfAuditExecuted,undefined);assert.equal(r.parseError,null);assert.equal(r.functions[0].name,'Menu');assert.deepEqual(r.menus.map(m=>m.staticId),['remove',null]);assert.equal(r.controls[0].staticId,'slot');assert.equal(JSON.stringify(r).includes('PRIVATE_RULE_PROSE'),false);
 const [bad]=I.inspect([{name:'Broken',script:'function PRIVATE_RULE_PROSE ('}]);assert.ok(bad.parseError);assert.equal(JSON.stringify(bad).includes('PRIVATE_RULE_PROSE'),false);
});
test('instantiated spell-page prefixes map to their template, and rendering is never promoted to full parity',()=>{
 assert.equal(E.canonical('P4.SSfront.spells.name.0'),'spells.name.0');assert.equal(E.webPage({location:'page-5',field:'P4.SSfront.spells.name.0'}),'template-SSfront');
 const w={location:'page-1',kind:'text',actions:[],visible:true,readOnly:false};assert.equal(E.classify(w,['Speed'],[{state:'pending'}]),'pending-field');assert.equal(E.classify(w,['Speed'],[{state:'computed'}]),'rendered-not-branch-certified');assert.equal(E.classify(w,[],[]),'visible-not-exported-needs-review');assert.equal(E.classify({...w,visible:false},[],[]),'source-hidden-not-exported');assert.equal(E.classify({...w,location:'template-remember'},[],[]),'internal-persistence');assert.equal(E.classify({...w,kind:'button',readOnly:true},[],[]),'static-artwork-or-label');
});
test('browser evidence rejects partial, failed, duplicate and stale runs instead of reporting a false green audit',()=>{
 const good={commit:'reviewed',complete:true,suites:[{suite:'one',status:'passed',exitCode:0},{suite:'two',status:'passed',exitCode:0}]};
 assert.equal(E.verifyRuns([good],['one','two'],'reviewed').complete,true);
 for(const reports of [[],[{...good,complete:false}],[{...good,commit:'other'}],[good,good],[{...good,suites:[good.suites[0]]}],[{...good,suites:[good.suites[0],{...good.suites[1],status:'failed',exitCode:1}]}],[{...good,suites:[good.suites[0],{...good.suites[1],exitCode:1}]}]])assert.equal(E.verifyRuns(reports,['one','two'],'reviewed').complete,false);
});
