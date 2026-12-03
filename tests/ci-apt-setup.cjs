'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),{spawnSync,execFileSync}=require('node:child_process');
const script=path.resolve(__dirname,'../.github/scripts/prepare-browser-apt.sh');
function fixture(release='ID=ubuntu\nVERSION_ID=24.04\nVERSION_CODENAME=noble\n'){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'campaignatlas-apt-')),releaseFile=path.join(root,'os-release');fs.writeFileSync(releaseFile,release);fs.mkdirSync(path.join(root,'sources.list.d'));
 const files={'apt-mirrors.txt':'http://azure.archive.ubuntu.com/ubuntu\nhttp://us-east-2.ec2.archive.ubuntu.com/ubuntu\n','sources.list':'deb https://archive.ubuntu.com/ubuntu noble main\n','sources.list.d/ubuntu.sources':'Types: deb\nURIs: mirror+file:/etc/apt/apt-mirrors.txt\nSuites: noble noble-updates\nSigned-By: /usr/share/keyrings/ubuntu-archive-keyring.gpg\n','sources.list.d/third-party.list':'deb [signed-by=/usr/share/keyrings/vendor.gpg] https://packages.microsoft.com/ubuntu/24.04/prod noble main\n'};
 for(const [name,text]of Object.entries(files))fs.writeFileSync(path.join(root,name),text);
 return {root,releaseFile,files,prepare:()=>execFileSync('bash',[script,root,releaseFile]),cleanup:()=>fs.rmSync(root,{recursive:true,force:true})};
}
test('Browser APT setup selects only signed Ubuntu 24.04 main/universe sources, retains the Ubuntu index cache and preserves original repositories',()=>{
 const f=fixture();try{f.prepare();const source=fs.readFileSync(path.join(f.root,'campaignatlas/ubuntu.sources'),'utf8'),config=fs.readFileSync(path.join(f.root,'apt.conf.d/80campaignatlas-network'),'utf8');
  assert.match(source,/URIs: https:\/\/archive\.ubuntu\.com\/ubuntu\n/);assert.match(source,/Suites: noble noble-updates noble-backports noble-security/);assert.match(source,/Components: main universe/);assert.match(source,/Signed-By: \/usr\/share\/keyrings\/ubuntu-archive-keyring\.gpg/);assert.match(source,/By-Hash: force/);assert.doesNotMatch(source,/microsoft|azure|ec2/i);
  assert.ok(config.includes('Dir::Etc::sourcelist "'+f.root+'/campaignatlas/ubuntu.sources";'));assert.match(config,/Dir::Etc::sourceparts "-"/);assert.doesNotMatch(config,/Dir::State::lists/);assert.match(config,/APT::Update::Error-Mode "any"/);assert.match(config,/Acquire::Languages "none"/);assert.match(config,/Acquire::Retries "2"/);assert.match(config,/Acquire::https::Timeout "20"/);assert.doesNotMatch(config+source,/Verify-Peer|AllowUnauthenticated|AllowInsecure|trusted=yes/);
  for(const [name,text]of Object.entries(f.files))assert.equal(fs.readFileSync(path.join(f.root,name),'utf8'),text,'The runner’s original repositories stay intact');f.prepare();assert.equal(fs.readFileSync(path.join(f.root,'apt.conf.d/80campaignatlas-network'),'utf8'),config);
 }finally{f.cleanup();}
});
test('The native APT resolver requests only the isolated signed Ubuntu metadata despite unrelated configured repositories',{skip:process.platform!=='linux'||!fs.existsSync('/usr/bin/apt-get')},()=>{
 const f=fixture();try{f.prepare();fs.mkdirSync(path.join(f.root,'lists/partial'),{recursive:true});const result=spawnSync('/usr/bin/apt-get',['-c',path.join(f.root,'apt.conf.d/80campaignatlas-network'),'-o','Dir::State::lists='+path.join(f.root,'lists'),'--print-uris','update'],{encoding:'utf8',timeout:10000});assert.equal(result.status,0,result.stderr);const requests=result.stdout.split('\n').filter(line=>line.startsWith("'https://"));assert.equal(requests.filter(line=>line.includes('/InRelease\'')).length,4,result.stdout);for(const line of requests)assert.match(line,/^'https:\/\/archive\.ubuntu\.com\/ubuntu\/dists\/noble(?:-updates|-backports|-security)?\//);assert.doesNotMatch(result.stdout,/microsoft|azure|ec2/);
 }finally{f.cleanup();}
});
test('Unsupported runner releases fail before modifying APT configuration',()=>{
 for(const release of ['ID=debian\nVERSION_ID=13\nVERSION_CODENAME=trixie\n','ID=ubuntu\nVERSION_ID=26.04\nVERSION_CODENAME=resolute\n']){const f=fixture(release);try{const result=spawnSync('bash',[script,f.root,f.releaseFile],{encoding:'utf8'});assert.equal(result.status,1);assert.match(result.stderr,/requires the pinned Ubuntu 24.04/);assert.equal(fs.existsSync(path.join(f.root,'apt.conf.d')),false);}finally{f.cleanup();}}
});
