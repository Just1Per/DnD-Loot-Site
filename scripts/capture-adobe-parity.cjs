'use strict';
// Read-only audit of synthetic characters. Never connects to a real Firebase account.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
async function main(output){
 if(!output)throw Error('Provide an output JSON path.');
 const browser=await chromium.launch({headless:true}),result={format:1,commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),scope:'Synthetic fixture; adapter/DOM states only. A connected field is not proof of every source menu branch.',scenarios:[]};
 try{
  for(const [edition,classId,level]of [['2014','sorcerer',4],['2024','sorcerer',4],['2024','druid',8]]){
   const {page,errors}=await require('../tests/adobe-browser-fixture.cjs')(browser,{legacyPresentation:true});
   await page.evaluate(async({edition,classId,level})=>{
    auditSeed('player');characters[0].level=level;testSheetDocs['campaigns/a/characters/c1']={...characters[0]};await openCharacterSheet('c1');
    const d=sheetSession.data;Object.assign(d.build,{edition,classId,race:edition==='2024'?'human-2024':'human',background:edition==='2024'?'criminal-2024':'acolyte-2014',scoreMode:'total',scoreMethod:'manual'});Object.assign(d.abilities,{str:12,dex:14,con:14,int:12,wis:16,cha:16});d.adobe.classLevels=[{classId,level}];d.build.optionalAbility.type='honor';d.build.optionalAbility.base=14;d.adobe.paperCombat.secondaryDC.visible=true;d.adobe.companions=CharacterAdobeEngine.normalize({companions:[{name:'Audit companion',type:'companion',creature:'Wolf',hpCurrent:7,hpMax:11}]}).companions;
    d.spells=CharacterCatalog.data.spells.filter(s=>s.edition===edition&&(s.classesByEdition?.[edition]||s.classes||[]).includes(classId)&&['Fire Bolt','Burning Hands','Cure Wounds'].includes(s.name)).slice(0,3).map(s=>({...CharacterCatalog.spellRow(s),classId,prepared:true}));renderCharacterSheet();readSheetForm();
    window.auditDescriptors=new Map();const describe=CharacterAdobeFields.describe;CharacterAdobeFields.describe=(f,c)=>{const d=describe(f,c);auditDescriptors.set(c.pageId+'|'+f.id,{page:c.pageId,id:f.id,state:d.state,kind:d.kind,hidden:d.hidden===true,command:d.command||null,special:Object.keys(d).filter(k=>!['value','reason','options','choices','label','state','kind','max','min','hidden','command'].includes(k)&&d[k]!==undefined&&d[k]!==false)});return d;};
   },{edition,classId,level});
   await page.locator('#sheetStyle').selectOption('adobe');await page.evaluate(()=>CharacterAdobeView.ready());
   const manifest=JSON.parse(fs.readFileSync(path.resolve(__dirname,'../data/adobe-pages/pages.json'),'utf8')),scenario={edition,classId,level,pages:[],errors};
   for(const row of manifest.pages){
    try{
     await page.evaluate(id=>CharacterAdobeView.showPage(id),row.id);
     const snapshot=await page.evaluate(()=>{const root=document.getElementById('sheetAdobeView').shadowRoot,p=root.getElementById('adobePaper');return{fields:[...p.querySelectorAll('[data-pdf-field]')].map(n=>({id:n.dataset.pdfField,state:n.closest('.field')?.dataset.state||'unknown',hidden:!!n.closest('.field')?.hidden,disabled:n.disabled,readOnly:n.readOnly===true})),buttons:[...p.querySelectorAll('[data-pdf-button]')].map(n=>({id:n.dataset.pdfButton,disabled:n.disabled,hidden:n.hidden})),status:root.getElementById('adobeStatus').textContent};});
     scenario.pages.push({id:row.id,...snapshot});
    }catch(error){scenario.pages.push({id:row.id,error:error.message});}
   }
   scenario.descriptors=await page.evaluate(()=>[...auditDescriptors.values()]);result.scenarios.push(scenario);await page.close();console.log(edition+' '+classId+': '+scenario.pages.length+' template attempts; '+scenario.descriptors.length+' field states');
  }
 }finally{await browser.close();fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(result,null,2)+'\n');}
 if(result.scenarios.some(s=>s.errors.length||s.pages.some(p=>p.error||/could not|Cannot read|failed/i.test(p.status||''))))throw Error('Audit includes rendering errors; inspect the output.');
}
if(require.main===module)main(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1;});
module.exports={main};
