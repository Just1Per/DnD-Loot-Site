'use strict';
// Function families are manually reviewed. Discovery/evidence files never confer completion.
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..'),folder='docs/adobe-inventory/';
const read=file=>JSON.parse(fs.readFileSync(path.join(root,file),'utf8'));
function buttonCalls(inventory){
 const counts={};for(const widget of inventory.widgets||[])if(widget.kind==='button'){
  const calls=new Set((widget.actions||[]).flatMap(action=>action.calls||[]));for(const call of calls)counts[call]=(counts[call]||0)+1;
 }return Object.fromEntries(Object.entries(counts).sort(([a],[b])=>a.localeCompare(b)));
}
function reference(inventory){
 if(!inventory.sourceVersion||/unverified/i.test(inventory.sourceVersion)||!/^[a-f0-9]{64}$/.test(inventory.sourceSha256))throw Error('A labelled, hashed static source scan is required.');
 return{format:1,sourceVersion:inventory.sourceVersion,sourceSha256:inventory.sourceSha256,
  scope:'Static metadata only. Filled values, callback arguments and executable PDF scripts are excluded.',
  counts:{pages:inventory.pages.filter(p=>p.page).length,widgets:inventory.widgets.length,buttons:inventory.widgets.filter(w=>w.kind==='button').length,dynamicUI:inventory.dynamicUI.length},
  buttonCalls:buttonCalls(inventory),
  modules:inventory.modules.map(({name,bytes,sha256,functionDefinitions})=>({name,bytes,sha256,functionDefinitions})),
  dynamicUI:inventory.dynamicUI.map(({module,kind,line,review})=>({module,kind,line,review}))};
}
function build(inventory,comparison,review,exists=file=>fs.existsSync(path.join(root,file))){
 const seen=new Set(),mapped=new Map(),validStatuses=['partial','needs-review','complete','missing'];
 const sources=[{...reference(inventory),id:'paper-template'},{...comparison,id:'populated-reference'}];
 const families=review.families.map(family=>{
  if(!/^[a-z][a-z0-9-]+$/.test(family.id)||seen.has(family.id))throw Error('Duplicate or invalid family: '+family.id);seen.add(family.id);
  if(!validStatuses.includes(family.status)||!family.supported.length||!Array.isArray(family.remaining))throw Error('Incomplete review: '+family.id);
  if(family.status==='complete'&&family.remaining.length)throw Error('Complete family has remaining branches: '+family.id);
  for(const file of [...family.implementation,...family.tests])if(!/^(?:js\/modules|tests)\/[-a-z0-9.]+$/.test(file)||!exists(file))throw Error('Missing/unsafe evidence: '+file);
  for(const call of family.sourceCalls){if(mapped.has(call))throw Error('Duplicate source function: '+call);mapped.set(call,family.id);}
  return{...family,sourceOccurrences:sources.map(source=>({source:source.id,calls:Object.fromEntries(family.sourceCalls.filter(call=>source.buttonCalls[call]).map(call=>[call,source.buttonCalls[call]]))}))};
 });
 const unresolvedCalls=sources.flatMap(source=>Object.keys(source.buttonCalls).filter(call=>!mapped.has(call)).map(call=>({source:source.id,call,status:'needs-review'})));
 return{format:1,scope:'Current function-family review, not a completion percentage or a full dynamic-menu branch audit.',
  evidenceNote:'Implementation and regression paths are traceable evidence, not proof that tests were run by this generator. No source script is executed.',
  reviewedAgainst:review.reviewedAgainst,sources:sources.map(({modules,dynamicUI,buttonCalls,...source})=>({...source,moduleCount:modules.length})),
  families,unresolvedCalls,
  dynamicReviewQueue:sources.map(source=>({source:source.id,status:'needs-review',sites:source.dynamicUI.length,modules:Object.fromEntries([...new Set(source.dynamicUI.map(site=>site.module))].sort().map(name=>[name,source.dynamicUI.filter(site=>site.module===name).length]))})),
  limitations:['Repeated templates and artwork are not distinct player features.','Calls are routing evidence; nested menu branches require explicit review.','Unexpanded dynamic sites, calculated-field events and visual/print equivalence remain separate review work.','The populated 12.999 reference and the 13.0.4 paper template are different source versions.','Rule support for 2014/2024 is audited separately; an adapter is not full automation.']};
}
function markdown(report){
 const link=file=>'['+path.basename(file)+'](../../'+file+')';
 const lines=['# Current Adobe function parity review','',report.scope,'',
  'Use this review for current scope; [web-bindings.md](web-bindings.md) retains detailed historical checkpoints. No full-parity percentage is asserted.','',
  '## References','',...report.sources.map(s=>'- **'+s.sourceVersion+'** (`'+s.id+'`): '+s.counts.buttons+' button occurrences; '+s.counts.dynamicUI+' dynamic UI sites. SHA-256 `'+s.sourceSha256+'`.'),'',
  'The populated original is version 12.999. The web paper geometry uses 13.0.4. The scans contain metadata only; neither source version is silently substituted for the other.','',
  '## Review in sheet order','','| Order | Function family | Status | Confirmed remaining work |','|---|---|---|---|',
  ...report.families.map(f=>'| '+f.page+' | ['+f.title+'](#'+f.id+') | '+f.status+' | '+f.remaining.join(' ')+' |'),''];
 for(const f of report.families){lines.push('<a id="'+f.id+'"></a>','', '### '+f.title,'', '**Status:** '+f.status+'.','',...f.supported.map(t=>'- Delivered: '+t),...f.remaining.map(t=>'- Open: '+t),'',
  ...(f.sourceReview?['Source review: `'+f.sourceReview.version+'` · `'+f.sourceReview.module+'` · '+f.sourceReview.functions.map(name=>'`'+name+'`').join(', ')+'. '+f.sourceReview.reviewed,'']:[]),
  'Original button callbacks: '+(f.sourceCalls.length?f.sourceCalls.map(c=>'`'+c+'`').join(', '):'field/dialog workflow, not a pushbutton callback')+'.','',
  'Implementation: '+f.implementation.map(link).join(', ')+'.','', 'Regressions: '+f.tests.map(link).join(', ')+'.','');}
 lines.push('## Unresolved discovery','',...report.dynamicReviewQueue.map(q=>'- '+q.source+': '+q.sites+' dynamic menu/dialog sites await branch-by-branch review.'),
  '- Unclassified button callbacks: '+report.unresolvedCalls.length+'. This is routing coverage, not functional completion.','',...report.limitations.map(t=>'- '+t),'',
  '## Reproduce','', '`node scripts/audit-adobe-functions.cjs` regenerates this document and its JSON. `--check` rejects stale outputs or newly unclassified callbacks. Manual reviews live in `function-review.json`.','',
  'To refresh the populated reference metadata, first verify its printed version label, then scan without executing scripts:','',
  '```sh','python3 scripts/scan-adobe-sheet.py /path/to/reference.pdf --source-version "MPMB 12.999 Printer Friendly" --output /tmp/adobe-reference',
  'node scripts/audit-adobe-functions.cjs --reference /tmp/adobe-reference/inventory.json','```','',
  'The compact reference snapshot deliberately omits all widget values and source scripts. Updating evidence files never changes a manually reviewed status.','');
 return lines.join('\n');
}
function main(args){
 const check=args.length===1&&args[0]==='--check',refresh=args.length===2&&args[0]==='--reference';
 if(args.length&&!check&&!refresh)throw Error('Usage: audit-adobe-functions.cjs [--check | --reference SCAN_JSON]');
 const snapshot=folder+'populated-reference.json';
 if(refresh)fs.writeFileSync(path.join(root,snapshot),JSON.stringify(reference(JSON.parse(fs.readFileSync(args[1],'utf8'))),null,2)+'\n');
 const report=build(read(folder+'inventory.json'),read(snapshot),read(folder+'function-review.json'));
 const outputs={'function-parity.json':JSON.stringify(report,null,2)+'\n','function-parity.md':markdown(report)};
 for(const [name,value]of Object.entries(outputs)){const file=path.join(root,folder+name);if(check){if(!fs.existsSync(file)||fs.readFileSync(file,'utf8')!==value)throw Error('Stale function parity output: '+name);}else fs.writeFileSync(file,value);}
 if(report.unresolvedCalls.length)throw Error('Review new source callbacks: '+report.unresolvedCalls.map(r=>r.call).join(', '));
 console.log('Adobe function review: '+report.families.length+' families; both reference callback sets classified; dynamic branches remain explicitly open.');
}
if(require.main===module)try{main(process.argv.slice(2));}catch(error){console.error(error.message);process.exitCode=1;}
module.exports={buttonCalls,reference,build,markdown,main};
