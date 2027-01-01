'use strict';
/* Adobe/MPMB base creature mechanics used by Companion/Familiar/Wild Shape pages. */
var CharacterCreatureData = (() => {
  const rows=[],supplements=[],revisedFamiliars=[];
  const byId=new Map(),byName=new Map();
  function add(batch){for(const row of batch||[]){if(!row?.id||byId.has(row.id))continue;rows.push(row);byId.set(row.id,row);const name=String(row.name||'').trim().toLowerCase();if(name&&!byName.has(name))byName.set(name,row)}}
  function addSupplement(batch){for(const row of batch||[]){if(!row?.id||byId.has(row.id))continue;supplements.push(row);byId.set(row.id,row);byName.set(String(row.name||'').trim().toLowerCase(),row);}}
  function addRevisedFamiliar(batch){for(const row of batch||[]){if(!row?.id||byId.has(row.id))continue;revisedFamiliars.push(row);byId.set(row.id,row);byName.set(String(row.name||'').trim().toLowerCase(),row);}}
  const find=id=>byId.get(id)||byName.get(String(id||'').trim().toLowerCase())||null;
  const search=(query='')=>{const q=String(query).trim().toLowerCase();return q?rows.filter(row=>row.name.toLowerCase().includes(q)||String(row.type||'').toLowerCase().includes(q)):rows.slice()};
  return {rows,supplements,revisedFamiliars,add,addSupplement,addRevisedFamiliar,find,search};
})();
// Revised familiar forms use the existing SRD 5.2.1 monster facts (CC BY 4.0).
CharacterCreatureData.addRevisedFamiliar([{"id":"skeleton-2024","name":"Skeleton (2024)","size":"Medium","type":"Undead","ac":14,"hp":13,"hd":[2,8],"speed":"30 ft","scores":[10,16,15,6,8,5],"pb":2,"cr":"1/4","senses":"Darkvision 60 ft","res":"","imm":"poison","cimm":"exhaustion, poisoned","attacks":[{"n":"Shortsword","a":2,"d":[1,6,"piercing"],"r":"Melee (5 ft)","description":"Finesse, light"},{"n":"Shortbow","a":2,"d":[1,6,"piercing"],"r":"80/320 ft","description":"Ammunition, two-handed"}],"traits":[],"actions":[],"edition":"2024","alignment":"Lawful Evil","languages":"Understands Common plus one other language but can’t speak","vulnerabilities":"bludgeoning","saveTotals":[null,null,null,null,null,null],"skillTotals":{},"traitDetails":[],"featureDetails":[],"attacksAction":1,"source":"SRD 5.2.1"},{"id":"zombie-2024","name":"Zombie (2024)","size":"Medium","type":"Undead","ac":8,"hp":15,"hd":[2,8],"speed":"20 ft","scores":[13,6,16,3,6,5],"pb":2,"cr":"1/4","senses":"Darkvision 60 ft","res":"","imm":"poison","cimm":"exhaustion, poisoned","attacks":[{"n":"Slam","a":1,"d":[1,8,"bludgeoning"],"r":"Melee (5 ft)"}],"traits":["Undead Fortitude"],"actions":[],"edition":"2024","alignment":"Neutral Evil","languages":"Understands Common plus one other language but can’t speak","vulnerabilities":"","saveTotals":[null,null,null,null,0,null],"skillTotals":{},"traitDetails":[{"name":"Undead Fortitude","description":"When damage reduces this Zombie to 0 HP, it makes a CON save (DC 5 + damage taken), except against Radiant damage or a critical hit. Success leaves it at 1 HP."}],"featureDetails":[],"attacksAction":1,"source":"SRD 5.2.1"}]);
if(typeof globalThis!=='undefined')globalThis.CharacterCreatureData=CharacterCreatureData;
if(typeof module!=='undefined'&&module.exports)module.exports=CharacterCreatureData;
