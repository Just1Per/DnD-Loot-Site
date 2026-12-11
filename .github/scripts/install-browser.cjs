'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..'),attemptLimit=2,retryDelayMs=5000;
function phases(){
 const profile=path.join(root,'scripts/test-profiles.cjs');
 return [
  {id:'system-packages',timeoutSeconds:150,command:['sudo','-n','timeout','--signal=TERM','--kill-after=5s','150s','bash',path.join(__dirname,'install-browser-system.sh'),process.execPath,profile]},
  {id:'chromium-download',timeoutSeconds:60,command:['timeout','--signal=TERM','--kill-after=5s','60s',process.execPath,profile,'run','browser','--','playwright','install','chromium']}
 ];
}
function retryable(result){
 if(result.error||result.signal||result.status===0||[130,137,143].includes(result.status))return false;
 const output=(result.stdout||'')+'\n'+(result.stderr||'');
 // Integrity/authentication/configuration failures stay visible. A stale package
 // index may be retried, but the next attempt must still verify every signature/hash.
 if(/NO_PUBKEY|BADSIG|EXPKEYSIG|GPG error|signature verification failed|certificate verification failed|is not signed|no longer signed|unauthenticated packages|Unable to locate package|unmet dependencies|unsupported.*(?:host|platform)|permission denied/i.test(output))return false;
 return result.status===124||/Temporary failure resolving|Could not resolve|EAI_AGAIN|ENOTFOUND|ECONNRESET|ETIMEDOUT|ECONNREFUSED|socket hang up|Connection (?:timed out|failed|reset)|network (?:is unreachable|error)|Hash Sum mismatch|File has unexpected size|(?:Error: Download failed|Failed to fetch|Server returned|Unexpected status|HTTP)[^\n]*(?:403|404|408|429|5\d\d)|(?:403|404|408|429|5\d\d)[^\n]*(?:Forbidden|Not Found|Too Many Requests|Bad Gateway|Service Unavailable|Gateway Time)/i.test(output);
}
function run({runner,wait,clock=()=>Date.now(),reportDir='/tmp/campaignatlas-ui-checks',log=message=>process.stdout.write(message),env=process.env}={}){
 runner||=((command,args)=>spawnSync(command,args,{cwd:root,env:{...env,CI:'1',PLAYWRIGHT_DOWNLOAD_CONNECTION_TIMEOUT:'20000'},encoding:'utf8',maxBuffer:16*1024*1024}));
 wait||=(ms=>Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,ms));
 fs.mkdirSync(reportDir,{recursive:true});const logFile=path.join(reportDir,'browser-install.log'),reportFile=path.join(reportDir,'browser-install.json');fs.writeFileSync(logFile,'');
 const report={schemaVersion:1,commit:env.GITHUB_SHA||null,runId:env.GITHUB_RUN_ID||null,attemptLimit,success:false,phases:phases().map(phase=>({...phase,status:'not-started',attempts:[]}))};
 const save=()=>fs.writeFileSync(reportFile,JSON.stringify(report,null,2)+'\n'),write=message=>{fs.appendFileSync(logFile,message);log(message);};save();
 for(const phase of report.phases){
  phase.status='running';save();
  for(let attempt=1;attempt<=attemptLimit;attempt++){
   write('\nInstalling '+phase.id+' (attempt '+attempt+'/'+attemptLimit+', timeout '+phase.timeoutSeconds+'s)\n');const started=clock();let result;
   try{result=runner(phase.command[0],phase.command.slice(1));}catch(error){result={status:null,error,stderr:error.message};}
   const entry={attempt,elapsedMs:Math.max(0,clock()-started),exitCode:result.status??null,signal:result.signal||null,error:result.error?.code||null,retryable:retryable(result)};phase.attempts.push(entry);
   write(String(result.stdout||'')+String(result.stderr||''));if(result.error)write('\nInstaller process error: '+result.error.message+'\n');
   if(result.status===0&&!result.error&&!result.signal){phase.status='success';write('\nInstalled '+phase.id+' in '+entry.elapsedMs+'ms.\n');save();break;}
   save();if(entry.retryable&&attempt<attemptLimit){write('\nTemporary installation failure; retrying '+phase.id+' after '+retryDelayMs+'ms.\n');wait(retryDelayMs);continue;}
   phase.status='failure';report.failedPhase=phase.id;save();write('\nBrowser setup failed in '+phase.id+'. Logs: '+logFile+'; report: '+reportFile+'\n');return {exitCode:Number.isInteger(result.status)&&result.status>0?result.status:1,report};
  }
 }
 report.success=true;save();write('\nBrowser and PDF setup complete. Tests can now run once.\n');return {exitCode:0,report};
}
if(require.main===module){if(process.argv.length!==2){console.error('Usage: node .github/scripts/install-browser.cjs');process.exitCode=2;}else{try{process.exitCode=run().exitCode;}catch(error){console.error(error);process.exitCode=1;}}}
module.exports={phases,retryable,run,attemptLimit,retryDelayMs};
