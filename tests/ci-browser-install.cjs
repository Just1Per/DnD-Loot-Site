'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync}=require('node:child_process');
const I=require('../.github/scripts/install-browser.cjs'),root=path.resolve(__dirname,'..');
const ok={status:0,stdout:'Installed\n',stderr:''},network={status:100,stderr:'Failed to fetch https://archive.ubuntu.com/ubuntu/pool/package.deb 503 Service Unavailable'};
function fixture(results){const reportDir=fs.mkdtempSync(path.join(os.tmpdir(),'campaignatlas-install-')),calls=[],waits=[];let tick=0;return {calls,waits,reportDir,run:()=>I.run({reportDir,env:{GITHUB_SHA:'synthetic-commit',GITHUB_RUN_ID:'test-run'},runner:(command,args)=>{calls.push([command,...args]);const next=results.shift();assert.ok(next,'No unexpected installation attempt');return next;},wait:ms=>waits.push(ms),clock:()=>tick+=10,log:()=>{}}),cleanup:()=>fs.rmSync(reportDir,{recursive:true,force:true})};}
test('Successful installation separates system/PDF packages from the pinned unprivileged browser download and leaves a complete report',()=>{
 const f=fixture([ok,ok]);try{const result=f.run();assert.equal(result.exitCode,0);assert.equal(result.report.success,true);assert.equal(f.calls.length,2);assert.equal(f.calls[0][0],'sudo');assert.equal(f.calls[0][2],'timeout');assert.equal(f.calls[1][0],'timeout');assert.deepEqual(f.calls[1].slice(-3),['playwright','install','chromium']);assert.doesNotMatch(JSON.stringify(f.calls),/--with-deps|npm test|--test/);assert.deepEqual(f.waits,[]);const report=JSON.parse(fs.readFileSync(path.join(f.reportDir,'browser-install.json')));assert.equal(report.commit,'synthetic-commit');assert.ok(report.phases.every(p=>p.status==='success'&&p.attempts.length===1));assert.match(fs.readFileSync(path.join(f.reportDir,'browser-install.log'),'utf8'),/Tests can now run once/);
 }finally{f.cleanup();}
});
test('Temporary system downloads retry once, then continue with Chromium without rerunning tests',()=>{
 const f=fixture([network,ok,ok]);try{const result=f.run();assert.equal(result.exitCode,0);assert.deepEqual(f.calls[0],f.calls[1]);assert.equal(f.calls[2][0],'timeout');assert.deepEqual(f.waits,[5000]);assert.equal(result.report.phases[0].attempts.length,2);assert.equal(result.report.phases[0].attempts[0].retryable,true);assert.match(fs.readFileSync(path.join(f.reportDir,'browser-install.log'),'utf8'),/503 Service Unavailable[\s\S]*retrying system-packages/);
 }finally{f.cleanup();}
});
test('A transient browser CDN error retries only the browser phase and preserves the successful system setup',()=>{
 const f=fixture([ok,{status:1,stderr:'Error: Download failed: server returned code 502 body Bad Gateway'},ok]);try{const result=f.run();assert.equal(result.exitCode,0);assert.equal(result.report.phases[0].attempts.length,1);assert.equal(result.report.phases[1].attempts.length,2);assert.deepEqual(f.calls[1],f.calls[2]);assert.equal(f.calls.filter(c=>c[0]==='sudo').length,1);
 }finally{f.cleanup();}
});
test('Two failed attempts stop the job, preserve diagnostics and leave later phases explicitly unstarted',()=>{
 const f=fixture([network,network]);try{const result=f.run();assert.equal(result.exitCode,100);assert.equal(result.report.success,false);assert.equal(result.report.failedPhase,'system-packages');assert.equal(result.report.phases[0].attempts.length,2);assert.equal(result.report.phases[1].status,'not-started');assert.equal(f.calls.length,2);assert.deepEqual(f.waits,[5000]);assert.equal(JSON.parse(fs.readFileSync(path.join(f.reportDir,'browser-install.json'))).success,false);
 }finally{f.cleanup();}
});
test('Package configuration, signing, certificate, executable and cancellation errors fail immediately',()=>{
 for(const result of [{status:100,stderr:'Unable to locate package nope'},{status:100,stderr:'Failed to fetch https://archive.ubuntu.com/ubuntu/index 503 Service Unavailable; GPG error NO_PUBKEY 1234'},{status:100,stderr:'BADSIG invalid archive signature'},{status:100,stderr:'Certificate verification failed'},{status:100,stderr:'Repository is not signed'},{status:130},{status:null,signal:'SIGTERM'},{status:null,error:Object.assign(Error('Missing timeout'),{code:'ENOENT'})}]){const f=fixture([result]);try{const output=f.run();assert.notEqual(output.exitCode,0);assert.equal(f.calls.length,1);assert.deepEqual(f.waits,[]);}finally{f.cleanup();}}
});
test('Timeouts and inconsistent mirror indexes have a bounded verified retry; permanent failures stay nonretryable',()=>{
 for(const result of [{status:124},{status:100,stderr:'File has unexpected size (1230368 != 1230288). Mirror sync in progress?'},{status:100,stderr:'Hash Sum mismatch'}])assert.equal(I.retryable(result),true);
 assert.equal(I.retryable({status:1,stderr:'Error: invalid browser configuration'}),false);assert.equal(I.retryable({status:137}),false);
 const f=fixture([{status:124},ok,ok]);try{assert.equal(f.run().exitCode,0);assert.equal(f.calls.length,3);}finally{f.cleanup();}
});
test('GNU timeout terminates the installation process group rather than leaving delayed children running',{skip:process.platform!=='linux'||!fs.existsSync('/usr/bin/timeout')},async()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'campaignatlas-timeout-')),file=path.join(dir,'late-write');try{const code='require("node:child_process").spawn(process.execPath,["-e",'+JSON.stringify('setTimeout(()=>require("node:fs").writeFileSync('+JSON.stringify(file)+',"bad"),700)')+'],{stdio:"ignore"});setInterval(()=>{},1000)';const result=spawnSync('/usr/bin/timeout',['--signal=TERM','--kill-after=1s','0.15s',process.execPath,'-e',code],{timeout:3000});assert.equal(result.status,124);await new Promise(resolve=>setTimeout(resolve,900));assert.equal(fs.existsSync(file),false);}finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('The real system helper uses pinned Playwright dependencies before PDF tools and stops on a failed dependency install',{skip:process.platform==='win32'},()=>{
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'campaignatlas-system-helper-')),logFile=path.join(dir,'calls.jsonl'),node=path.join(dir,'node-helper'),apt=path.join(dir,'apt-get');
 try{
  const code='#!/bin/sh\n"'+process.execPath+'" -e \'require("node:fs").appendFileSync(process.env.CI_BROWSER_TEST_LOG,JSON.stringify({name:process.argv[1],args:process.argv.slice(2),frontend:process.env.DEBIAN_FRONTEND})+"\\n");process.exit(process.argv[1]==="node"?Number(process.env.CI_BROWSER_TEST_FAIL||0):0)\' ';
  fs.writeFileSync(node,code+'node "$@"\n',{mode:0o755});fs.writeFileSync(apt,code+'apt "$@"\n',{mode:0o755});const env={...process.env,PATH:dir+path.delimiter+process.env.PATH,CI_BROWSER_TEST_LOG:logFile};
  const run=spawnSync('bash',[root+'/.github/scripts/install-browser-system.sh',node,'pinned-profile-runner'],{env,encoding:'utf8'});assert.equal(run.status,0,run.stderr);const calls=fs.readFileSync(logFile,'utf8').trim().split('\n').map(line=>JSON.parse(line));assert.deepEqual(calls.map(c=>c.name),['node','apt']);assert.deepEqual(calls[0].args,['pinned-profile-runner','run','browser','--','playwright','install-deps','chromium']);assert.deepEqual(calls[1].args,['install','-y','--no-install-recommends','poppler-utils']);assert.ok(calls.every(c=>c.frontend==='noninteractive'));
  fs.writeFileSync(logFile,'');const failed=spawnSync('bash',[root+'/.github/scripts/install-browser-system.sh',node,'pinned-profile-runner'],{env:{...env,CI_BROWSER_TEST_FAIL:'7'},encoding:'utf8'});assert.equal(failed.status,7);assert.equal(fs.readFileSync(logFile,'utf8').trim().split('\n').length,1);
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
});
test('Every existing browser job uses the shared setup; tests remain separate and setup changes trigger both consumers',()=>{
 const action=fs.readFileSync(root+'/.github/actions/setup-browser/action.yml','utf8'),workspace=fs.readFileSync(root+'/.github/workflows/campaign-workspace-tests.yml','utf8'),catalogue=fs.readFileSync(root+'/.github/workflows/item-catalogue-audit.yml','utf8');assert.match(action,/prepare-browser-apt.sh/);assert.match(action,/install-browser.cjs/);assert.equal((workspace.match(/uses: \.\/\.github\/actions\/setup-browser/g)||[]).length,4);assert.match(catalogue,/uses: \.\/\.github\/actions\/setup-browser/);for(const text of [workspace,catalogue]){assert.doesNotMatch(text,/playwright install --with-deps/);assert.ok(text.includes('.github/actions/setup-browser/**'));assert.ok(text.includes('.github/scripts/install-browser*'));}assert.match(workspace,/npm --prefix tests run test:adobe-connected/);assert.match(workspace,/npm --prefix tests run test:site-browser/);assert.match(workspace,/"\$ADOBE_RESULT" != success/);
});
