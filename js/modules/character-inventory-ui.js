/* Character-owned starting gear is saved with the private sheet. Campaign stock stays authoritative. */
function inventorySideForGear(g){
 const explicit=g.inventorySide==='left'||g.inventorySide==='right'?g.inventorySide:null;
 if(explicit)return explicit;
 const kind=CharacterEquipment.infer({name:g.name}).kind;
 return g.equipped||g.location==='Worn'||['weapon','armor','shield'].includes(kind)?'left':'right';
}
function ensureInventorySide(g){if(!g.inventorySide)g.inventorySide=inventorySideForGear(g);return g;}
function inventorySideLabel(side){return side==='left'?'Active gear':'Backpack';}

function personalGearEntries(includeInactive=false) {
 const s=sheetSession;if(!s)return [];
 return CharacterMagicItemChoices.project(s.data.personalGear.filter(g=>includeInactive||g.quantity>0&&g.carried).map(g=>({id:g.id,itemId:g.id,characterId:s.characterId,quantity:g.quantity,personal:true,item:{id:g.id,name:g.name,description:g.notes,properties:[{title:'Weight per unit (lb)',text:String(g.weight)}],mechanics:CharacterEquipment.infer({name:g.name})}})),s.data.equipmentState.loadout);
}
function sheetBaseGear(){return [...CharacterAdobeData.gear,...(CharacterAdobeData.baseEquipment||[])].filter(g=>CampaignRules.selectableGear(g)).map(g=>({...g,name:g.unitName||g.name}));}
function renderSheetGearPicker(){
 const host=document.getElementById('sheetGearPicker');if(!host)return;
 const esc=sheetEscape;
 host.innerHTML=`<h4>Add to this character’s inventory</h4><div class="sheet-inventory-add"><div class="sheet-inventory-add-group"><label><span>Specific gear</span><select id="sheetBaseGear">${sheetBaseGear().map(g=>`<option value="${esc(g.id)}">${esc(g.name)} · ${g.edition} · ${esc(g.price)}</option>`).join('')}</select></label><div class="sheet-inventory-add-action"><button type="button" id="sheetAddBaseGear">Add gear to character</button></div></div><div class="sheet-inventory-add-group"><label><span>Equipment pack / background</span><select id="sheetGearPack">${CharacterAdobeData.packs.filter(p=>CampaignRules.selectableGear(p)).map(p=>`<option value="${esc(p.id)}">${esc(p.name)} · ${p.edition}</option>`).join('')}</select></label><div class="sheet-inventory-add-action"><button type="button" id="sheetAddGearPack">Add pack to character</button></div></div><div class="sheet-inventory-add-action sheet-inventory-add-custom"><button type="button" id="sheetAddCustomGear">+ Custom item</button></div></div><details><summary>Preview pack contents</summary><div id="sheetPackContents"></div></details><p class="sheet-help">Add individual gear or a complete pack to this character. Preview a pack before adding it. Adding gear does not spend coins; agree starting equipment with your DM.</p>`;
 const paint=()=>{const p=CharacterAdobeData.packs.find(p=>p.id===host.querySelector('#sheetGearPack').value);document.getElementById('sheetPackContents').innerHTML=`<table class="sheet-gear-table"><thead><tr><th>Item</th><th>Quantity</th><th>lb each</th></tr></thead><tbody>${(p?.items||[]).map(i=>`<tr><td>${esc(i.name)}${i.choice?' · choose / record separately':''}</td><td>${i.quantity}</td><td>${i.weight||'—'}</td></tr>`).join('')}</tbody></table>`;};host.querySelector('#sheetGearPack').onchange=paint;paint();
 host.querySelector('#sheetAddBaseGear').onclick=()=>addSheetGearTemplates([sheetBaseGear().find(g=>g.id===host.querySelector('#sheetBaseGear').value)]);
 host.querySelector('#sheetAddGearPack').onclick=()=>{const p=CharacterAdobeData.packs.find(p=>p.id===host.querySelector('#sheetGearPack').value);if(!p||!CampaignRules.selectableGear(p))return;addSheetGearTemplates(p.items.map(i=>({...i,edition:p.edition,notes:i.choice?'Choose this item with your DM; replace this placeholder.':''})));};
 host.querySelector('#sheetAddCustomGear').onclick=()=>{const ids=addSheetGearTemplates([{name:'New item',quantity:1,weight:0,edition:sheetSession.data.build.edition,notes:''}]);if(ids?.[0])openPersonalGearEditor(ids[0]);};
}
function addSheetGearTemplates(entries){
 if(!sheetSession)return[];entries=entries.filter(g=>g&&CampaignRules.selectableGear(g));readSheetForm();
 if(sheetSession.data.personalGear.length+entries.length>200){sheetStatus('A character can have up to 200 personal gear rows. Remove unused rows first.',true);return[];}
 const ids=[];
 for(const g of entries){const id='personal-'+crypto.randomUUID();ids.push(id);sheetSession.data.personalGear.push({id,name:g.unitName||g.name,quantity:Number(g.quantity)||1,weight:Number(g.weight)||inventoryUnitWeight({name:g.unitName||g.name})||0,location:'Backpack',carried:true,notes:g.notes||'',edition:g.edition||'2014',inventorySide:inventorySideForGear(g)});}
 sheetSession.dirty=true;refreshCharacterSheetInventory();sheetStatus('Added to this character. Save sheet to keep inventory changes.');return ids;
}

function ensurePersonalGearEditor(){
 let dialog=document.getElementById('sheetPersonalGearEditor');if(dialog)return dialog;
 dialog=document.createElement('dialog');dialog.id='sheetPersonalGearEditor';dialog.className='sheet-personal-gear-editor';
 dialog.innerHTML='<div class="sheet-page-manager-head"><div><span class="sheet-eyebrow">PERSONAL INVENTORY</span><h3>Edit item</h3></div><button type="button" data-close-personal-editor aria-label="Close">×</button></div><div class="sheet-personal-gear-editor-body"><div class="sheet-grid two"><label class="sheet-field"><span>Item name</span><input id="personalEditName" maxlength="160"></label><label class="sheet-field"><span>Quantity</span><input id="personalEditQuantity" type="number" min="0" max="9999" step="1"></label><label class="sheet-field"><span>lb each</span><input id="personalEditWeight" type="number" min="0" max="99999" step="0.001"></label><label class="sheet-field"><span>lb total</span><output id="personalEditTotal"></output></label><label class="sheet-field"><span>Location</span><input id="personalEditLocation" maxlength="80"></label><label class="sheet-field sheet-check"><span>Carried</span><input id="personalEditCarried" type="checkbox"></label></div><label class="sheet-field"><span>Description / notes</span><textarea id="personalEditNotes" rows="5" maxlength="500"></textarea></label></div><div class="sheet-page-manager-actions"><button type="button" data-close-personal-editor>Cancel</button><button type="button" id="personalEditSave" class="btn-primary">Save item</button></div>';
 document.getElementById('characterSheetDialog')?.append(dialog);
 dialog.querySelectorAll('[data-close-personal-editor]').forEach(button=>button.onclick=()=>dialog.close());
 dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
 const total=()=>{const q=Number(dialog.querySelector('#personalEditQuantity').value)||0,w=Number(dialog.querySelector('#personalEditWeight').value)||0;dialog.querySelector('#personalEditTotal').textContent=(q*w).toFixed(2)+' lb';};
 dialog.querySelector('#personalEditQuantity').oninput=total;dialog.querySelector('#personalEditWeight').oninput=total;
 dialog.querySelector('#personalEditSave').onclick=savePersonalGearEditor;
 return dialog;
}
function openPersonalGearEditor(id){
 if(!sheetSession)return;readSheetForm();const g=sheetSession.data.personalGear.find(row=>row.id===id);if(!g)return;
 const dialog=ensurePersonalGearEditor();dialog.dataset.gearId=id;
 dialog.querySelector('#personalEditName').value=g.name;dialog.querySelector('#personalEditQuantity').value=g.quantity;dialog.querySelector('#personalEditWeight').value=g.weight;dialog.querySelector('#personalEditLocation').value=g.location;dialog.querySelector('#personalEditCarried').checked=g.carried;dialog.querySelector('#personalEditNotes').value=g.notes||'';
 dialog.querySelector('#personalEditTotal').textContent=(g.quantity*g.weight).toFixed(2)+' lb';dialog.showModal();
}
function returnSheetItemFromCompanion(id){
 const s=sheetSession,E=globalThis.CharacterCompanionEquipment;if(!s||!E)return;const from=E.carrier(s.data,id);if(from<0)return;const index=E.normalize(s.data.adobe.companions[from].equipment).rows.findIndex(row=>row?.id===id),out=E.returnToCharacter(s.data,E.physical(s.data,sheetEquipmentLoot()),from,index,'automatic');s.data.adobe.paperInventory=out.paperInventory;s.data.adobe.companions=out.companions;s.data.adobe.companion=out.companions[0];
}
function savePersonalGearEditor(){
 const dialog=document.getElementById('sheetPersonalGearEditor'),s=sheetSession;if(!dialog||!s)return;
 const g=s.data.personalGear.find(row=>row.id===dialog.dataset.gearId);if(!g)return;
 const name=dialog.querySelector('#personalEditName').value.trim(),quantity=Math.trunc(Number(dialog.querySelector('#personalEditQuantity').value)),weight=Number(dialog.querySelector('#personalEditWeight').value),location=dialog.querySelector('#personalEditLocation').value.trim();
 if(!name){sheetStatus('Item name is required.',true);return;}
 if(!Number.isFinite(quantity)||quantity<0||quantity>9999||!Number.isFinite(weight)||weight<0||weight>99999){sheetStatus('Enter a valid quantity and weight.',true);return;}
 if(!dialog.querySelector('#personalEditCarried').checked)try{returnSheetItemFromCompanion(g.id);}catch(error){sheetStatus(error.message,true);return;}
 g.name=name;g.quantity=quantity;g.weight=weight;g.location=location||'Backpack';g.carried=dialog.querySelector('#personalEditCarried').checked;ensureInventorySide(g);g.notes=dialog.querySelector('#personalEditNotes').value.slice(0,500);
 s.dirty=true;dialog.close();refreshCharacterSheetInventory();sheetStatus('Item updated. Save the character sheet to keep it.');
}
function openInventoryItemInformation(id){
 const entry=sheetEquipmentLoot().find(e=>e.id===id)||personalGearEntries(true).find(e=>e.id===id);if(!entry)return;
 document.getElementById('sheetInventoryItemInformation')?.remove();
 const dialog=document.createElement('dialog');dialog.id='sheetInventoryItemInformation';dialog.className='vault-dialog sheet-item-information';dialog.setAttribute('aria-labelledby','sheetItemInformationTitle');
 const item=entry.item,esc=sheetEscape;
 dialog.innerHTML=`<header><h2 id="sheetItemInformationTitle">${esc(item.name)}</h2><button type="button" data-close-item-info aria-label="Close item information">Close</button></header><div class="sheet-rule-text">${esc(item.description||'No description recorded.')}</div><dl>${(item.properties||[]).map(p=>`<dt>${esc(p.title)}</dt><dd>${esc(p.text)}</dd>`).join('')}</dl>${entry.personal?'<div class="sheet-feature-overview-controls"><button type="button" data-edit-info-item>Edit item</button><button type="button" data-store-info-item>Unequip / return to gear</button><button type="button" data-remove-info-item>Remove item</button></div>':''}`;
 document.getElementById('characterSheetDialog').append(dialog);
 const pinned=CharacterPinnedItems.find(item);if(pinned){const facts=document.createElement('section');facts.className='sheet-rule-summary';const lines=['Reference: '+pinned.source+' · '+pinned.edition];if(pinned.charges)lines.push('Charges: '+pinned.charges+' · Recovery: '+(pinned.recharge||'see item'));if(pinned.reqAttune)lines.push('Requires attunement; review any source-specific eligibility.');if(pinned.attachedSpells?.length)lines.push('Item spells: '+pinned.attachedSpells.map(name=>String(name).split('|')[0]).join(', ')+'. Casting costs and restrictions follow the item; these are not learned spells.');facts.textContent=lines.join(' · ');dialog.append(facts);}
 const attunementRequirement=CharacterMagicItems.attunementRequirement(sheetSession.data,item,CharacterAdobeEngine.level(sheetSession.data,sheetSession.identity.level),sheetEquipmentLoot());if(attunementRequirement){const summary=document.createElement('p');summary.className=attunementRequirement.eligible?'sheet-help':'sheet-build-warning';summary.dataset.itemAttunementRequirement='';if(attunementRequirement.classes)summary.dataset.itemClassRequirement='';summary.textContent=attunementRequirement.message;dialog.append(summary);}
 const instructions=CharacterMagicItems.instructions(item);if(instructions){const summary=document.createElement('p');summary.className='sheet-help';summary.dataset.itemRulesSummary='';summary.textContent=instructions;dialog.querySelector('.sheet-rule-text').after(summary);}
 const requirement=CharacterMagicItems.prerequisite(item);if(requirement){
  const session=sheetSession,section=document.createElement('section'),label=document.createElement('label'),input=document.createElement('input'),note=document.createElement('p'),status=document.createElement('p');section.className='sheet-rule-summary';section.dataset.noContextHelp='';input.type='checkbox';input.dataset.itemRequirement='';input.setAttribute('aria-label',requirement.label);input.checked=CharacterMagicItems.prerequisiteConfirmed(session.data,item);label.append(input,document.createTextNode(' '+requirement.label));note.className='sheet-help';note.textContent=requirement.note;status.setAttribute('role','status');section.append(label,note,status);dialog.append(section);
  input.onchange=()=>{if(!characterHPCurrent(session)||!dialog.isConnected||!dialog.open)return;try{readSheetForm();const owned=sheetEquipmentLoot(),current=owned.find(row=>row.id===id);if(!current||CharacterMagicItems.prerequisite(current.item)?.key!==requirement.key)throw Error('This item changed or is no longer carried. Reopen its information.');CharacterMagicItems.setPrerequisite(session.data,owned,id,input.checked);session.dirty=true;refreshCharacterSheetInventory();status.textContent='Item requirement updated. Save sheet to keep it.';}catch(error){input.checked=CharacterMagicItems.prerequisiteConfirmed(session.data,item);status.textContent=error.message;}};
 }
 const orbit=CharacterMagicItems.orbitControl(item);if(orbit){
  const session=sheetSession,section=document.createElement('section'),label=document.createElement('label'),input=document.createElement('input'),note=document.createElement('p'),status=document.createElement('p');section.className='sheet-rule-summary';section.dataset.noContextHelp='';input.type='checkbox';input.dataset.itemOrbit='';input.setAttribute('aria-label',orbit.label);input.checked=session.data.equipmentState?.loadout?.some(row=>row.id===id&&row.equipped)===true;label.append(input,document.createTextNode(' '+orbit.label));note.className='sheet-help';note.textContent='Attune first, then record the stone’s actual orbit here. Clear after stowing. This shares the Equipped setting; starting and stopping still follow the item’s action rules at the table.';status.setAttribute('role','status');section.append(label,note,status);dialog.append(section);
  input.onchange=()=>{if(!characterHPCurrent(session)||!dialog.isConnected||!dialog.open)return;if(session.saving){input.checked=session.data.equipmentState?.loadout?.some(row=>row.id===id&&row.equipped)===true;status.textContent='Wait for the sheet to finish saving before changing its orbit.';return;}try{readSheetForm();CharacterMagicItems.setOrbiting(session.data,sheetEquipmentLoot(),id,input.checked,{expectedKey:orbit.key,level:session.identity.level});session.dirty=true;refreshCharacterSheetInventory();status.textContent='Stone orbit recorded. Save sheet to keep it.';}catch(error){input.checked=session.data.equipmentState?.loadout?.some(row=>row.id===id&&row.equipped)===true;status.textContent=error.message;}};
 }
 if(globalThis.AiLookup?.button){const session=sheetSession,b=AiLookup.button(AiLookup.reference('item',pinned?{...item,name:pinned.name,source:pinned.source,edition:pinned.edition}:item,session.data.build.edition),{owner:session,isCurrent:()=>characterHPCurrent(session)&&dialog.isConnected&&dialog.open});b.dataset.itemInformationLookup='';dialog.append(b);}
 const location=CharacterItemContainersUI.summary(id);if(location)dialog.append(location);
 const placement=document.createElement('button');placement.type='button';placement.textContent='Change container / view contents';placement.dataset.itemContainer='';placement.disabled=!location;if(!location)placement.title='Carry this item before assigning a container.';placement.onclick=()=>{dialog.close();CharacterItemContainersUI.open(id);};dialog.append(placement);
 dialog.querySelector('[data-close-item-info]').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>dialog.remove());
 dialog.querySelector('[data-edit-info-item]')?.addEventListener('click',()=>{
  dialog.close();openPersonalGearEditor(id);
 });
 dialog.querySelector('[data-store-info-item]')?.addEventListener('click',()=>{
  readSheetForm();const g=sheetSession.data.personalGear.find(g=>g.id===id);if(!g)return;
  try{returnSheetItemFromCompanion(id);}catch(error){sheetStatus(error.message,true);return;}
  g.inventorySide='right';g.location='Backpack';
  const choice=sheetSession.data.equipmentState.loadout.find(c=>c.id===id);if(choice)choice.equipped=false;
  sheetSession.dirty=true;dialog.close();refreshCharacterSheetInventory();
  sheetStatus('Item returned to the gear list. Use Change container to assign a container. Save sheet to keep it.');
 });
 dialog.querySelector('[data-remove-info-item]')?.addEventListener('click',()=>{
  readSheetForm();sheetSession.data.personalGear=sheetSession.data.personalGear.filter(g=>g.id!==id);
  sheetSession.data.equipmentState.loadout=sheetSession.data.equipmentState.loadout.filter(c=>c.id!==id);
  sheetSession.dirty=true;dialog.close();refreshCharacterSheetInventory();
  sheetStatus('Item removed. Save sheet to keep changes.');
 });
 // Weapon overrides remain available without adding fields to every inventory row.
 const controls=equipmentControls(entry);
 controls.querySelectorAll('[data-gear=equipped],[data-gear=attuned]').forEach(input=>input.closest('label').remove());
 if(controls.querySelector('select'))dialog.append(controls);
 dialog.showModal();
}
function activeGearMarkup(entry){
 const esc=sheetEscape,item=entry.item,choice=sheetSession.data.equipmentState.loadout.find(v=>v.id===entry.id)||{},description=String(item.description||'').replace(/\s+/g,' ').trim(),attune=CharacterMagicItems.requiresAttunement(item);
 return `<article class="sheet-active-gear-row" data-active-gear="${esc(entry.id)}"><div><strong>${esc(item.name)}${entry.quantity>1?' × '+entry.quantity:''}</strong><p>${esc(description.slice(0,160))}${description.length>160?'…':''}</p>${globalThis.CharacterCompanionEquipment?.carrierName(sheetSession.data,entry.id)?'<small>Carried by '+esc(CharacterCompanionEquipment.carrierName(sheetSession.data,entry.id))+'</small>':''}</div><div class="sheet-active-gear-actions"><button type="button" data-active-equip="${esc(entry.id)}" aria-pressed="${!!choice.equipped}" ${entry.personal&&!choice.equipped&&!sheetSession.data.personalGear.some(g=>g.id===entry.id&&g.carried&&g.quantity>0)?'disabled title="Edit this item to carry it first"':''}>${choice.equipped?'Take off':'Wear'}</button>${attune?`<button type="button" data-active-attune="${esc(entry.id)}" aria-pressed="${!!choice.attuned}">${choice.attuned?'Unattune':'Attune'}</button>`:''}<button type="button" class="sheet-info-button" data-item-information="${esc(entry.id)}" aria-label="Information about ${esc(item.name)}">i</button></div></article>`;
}
function renderCharacterInventory(){
 const host=document.getElementById('sheetInventory'),s=sheetSession;if(!host||!s)return;
 host.className='sheet-inventory-ledger';
 const coinLabels=['cp','sp','ep','gp','pp'].map(k=>document.querySelector(`[name="coins.${k}"]`)?.closest('label')).filter(Boolean);
 coinLabels.forEach(el=>el.remove());
 const esc=sheetEscape,own=s.data.personalGear.map(ensureInventorySide);
 const row=g=>`<tr data-personal-row="${esc(g.id)}"><td class="sheet-inventory-item"><textarea data-personal="name" aria-label="Item name" maxlength="160" rows="1">${esc(g.name)}</textarea><textarea data-personal="notes" class="sheet-inventory-description" aria-label="Notes for ${esc(g.name)}" placeholder="Description / notes…" maxlength="500" rows="1">${esc(g.notes||'')}</textarea>${globalThis.CharacterCompanionEquipment?.carrierName(s.data,g.id)?'<small>Carried by '+esc(CharacterCompanionEquipment.carrierName(s.data,g.id))+'</small>':''}</td><td class="sheet-inventory-quantity"><input data-personal="quantity" aria-label="Quantity of ${esc(g.name)}" type="number" min="0" max="9999" step="1" value="${g.quantity}"></td><td class="sheet-inventory-weight"><input data-personal="weight" aria-label="Weight each in pounds for ${esc(g.name)}" type="number" min="0" max="99999" step="0.001" value="${g.weight}"><small title="Total weight">${(g.quantity*g.weight).toFixed(2)} total</small></td><td class="sheet-inventory-row-actions"><div class="sheet-inventory-actions"><button type="button" data-move-inventory="${esc(g.id)}" aria-label="Move ${esc(g.name)} to ${inventorySideForGear(g)==='left'?'Backpack':'Active gear'}" title="Move to ${inventorySideForGear(g)==='left'?'Backpack':'Active gear'}">${inventorySideForGear(g)==='left'?'→':'←'}</button><button type="button" data-edit-personal="${esc(g.id)}" aria-label="Edit ${esc(g.name)}" title="Edit item, location and carried status">✎</button><button type="button" data-remove-personal="${esc(g.id)}" aria-label="Remove ${esc(g.name)}" title="Remove item">×</button></div></td></tr>`;
 const left=own.filter(g=>inventorySideForGear(g)==='left'),active=sheetEquipmentLoot().filter(e=>!e.personal).concat(personalGearEntries(true).filter(e=>left.some(g=>g.id===e.id))),right=own.filter(g=>inventorySideForGear(g)==='right');
 host.innerHTML=`<div class="sheet-inventory-main"><div class="sheet-inventory-columns"><section class="sheet-inventory-column sheet-inventory-active"><h4>Active gear <small>Owned items · wear and attune here</small></h4><div class="sheet-active-gear-list">${active.map(activeGearMarkup).join('')||'<p class="sheet-empty">No active gear yet</p>'}</div></section><section class="sheet-inventory-column sheet-inventory-backpack"><h4>Backpack <small>Stored gear & supplies</small></h4><div class="sheet-inventory-scroll"><table class="sheet-inventory-table"><thead><tr><th>Item / description</th><th>#</th><th>lb each</th><th scope="col">Actions</th></tr></thead><tbody>${right.map(row).join('')||'<tr><td colspan="4" class="sheet-empty">No backpack items yet</td></tr>'}</tbody></table></div></section></div></div><aside class="sheet-inventory-sidebar"><h4>Treasure</h4><div id="sheetInventoryCoins"></div><h4>Weight carried</h4><div id="sheetInventoryTotals"></div><h4>Attuned magical items</h4><div id="sheetInventoryAttuned"></div></aside>`;
 // Move existing coin inputs rather than duplicate them; they remain normal sheet fields.
 coinLabels.forEach(el=>host.querySelector('#sheetInventoryCoins').appendChild(el));
 host.querySelectorAll('[data-personal]').forEach(input=>input.onchange=()=>{
  if(input.checkValidity&&!input.checkValidity()){sheetStatus('Enter a valid non-negative quantity or weight.',true);return;}
  readSheetForm();const g=s.data.personalGear.find(g=>g.id===input.closest('[data-personal-row]').dataset.personalRow);if(!g)return;
  const key=input.dataset.personal;g[key]=input.type==='checkbox'?input.checked:input.type==='number'?Number(input.value):input.value;
  if(key==='quantity')g.quantity=Math.max(0,Math.min(9999,Math.trunc(g.quantity)));
  if(key==='weight')g.weight=Math.max(0,Math.min(99999,g.weight));
  s.dirty=true;refreshCharacterSheetInventory();sheetStatus('Unsaved inventory changes');
 });
 host.querySelectorAll('[data-move-inventory]').forEach(b=>b.onclick=()=>{readSheetForm();const g=s.data.personalGear.find(g=>g.id===b.dataset.moveInventory);if(!g)return;g.inventorySide=inventorySideForGear(g)==='left'?'right':'left';g.location=g.inventorySide==='left'?'Worn':'Backpack';s.dirty=true;refreshCharacterSheetInventory();sheetStatus(`${g.name} moved to ${inventorySideLabel(g.inventorySide)}. Save sheet to keep the change.`);});
 host.querySelectorAll('[data-edit-personal]').forEach(b=>b.onclick=()=>openPersonalGearEditor(b.dataset.editPersonal));
 host.querySelectorAll('[data-remove-personal]').forEach(b=>b.onclick=()=>{readSheetForm();s.data.personalGear=s.data.personalGear.filter(g=>g.id!==b.dataset.removePersonal);s.data.equipmentState.loadout=s.data.equipmentState.loadout.filter(g=>g.id!==b.dataset.removePersonal);s.dirty=true;refreshCharacterSheetInventory();sheetStatus('Item removed. Save sheet to keep changes.');});
 host.querySelectorAll('[data-item-information]').forEach(b=>b.onclick=()=>openInventoryItemInformation(b.dataset.itemInformation));
 host.querySelectorAll('[data-active-equip]').forEach(b=>b.onclick=()=>{const c=s.data.equipmentState.loadout.find(v=>v.id===b.dataset.activeEquip);setSheetEquipmentChoice(b.dataset.activeEquip,'equipped',!c?.equipped);});
 host.querySelectorAll('[data-active-attune]').forEach(b=>b.onclick=()=>{const c=s.data.equipmentState.loadout.find(v=>v.id===b.dataset.activeAttune);setSheetEquipmentChoice(b.dataset.activeAttune,'attuned',!c?.attuned);});
 observePendingImages(host);
}
const characterInventoryWeightReferences=new WeakMap();
function characterInventoryWeightReference(){if(!characterInventoryWeightReferences.has(CharacterAdobeData))characterInventoryWeightReferences.set(CharacterAdobeData,[...CharacterAdobeData.gear,...(CharacterAdobeData.baseEquipment||[])]);return characterInventoryWeightReferences.get(CharacterAdobeData);}
function inventoryUnitWeight(item){return CharacterCarrying.unitWeight(item,characterInventoryWeightReference());}
// One pure carried-weight projection for the model, Inventory and Adobe paper.
function characterInventoryRowsWeight(entries,unitWeight=entry=>entry.weight){return CharacterCarrying.rowsWeight(entries,unitWeight);}
function characterInventoryWeight(data,entries,derived){if(typeof CharacterPaperWeight!=='undefined'&&CharacterPaperWeight.normalize(data.adobe?.paperWeight).mode==='adobe')return derived?.weight||CharacterSheetModel.derive(data,sheetSession?.identity.level||1,entries).weight;return CharacterCarrying.weight(data,entries,characterInventoryWeightReference());}
function updateInventoryTotals(stats){
 const host=document.getElementById('sheetInventoryTotals');if(!host||!sheetSession)return;
 const s=sheetSession,{gear:weight,coins,unknown}=characterInventoryWeight(s.data,sheetEquipmentLoot(),stats);
 host.innerHTML=`<strong>${(weight+coins).toFixed(2)} lb</strong><small>${stats.weight?.source==='adobe'?'Selected sheet sections':'Gear'} ${weight.toFixed(2)} lb · coins ${coins.toFixed(2)} lb</small>${unknown?`<p>${unknown} campaign item(s) have unknown weight; total is incomplete.</p>`:''}<small>Uncarried personal gear is excluded. Bags do not automatically reduce their contents’ weight.</small>`;
 if(typeof CharacterPaperWeightUI!=='undefined'){const button=document.createElement('button');button.type='button';button.textContent='Weight settings';button.onclick=()=>CharacterPaperWeightUI.open();host.append(button);}
 const owned=sheetEquipmentLoot(),attunement=CharacterEquipment.attunementState(s.data,owned,CharacterAdobeEngine.level(s.data,s.identity.level)),attuned=s.data.equipmentState.loadout.filter(g=>g.attuned).map(g=>owned.find(e=>e.id===g.id)).filter(e=>e&&(((typeof CharacterMagicItems!=='undefined'&&CharacterMagicItems.requiresAttunement(e.item))||!!e.item.attunement)));
 document.getElementById('sheetInventoryAttuned').innerHTML='<p id="sheetAttunementSummary" class="sheet-help">Attunement: '+attunement.count+' / '+stats.gear.attunementLimit+' slots. '+(stats.gear.attunementLimit>3?'Artificer class levels increase your limit. ':'')+'Attuned backpack items still use slots.</p>'+Array.from({length:Math.max(stats.gear.attunementLimit,attuned.length)},(_,i)=>`<div class="sheet-attunement-line">${i+1}. ${sheetEscape(attuned[i]?.item.name||'—')}${attunement.ineligible.has(attuned[i]?.id)?' · inactive: prerequisite':''}</div>`).join('');
}

function renderInventoryDefense(stats) {
 const s=sheetSession;let host=document.getElementById('sheetInventoryDefense');if(!s)return;
 if(!host){host=document.createElement('section');host.id='sheetInventoryDefense';host.className='sheet-summary-box sheet-defense-panel';document.querySelector('#sheet-inventory h3')?.after(host);}
 const esc=sheetEscape,owned=sheetEquipmentLoot(),state=s.data.equipmentState;
 const entries=kind=>owned.filter(e=>CharacterEquipment.infer(e.item).kind===kind);
 const selected=kind=>entries(kind).find(e=>state.loadout.some(c=>c.id===e.id&&c.equipped));
 const armor=selected('armor'),shield=selected('shield'),m=armor&&CharacterEquipment.infer(armor.item),p=m&&CharacterEquipment.profile(m,s.data.build.edition);
 const options=(kind,current)=>`<option value="">${kind==='armor'?'Unarmored · 10 + DEX':'No shield'}</option>${kind==='armor'?`<option value="__mage-armor" ${stats.gear.mageArmorActive?'selected':''}>Mage Armor · 13 + DEX (8 hours)</option>`:''}<optgroup label="Your inventory">${entries(kind).map(e=>`<option value="${esc(e.id)}" ${e.id===current?.id?'selected':''}>${esc(e.item.name)}</option>`).join('')}</optgroup><optgroup label="Add & equip standard gear">${sheetBaseGear().filter(g=>CharacterEquipment.infer(g).kind===kind&&!entries(kind).some(e=>e.item.name.toLowerCase()===g.name.toLowerCase())).map(g=>`<option value="base:${esc(g.id)}">${esc(g.name)}${kind==='armor'? ' · '+CharacterEquipment.profile(CharacterEquipment.infer(g),s.data.build.edition).group:''}</option>`).join('')}</optgroup>`;
 const dex=p?.group==='heavy'?0:p?.group==='medium'?Math.min(2,stats.mods.dex):stats.mods.dex;
 const parts=p?[p.name+' '+p.baseAC,`DEX ${CharacterSheetModel.signed(dex)}${p.group==='heavy'?' (not applied)':p.group==='medium'?' (maximum +2)':''}`]:[stats.gear.baseLabel+' '+stats.gear.base];
 for(const [name,value] of [['shield',stats.gear.shield],['magic / racial bonuses',stats.gear.bonus],['Defense',stats.gear.defense]])if(value)parts.push(`${name} ${CharacterSheetModel.signed(value)}`);
 host.innerHTML=`<div class="sheet-defense-emblem"><svg viewBox="0 0 100 116" aria-hidden="true"><path d="M8 8 L50 2 L92 8 V53 Q92 87 50 112 Q8 87 8 53Z"/><path class="sheet-defense-inset" d="M15 14 L50 9 L85 14 V53 Q85 81 50 103 Q15 81 15 53Z"/></svg><div><small>ARMOR CLASS</small><strong>${stats.ac}</strong><span>${state.acMode==='equipment'?'AUTOMATIC':'MANUAL BASE'}</span></div></div><div class="sheet-defense-content"><h4>Armor & defenses</h4><div class="sheet-defense-selectors"><label>Armor<select id="sheetArmorSelect">${options('armor',armor)}</select></label><label>Shield<select id="sheetShieldSelect">${options('shield',shield)}</select></label></div><p class="sheet-defense-formula">${parts.map(x=>`<span>${esc(x)}</span>`).join('<b> + </b>')} <b>= ${stats.ac} AC</b></p><p class="sheet-help">Choose from your inventory, or add and equip standard gear. The engine automatically compares legal armor, natural armor, Barbarian/Monk defenses, Draconic Resilience and active Mage Armor, then adds shield and eligible magical bonuses.</p>${stats.gear.mageArmorActive?'<p class="sheet-help">Mage Armor is active: select Unarmored when the 8-hour spell ends. Equipping armor ends the effect.</p>':''}${stats.gear.unarmoredDefenseNote?'<p class="sheet-help" data-unarmored-defense-note>'+esc(stats.gear.unarmoredDefenseNote)+'</p>':''}${stats.gear.warnings.map(w=>`<p class="sheet-build-warning">${esc(w)}</p>`).join('')}${[armor,shield].some(e=>e&&(((typeof CharacterMagicItems!=='undefined'&&CharacterMagicItems.requiresAttunement(e.item))||!!e.item.attunement)))?'<p class="sheet-help">Magical benefits that require attunement use the item’s Attune button in Active gear.</p>':''}</div>`;
 for(const [id,kind] of [['sheetArmorSelect','armor'],['sheetShieldSelect','shield']])host.querySelector('#'+id).onchange=event=>selectInventoryDefense(kind,event.target.value);
}
function selectInventoryDefense(kind,id){
 if(!sheetSession)return;readSheetForm();const s=sheetSession,state=s.data.equipmentState;
 const mageArmor=kind==='armor'&&id==='__mage-armor';
 let chosen=id&&!mageArmor?sheetEquipmentLoot().find(e=>e.id===id):null;
 const template=id.startsWith('base:')?sheetBaseGear().find(g=>g.id===id.slice(5)&&CharacterEquipment.infer(g).kind===kind):null;
 if(id&&!chosen&&!template&&!mageArmor)return;
 if((chosen&&!state.loadout.some(c=>c.id===chosen.id)||template)&&state.loadout.length>=200){sheetStatus('Equipment selection limit reached.',true);renderInventoryDefense(CharacterSheetModel.derive(s.data,s.identity.level,sheetEquipmentLoot()));return;}
 if(template){
  if(s.data.personalGear.length>=200){sheetStatus('Personal inventory is full. Remove an unused row first.',true);return;}
  const g={id:'personal-'+crypto.randomUUID(),name:template.name,quantity:1,weight:Number(template.weight)||0,location:'Worn',carried:true,notes:'',edition:template.edition,inventorySide:'left'};s.data.personalGear.push(g);chosen=personalGearEntries().find(e=>e.id===g.id);
 }
 for(const c of state.loadout){const e=sheetEquipmentLoot().find(e=>e.id===c.id),personal=s.data.personalGear.find(g=>g.id===c.id);if(CharacterEquipment.infer(e?.item||{name:personal?.name||''}).kind===kind)c.equipped=false;}
 if(chosen){let c=state.loadout.find(c=>c.id===chosen.id);if(!c){c=CharacterEquipment.choices({loadout:[{id:chosen.id}]}).loadout[0];state.loadout.push(c);}c.equipped=true;}
 if(kind==='armor'){if(mageArmor)state.mageArmorActive=true;else delete state.mageArmorActive;}
 state.acMode='equipment';state.acAdjustment=0;s.dirty=true;refreshCharacterSheetInventory();sheetStatus(mageArmor?'Mage Armor active (13 + DEX, 8 hours). Save sheet to keep changes.':'Armor updated. Save sheet to keep changes.');document.getElementById(kind==='armor'?'sheetArmorSelect':'sheetShieldSelect')?.focus();
}
