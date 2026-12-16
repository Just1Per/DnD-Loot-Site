'use strict';
// Independent numeric expectations for source-compatible checks, before class/item effects.
const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('../js/modules/character-sheet-model');
function run(){
 let cases=0,assertions=0;const equal=(actual,expected)=>{assert.equal(actual,expected);assertions++;};
 for(const edition of ['2014','2024'])for(let score=1;score<=30;score++)for(let level=1;level<=20;level++)for(const rank of [0,.5,1,2])for(const dice of [false,true]){
  const abilities=Object.fromEntries(Object.keys(M.abilities).map(k=>[k,score])),skills=Object.fromEntries(Object.keys(M.skills).map(k=>[k,{rank,bonus:-1}])),saves=Object.fromEntries(Object.keys(M.abilities).map(k=>[k,{proficient:true,bonus:1}]));
  const data=M.normalize({build:{edition,scoreMode:'total'},abilities,skills,saves,spellAbility:'cha',spellAttackBonus:1,spellDCBonus:2,initiativeBonus:3,passiveBonus:1});data.adobe={proficiencyDice:dice};const d=M.derive(data,level),pb=2+Math.floor((level-1)/4),mod=Math.floor((score-10)/2),trained=Math.floor(pb*rank);
  equal(d.pb,pb);for(const key of Object.keys(M.abilities)){equal(d.mods[key],mod);equal(d.saves[key],mod+(dice?0:pb)+1);}for(const key of Object.keys(M.skills))equal(d.skills[key],mod+(dice?0:trained)-1);
  equal(d.initiative,mod+3);equal(d.spellAttack,mod+(dice?0:pb)+1);equal(d.spellDC,8+pb+mod+2);equal(d.passive,10+mod+trained);cases++;
 }
 return{format:1,scope:'Generic numeric checks only: scores 1–30, levels 1–20, both editions, four training ranks, fixed/dice proficiency. Conditional class/race/feat/spell/item effects require their separate regressions; no Acrobat runtime is executed.',cases,assertions,passed:true};
}
if(require.main===module){const result=run();if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(result,null,2)+'\n');console.log(JSON.stringify(result));}
module.exports={run};
