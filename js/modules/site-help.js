'use strict';
var SiteHelp=(()=>{
 // Weakly held badges survive dynamic form refreshes without duplicating controls.
 const D=SiteHelpData,decorated=new WeakMap(),inlineDecorated=new WeakSet();
 let tip=null,active=null,pinned=false,hideTimer=null,refreshTimer=null,observer=null,returnFocus=null;
 const norm=v=>String(v||'').replace(/\s+/g,' ').trim().toLowerCase();
 function titleOf(node){const copy=node.cloneNode(true);copy.querySelectorAll('input,select,textarea,button,small,.sheet-help,.vault-help-badge,.sheet-required-marker').forEach(e=>e.remove());return copy.textContent.replace(/\s+/g,' ').trim();}
 function context(node){return node.closest('[data-sheet-section]')?.dataset.sheetSection|| (node.closest('#dmToolsPanel,#tab-dm')?'campaign':node.closest('#itemModal')?'item':node.closest('#userModal')?'account':node.closest('#campaignModal')?'campaign':'entry');}
 /** Prefer exact field metadata before contextual fallbacks for dynamic editors. */
 function explain(control,label=''){
  const key=control.name||'',id=control.id||'',ctx=context(control),name=norm(label||control.getAttribute('aria-label')||control.placeholder||key||id);
  if(control.hasAttribute('data-carry'))return 'Choose standard capacity or the optional 2014 variant. Coins can be included or excluded; supported size/build traits are automatic. The additional multiplier applies only an extra agreed modifier. Incomplete item weights cannot confirm a safe load. The selected variant adjusts Speed automatically; missing weights keep the calculation incomplete.';
  if(key==='conditions')return 'Enter active condition names separated by commas or new lines, such as Grappled or Exhaustion 2. Recognized movement effects update Speed using this character’s 2014/2024 edition. Other effects, such as HP changes or d20 modifiers, appear as reminders in Movement & carrying. Update this field when an effect ends.';
  if(id==='sheetBackgroundDetail')return 'Optional detail for the selected background, such as a temple, specialty or former role. Kept when switching backgrounds, saved privately and included in print. It does not change your background or grant training.';
  if(control.hasAttribute('data-custom-tool'))return control.dataset.customTool==='bonus'?'An agreed adjustment for this one check, from -30 to 30. Ability and proficiency are already included.':control.dataset.customTool==='ability'?'Choose the ability your DM calls for. The paper name records it as (Str), (Dex), (Con), (Int), (Wis) or (Cha). No ability means no calculated total.':control.dataset.customTool==='name'?'Enter a tool or custom check. Recognized tool names inherit existing training. On paper include its ability, for example Thieves’ Tools (Dex).':'Manual proficiency or expertise applies to this one check. Existing tool training remains automatic and cannot be unchecked here; expertise contributes proficiency twice in total.';
  if(control.closest('#sheetAdventureLog')&&['start','gain'].includes(control.dataset.logPart))return 'Enter a signed amount or arithmetic with +, −, ×, ÷ and parentheses. Gold results allow two decimal places; other balances require whole numbers. The calculation is saved beside its numeric result. This private log is separate from character XP, coins, inventory and campaign recaps.';
  if(control.closest('#sheetItemResources,#sheetItemResourceRecovery')){
   if(control.hasAttribute('data-item-used'))return 'Expenditure already recorded for this inventory row. Integer charges/uses, or minutes in 0.1-minute rounds. Editing this never changes inventory, HP or spell slots. Save sheet to retain it.';
   if(control.hasAttribute('data-item-initial'))return 'Enter the amount this copy currently has remaining. Existing inventory is never assumed fully charged. Multiple copies need separate inventory rows for independent counters.';
   if(control.hasAttribute('data-item-amount'))return 'Enter how much to record with Use or reverse with Undo. Undo can only reverse expenditure already recorded. Duration counters use minutes; one six-second round is 0.1 minute.';
   if(control.hasAttribute('data-item-regained'))return 'Enter the actual rolled total or confirmed amount regained after this recovery event. A partial recharge restores only that amount, up to the listed maximum.';
   return 'Select this initialized item to include it in the stated recovery event. Unselected items retain their current expenditure.';
  }
  if(control.closest('#sheetLearnedLanguages'))return 'Choose a learned language such as Abyssal, Celestial, Infernal, Sylvan or Undercommon after a feature, training or DM permission grants it. Add language records it; Remove removes only a learned entry. Custom language text is preserved. The separate 2024 Rogue field is the one additional language from Thieves’ Cant; it accepts the Standard and Rare tables. Starting language fields keep their original rules. Save to retain changes.';
  if(control.closest('#sheetCharacterLanguageChoices'))return control.name?.startsWith('build.standardLanguages.')?'2024 characters know Common and two different additional Standard languages. Rare languages such as Abyssal belong to an eligible feature or Additional learned languages with DM permission.':'Choose the language granted by this race or background. Additional learned languages records later training or another feature. Fixed class languages appear automatically.';
  if(control.closest('[data-cleric-vitality]')){if(control.hasAttribute('data-vitality-spell'))return 'Choose a known damaging Cleric cantrip. Other classes’ copies do not qualify. Resolve its damage before granting this benefit.';if(control.hasAttribute('data-vitality-target'))return 'Choose yourself or another creature within 60 ft. For another creature, show instructions and let that recipient record their temporary HP.';if(control.hasAttribute('data-vitality-mode'))return 'Temporary HP never stacks. Keep the higher amount, keep your existing amount, or replace it with twice your current Wisdom modifier.';if(control.hasAttribute('data-vitality-confirmed'))return 'Confirm that this specific Cleric cantrip dealt damage to a creature. Rendering the sheet or casting a non-damaging spell does not grant temporary HP.';}
  if(control.hasAttribute('data-nature-uses'))return 'At actual 2024 Druid level 20, choose 1–4 unspent Wild Shape uses. Each contributes two levels to one created spell slot. Nature Magician has its own once-per-Long-Rest limit; the extra slot expires at Long Rest under the agreed table rule.';
  if(control.closest('[data-cleric-intervention]'))return 'Divine Intervention follows your actual Cleric level and edition. Revised Clerics select an eligible spell without a slot or Material components; Wish at Cleric 20 requires a recorded 2d4 Long Rest wait. Legacy Clerics record a percentile request: failure recharges on Long Rest, success after 7 campaign days. Record campaign days only when they pass at the table. Save to keep the result. Spell effects and Wish stress are resolved at the table.';
  if(control.closest('[data-druid-resurgence]')){if(control.hasAttribute('data-resurgence-slot'))return 'Spend exactly one available ordinary, Pact Magic or created spell slot to regain one Wild Shape use. The pool must be empty. Higher-level slots still restore one use; other pools are unchanged.';if(control.hasAttribute('data-resurgence-own-turn'))return 'Wild Resurgence is available once on each of your own turns. Confirm this is your turn. After use, record Start my next turn only when your next turn actually begins.';}
  if(control.closest('#sheetDruidWildCompanion')){const help={'data-wc-form':'Choose a 2024 CR 0 Beast. Flying and swimming forms are allowed here even before Wild Shape permits them. Wild Companion makes the spirit Fey.','data-wc-payment':'Choose exactly one payment: a Wild Shape use, an ordinary spell slot, an available Pact Magic slot or a created slot. Casting here does not use coins or add a prepared spell.','data-wc-confirm':'You can have only one familiar. Confirm a new casting changes your active familiar; existing manual cards stay as reference records.','data-wc-hp':'Current HP belongs only to this familiar. At zero it disappears and needs another paid casting to return.','data-wc-temp':'The familiar’s temporary HP. Damage uses these before its current HP. They do not affect your character’s temporary HP.','data-wc-max':'Adjust maximum familiar HP for an effect resolved at the table. Raising the maximum does not heal; record any healing separately. Zero ends the familiar. A new summoning resets its base statistics.','data-wc-amount':'Enter damage or healing for this familiar, then choose the matching action. Overflow damage never passes to your character.'};for(const [attr,text]of Object.entries(help))if(control.hasAttribute(attr))return text;}
  if(control.closest('#sheetDruidWildShape')){const texts={'data-wild-search':'Searches only forms eligible for your actual Druid level and rules edition.','data-wild-form':'Choose your own form. Legacy forms require having seen the animal; revised forms must be among your known forms.','data-wild-seen':'Confirm that your character has seen this animal. The app remembers recently used seen forms; your DM decides what your character has seen.','data-wild-gear':'Merged or dropped equipment grants no worn item effects here. Wear current loadout applies its supported effects; ask your DM whether this form can wear it.','data-wild-temp-choice':'Temporary HP never adds together. Choose the new grant, your existing temporary HP or whichever is higher.','data-wild-known-slot':'Select a revised Druid known form. Choices follow your Druid level. After a Long Rest you may replace one; changing this field does not spend a use.','data-wild-hp':'Legacy: changes only the form’s HP; zero reverts without altering normal HP. Revised: changes your character’s current HP.','data-wild-temp':'Shared temporary HP, consumed before form or character HP. These do not stack.','data-wild-amount':'Enter damage or healing, then use the matching button. Legacy excess damage passes to normal HP when the form reaches zero.'};for(const [attr,text]of Object.entries(texts))if(control.hasAttribute(attr))return text;}
  if(control.matches('[data-workspace-catalog],[data-creature-catalog]'))return 'Opens the SRD creature catalogue. Open as draft replaces the current creature draft after any unsaved-changes warning; Import selected saves private campaign copies and keeps your draft. Neither action publishes to players.';
  if(control.hasAttribute('data-journal-audience'))return 'Only me saves a private recap draft. Everyone in this campaign shares the saved copy with campaign members. Campaign DMs may edit or remove that shared copy; your private original stays unchanged.';
  if(control.dataset.journalField){const texts={title:'Names this recap in the campaign Journal. A copied character note keeps its own title independently.',body:'The text of this recap copy, up to 12,000 characters. Editing it does not alter your character note. A DM edit updates only the shared version after Save shared changes.',authorName:'The recap author’s displayed name. Campaign DM moderation preserves the original attribution.',characterName:'Optional character perspective, shown beside the author. Campaign DM moderation preserves it.',sessionNumber:'Groups this recap with a session number, from 1 to 9999. It does not change character levels or campaign progress.',sessionDate:'The date of the session described by this recap.',remember:'Optional details to remember, up to 2,000 characters. These are included when the recap is shared.',nextTime:'Optional hooks for the next session, up to 2,000 characters. These are included when shared and can appear beside the Journal feed.'};if(texts[control.dataset.journalField])return texts[control.dataset.journalField];}
  if(control.closest('.campaign-workspace')){
   const field=control.dataset.recordField||key;
   const texts={postLayout:D.boxes['post layout'],duration:'Intended session length in minutes, from 1 to 1440. This is planning information, not a scheduled date or timer.',players:'Intended party size, from 1 to 20. Invitations and character sheets are managed separately below; changing this number does not add or remove participants.',title:'Names this campaign entry in search results and shared references. Renaming it retains its ID and all connections.',summary:'A short overview shown in the entry list. Keep hidden revelations in private notes.',content:'Text you can read aloud or print for players. Player preview and ordinary print include this description and omit private preparation.',privateNotes:'Hidden preparation for campaign DMs, or the approved host of this one-shot. It is stored separately from participant-readable adventure information.',targetLevel:'For a chapter, the intended milestone level; approval records it without leveling characters. For a one-shot, the server-enforced maximum character level.',rosterMode:'Choose DM pre-generated sheets, player-created sheets, or both. Only accepted participants can create their own sheets when the mode allows it.',status:'Tracks planning and progress. Completing an entry does not automatically level characters or transfer rewards.',order:'Orders chapters in the campaign story. Changing order retains their IDs and references.',combatEnabled:'Adds combat statistics to this shared creature card. Encounter instances have their own HP and conditions.',ac:'The creature template’s Armor Class, used when creating new encounter instances.',hp:'The creature template’s maximum HP. Editing the template does not heal or damage existing encounter instances.',connections:'Extra place and relationship notes. Use Connected campaign entries to create reusable references by ID.'};
   if(texts[field])return texts[field];
   if(control.hasAttribute('data-map-upload'))return 'Uploads a private PNG, JPEG or WebP image up to 5 MB. Save the entry after upload to keep the image reference. Click a map to add named location markers.';
   if(control.hasAttribute('data-print-private'))return 'Include preparation notes, configured fields and combat statistics in a DM run sheet. Leave this off for a player-facing description.';
   if(control.hasAttribute('data-shot-host'))return 'The campaign DM approves this member to prepare and run only this one-shot. It does not grant campaign-wide DM access.';
   if(control.hasAttribute('data-shot-invite'))return 'Invite an existing campaign member. They must accept before receiving assigned sheets or creating their own.';
   if(control.hasAttribute('data-shot-assignee'))return 'Assigns this adventure sheet to an invited participant. Save assignment applies ownership; the campaign character and its equipment remain unchanged.';
   if(control.dataset.combatField)return 'Updates '+control.dataset.combatField+' for this encounter instance only. Save the encounter to retain it; the shared creature template stays unchanged.';
   return 'Records '+(label||field||'this choice')+' for this campaign entry. Use its Save button to retain changes. Shared references and encounter instances keep their own identities.';
  }
  if(control.closest('.campaign-map')){const mapHelp={'data-pin-type':'Choose Location / city for a marker, Region for a shaded area, Road for an existing road/trail, or Party route for where the group has travelled.','data-pin-markerStyle':D.boxes['marker style'],'data-pin-revealed':'Includes this place in the next published map. Keep place in draft and Publish changes to release it; saving a draft alone stays private.','data-pin-worldEntryId':'Links to an already published World article. Publishing the map does not reveal a private World post.','data-pin-picture':'Adds an optional place illustration. Players can see it only when this place is revealed in the published map.','data-map-file':'Uploads the selected campaign map. Save draft keeps the map private; Publish changes releases it with revealed places.'};for(const [attr,text]of Object.entries(mapHelp))if(control.hasAttribute(attr))return text;}
  if(D.fields[key])return D.fields[key];if(D.ids[id])return D.ids[id];
  if(/^abilities\./.test(key))return 'Your base '+CharacterSheetModel.abilities[key.split('.')[1]]+' score before origin and feat bonuses. It determines the ability modifier used by related rolls. Point buy uses scores from 8 to 15.';
  if(/^skills\./.test(key))return key.endsWith('.bonus')?'Adds a manual bonus to this skill, on top of ability and supported training. Use it only for effects not already calculated.':'Selects manual training for this skill. Supported automatic proficiency or expertise is retained even when your manual choice is lower.';
  if(/^saves\./.test(key))return key.endsWith('.bonus')?'Adds a manual bonus to this saving throw beyond ability and supported training.':'Marks manual proficiency in this saving throw. Automatic class saving throw training is also included.';
  if(/^coins\./.test(key))return 'Records how many '+key.split('.')[1].toUpperCase()+' coins this character owns. These totals are inventory records and do not claim campaign items.';
  if(/^adobe.hpRolls\./.test(key))return 'Enter the actual hit-die roll for this level, before Constitution. The engine adds Constitution and supported bonuses; missing rolls use the fixed value.';
  if(/^slots\./.test(key))return key.endsWith('.used')?'Records spent slots at this spell level. The available amount is total minus used.':'Shows the slot total for this spell level. Generated Spellcasting totals follow class progression; Pact Magic has separate tracking.';
  if(control.hasAttribute('data-tool-ability'))return 'Choose the ability the DM calls for on this tool check. The sheet adds your proficiency bonus, doubled once by Artificer Tool Expertise from class level 6. Save to retain the selected ability.';
  if(control.hasAttribute('data-weapon-training'))return D.boxes['weapon training & mastery'];
  if(control.hasAttribute('data-class-expertise'))return D.boxes['class expertise'];
  if(control.hasAttribute('data-artificer-source'))return D.boxes['artificer version'];
  if(control.hasAttribute('data-metamagic')||control.hasAttribute('data-metamagic-level'))return D.boxes.metamagic;
  if(control.hasAttribute('data-bard-slot'))return D.boxes['font of inspiration'];
  if(control.hasAttribute('data-invocation-cantrip'))return 'Chooses the known Warlock cantrip enhanced by this invocation. Repeated copies must choose different cantrips. Damage and range are calculated from current Charisma and Warlock levels; save to keep the choice.';
  if(['eldritch-invocations','divine-order','primal-order','elemental-fury','blessed-strikes','metamagic'].includes(control.dataset.choiceGroup))return D.boxes[control.dataset.choiceGroup.replaceAll('-',' ')];
  if(control.matches('#sheetAdventureLog [data-log-part="start"],#sheetAdventureLog [data-log-part="gain"]')||control.closest('#sheetItemResources,#sheetItemResourceRecovery,#sheetClassSkillEditorGroup,#sheetSpeciesEditorGroup,#sheetCharacterLanguageChoices')||control.closest('[data-cleric-vitality]')||control.closest('[data-druid-slot-create]')||control.closest('[data-druid-resurgence]')||control.closest('#sheetDruidWildCompanion')||control.closest('#sheetDruidWildShape')||control.hasAttribute('data-paladin-aura'))return 'Applies your own Aura of Protection when available. The current Charisma bonus, minimum +1, is included once in saves. Recognised canonical conditions disable it according to your edition. Turn it off for other table restrictions or when replacing it with another Paladin’s aura; never add the same aura again as a manual save bonus. Save to retain this choice.';
  if(control.hasAttribute('data-channel-effect'))return 'Choose an unlocked Channel Divinity effect, then use its button to spend one use. Legacy Cleric and Paladin effects share one pool; revised classes track separate pools. Source-specific rolls, DCs and conditions are shown below. Save retains the last effect and use.';
  if(control.hasAttribute('data-arcane-slot'))return 'Choose the number of expended slots to recover after a Short Rest. All selected slots share one budget and one activation. Recover selected slots updates both slot spending and Arcane Recovery; save the sheet to retain both changes.';
  if(control.hasAttribute('data-class-resource-amount'))return 'Choose a whole-number amount within the pool limit. Spend points requires enough remaining points; Undo points requires that many previously spent points. Apply healing or condition removal to the recipient separately, then save the sheet to retain spending.';
  if(control.hasAttribute('data-class-feature-choice'))return 'Selects a class feature choice for this class and level, such as a Fighting Style or invocation. Normal Fighting Style guidance is shared with Feats, where a player may select extra styles. Choose each style once; remove a saved style on Feats there before replacing it in class choices. The builder checks supported effects; save the sheet to retain it.';
  if(control.hasAttribute('data-subclass'))return 'Selects this class’s subclass when its class level allows it. It supplies unlocked subclass features and supported always-prepared spells.';
  if(control.hasAttribute('data-dm-member-role'))return D.labels['campaign role'];
  if(control.classList.contains('role-checkbox'))return {admin:'Grants global admin tools for accounts, DM applications and root catalogue content. Campaign access still requires membership.',dm:'Grants global DM access so this account can create campaigns. A campaign’s membership role determines management rights inside that campaign.',player:'Grants a standard player account. Campaign invitations and membership determine which campaigns and characters it can access.',viewer:'Keeps the account at viewer access. Campaign membership still determines access inside a campaign.'}[control.value];
  if(control.hasAttribute('data-dm-advancement'))return {bonusFeats:'Records extra feat allowances for advancement guidance. Players can choose feats freely without this allowance; the DM can hide specific feats in the campaign catalogue.',bonusAsis:'Grants extra Ability Score Improvement choices for this character. This is a campaign-DM allowance, separate from normal class progression.',usedAsis:'Reserves how many of the extra choices have been used for ASIs instead of feats. It does not enter an ability score increase directly.',asiSpent:'Reserves normal advancement choices used for ASIs instead of feats. It reduces the normal feat allowance without changing base scores directly.'}[control.dataset.dmAdvancement];
  if(control.hasAttribute('data-feat-armor'))return 'Grants the custom feat’s explicit '+(control.dataset.featArmor==='shield'?'shield':control.dataset.featArmor+' armor')+' training. Supported training appears in Proficiencies & languages; description text alone does not grant it.';
  if(control.hasAttribute('data-feat-character'))return 'Chooses the campaign character that receives this custom feat. Assign feat also adds its protected bonus allowance; it does not assign the feat to every character.';
  if(control.hasAttribute('data-campaign-feat'))return 'Selects a campaign feat to edit its name, description or availability. Campaign changes do not rewrite the bundled catalogue, and existing character selections are retained.';
  if(control.hasAttribute('data-companion-skill'))return 'Chooses this creature’s skill proficiency or expertise. Wild Shape also uses supported character training when that is higher.';
  if(control.hasAttribute('data-companion-ability'))return 'Sets this creature’s ability score for its checks, attacks and saving throws. Wild Shape uses your character’s mental scores where its rules require them.';
  if(control.hasAttribute('data-companion-save'))return 'Marks this creature’s proficiency in the saving throw. Its ability modifier and proficiency bonus determine the displayed save.';
  const comp=control.dataset.companionField;
  if(comp){const texts={type:'Choose companion, familiar or a manual Wild Shape reference. The manual reference retains supported mental-score and skill values; use the separate Wild Shape controls to manage the actual Druid form, uses and HP.',name:'Names this creature without changing its creature rules.',ac:'Sets this creature’s Armor Class, the defense used against attack rolls.',hpMax:'Sets this creature’s maximum HP. It is separate from your character’s HP.',hpCurrent:'Tracks this companion’s current HP without changing your character’s HP.',hpTemp:'Tracks temporary HP on this companion, separate from current and maximum HP.',deathSuccess:'Records up to three death save successes for this companion. It does not change your character’s death saves.',deathFailure:'Records up to three death save failures for this companion. It does not change your character’s death saves.',hitDiceUsed:'Records how many of this creature’s catalogue hit dice have been spent. Resolve healing and rest recovery through your table’s rules before adjusting the counter.',features:'Records additional features for this companion. These notes do not automatically grant actions or numeric bonuses.',creatureType:'Describes the creature type, such as Beast or Celestial. Choosing another catalogue creature restores its catalogue type.',speed:'Sets this creature’s movement speed in feet.',profBonus:D.labels['proficiency bonus'],initiativeBonus:'Adds an initiative adjustment to this creature’s Dexterity modifier.',attacks:'Records this creature’s attacks and combat reminders.',traits:D.labels.traits,notes:D.fields.notes||D.labels.notes,size:D.labels.size};return texts[comp]||'Records '+comp+' for this creature.';}
  if(/language/.test(name)||/language/i.test(key))return 'Chooses a language granted by this character choice. The selected language appears with Proficiencies & languages on Overview.';
  if(/tool/.test(name)||/tool/i.test(key))return 'Chooses tool training granted by this option. Supported training appears in the character’s proficiencies.';
  if(/skill/.test(name)||/skill/i.test(key))return 'Chooses a skill granted by this character option. Supported proficiency is included in the final skill modifier.';
  if(/ability.*(increase|choose)|asi|background.*(bonus|ability)/.test(name)||/^build\.(asi|backgroundAsi)/.test(key))return 'Chooses an ability increase granted by this option. Eligible choices and limits follow its rules; supported increases are added to base scores and shown in the ability breakdown.';
  if(/feat/.test(name)&&control.tagName==='SELECT')return 'Selects the feat for this granted choice. Review its prerequisites and complete any ability or training choices on the Feats page.';
  if(/attunement|required.*attune/.test(name))return 'Marks whether the item requires attunement. Players manage actual attunement in Active Gear; its supported magical effects depend on this requirement.';
  if(/visible/.test(name))return 'Controls whether campaign players can see this item. Visibility is separate from quantity, ownership and whether players are allowed to claim it.';
  if(/unlimited/.test(name))return 'Makes the campaign supply unlimited. Otherwise, characters share the limited stock configured by the DM.';
  if(/remaining|stock|supply/.test(name))return 'Sets the shared amount available to claim in this campaign. Existing looted copies remain owned by their characters.';
  if(/loot mode|claim/.test(name))return 'Controls whether players can claim the item themselves or whether the campaign DM assigns it. Visibility and stock are separate controls.';
  if(/search|find/.test(name))return 'Searches '+(ctx==='entry'?'the current list':ctx+' entries')+' without changing any saved records. Clear the search to see the other matching entries again.';
  const exact=D.labels[name]||D.labels[name.replace(/\s*\([^)]*\)/g,'')];if(exact)return exact;
  if(/^build\./.test(key))return 'Records the '+(label||key.split('.').slice(1).join(' '))+' choice for your character build. Supported benefits are shown in Calculated from your choices; save the sheet to keep the selection.';
  const pretty=label||control.getAttribute('aria-label')||control.placeholder||key||id||'this entry';
  return (control.tagName==='SELECT'?'Choose ':control.type==='checkbox'?'Enable or clear ':'Enter ')+pretty+' for this '+ctx+'. '+(ctx==='item'?'It is shown with the item or used by its supported configuration. Save the item to keep changes.':ctx==='account'?'It identifies or configures the account. Save the account form to keep changes.':ctx==='campaign'?'It configures the active campaign. Use this section’s save action to apply changes.':'It records this detail in the current section. Save the character sheet or form to keep changes.');
 }
 function boxText(label){const key=norm(label).replace(/^[^a-z]+/,'');return D.boxes[key]||(/^post layout(?: ·|$)/.test(key)?D.boxes['post layout']:null)||(/spell sheet|generated spell/.test(key)?D.boxes.spells:/pact magic/.test(key)?'Warlock’s separate slot pool. Mark spent Pact Magic slots here; short or long rest restores them.':/class features|class reference|features unlocked/.test(key)?D.boxes['class reference']:/point buy/.test(key)?D.boxes['point buy']:/calculated from/.test(key)?D.boxes['calculated from your choices']:null);}
 function hide(){clearTimeout(hideTimer);if(active){active.removeAttribute('aria-describedby');if(active.classList.contains('vault-help-badge'))active.setAttribute('aria-expanded','false');}active=null;pinned=false;if(tip){tip.hidden=true;tip.dataset.pinned='false';}}
 function position(){if(!active||!tip)return;const rect=active.getBoundingClientRect?.()||{left:8,right:24,top:8,bottom:24},width=tip.getBoundingClientRect?.().width||300,height=tip.getBoundingClientRect?.().height||100;const vw=window.innerWidth||360,vh=window.innerHeight||800;tip.style.left=Math.max(8,Math.min(rect.left,vw-width-8))+'px';tip.style.top=(rect.bottom+8+height<=vh?rect.bottom+8:Math.max(8,rect.top-height-8))+'px';}
 /** Put tooltips in the active native dialog’s top layer so they remain readable. */
 function show(button){clearTimeout(hideTimer);if(active!==button)hide();active=button;const modal=button.closest('dialog');(modal?.open?modal:document.body).appendChild(tip);tip.textContent=button._vaultHelp;tip.hidden=false;tip.dataset.pinned=String(pinned);button.setAttribute('aria-describedby',tip.id);if(button.classList.contains('vault-help-badge'))button.setAttribute('aria-expanded','true');position();}
 // Repeated sheet fields share section help; labels and keyboard focus explain individual values.
 function inlineHelp(control,label,text){
  if(inlineDecorated.has(control)||!label)return;
  decorated.get(label)?.remove();decorated.delete(label);
  inlineDecorated.add(control);label.classList.add('vault-help-inline');label._vaultHelp=text;control._vaultHelp=text;control.setAttribute('aria-description',text);
  label.addEventListener('pointerenter',()=>show(label));label.addEventListener('pointerleave',()=>{if(active!==control)hideTimer=setTimeout(hide,200);});
  control.addEventListener('focus',()=>show(control));control.addEventListener('blur',hide);
 }
 /** Help is never a form value; prevent clicks from toggling its surrounding label/summary. */
 function badge(host,title,text){
  if(!text||decorated.get(host)?.isConnected)return;
  const b=document.createElement('button');b.type='button';b.className='vault-help-badge';b.textContent='?';b.setAttribute('aria-label','Help: '+title);b.setAttribute('aria-expanded','false');b._vaultHelp=text;decorated.set(host,b);
  if(host.tagName==='INPUT'&&host.closest('#loginControls')){const group=document.createElement('span');group.className='vault-help-login-field';host.before(group);group.append(host,b);}
  else if(host.tagName==='SUMMARY'&&!host.closest('#sheet-overview')){const row=document.createElement('div');row.className='vault-help-disclosure';const details=host.parentElement;details.before(row);row.append(details,b);}
  else if(host.tagName==='INPUT'||host.tagName==='SELECT'||host.tagName==='TEXTAREA'||host.tagName==='BUTTON')host.after(b);else host.appendChild(b);
  b.addEventListener('pointerenter',()=>show(b));b.addEventListener('pointerleave',()=>{if(!pinned)hideTimer=setTimeout(hide,200);});b.addEventListener('focus',()=>show(b));b.addEventListener('blur',()=>{if(!pinned)hide();});
  b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();if(active===b&&pinned)hide();else{show(b);pinned=true;tip.dataset.pinned='true';}});
 }
 /** Decorate new controls once, restoring badges if a renderer replaced their heading. */
 function refresh(){
  if(!tip)return;
  document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(control=>{
   if(control.closest('.vault-help-dialog,.sheet-paper-page,#test-results,[data-no-context-help]'))return;
   const label=control.closest('label')||[...document.querySelectorAll('label[for]')].find(l=>l.htmlFor===control.id&&control.id);
   const title=label?titleOf(label):control.getAttribute('aria-label')||control.placeholder||control.name||control.id;
   if(!title)return;
   if(control.closest('#sheetCarrying')||control.id==='sheetBackgroundDetail'||control.matches('#sheetAdventureLog [data-log-part="start"],#sheetAdventureLog [data-log-part="gain"]')||control.closest('#sheetCustomToolCheck,#sheetItemResources,#sheetItemResourceRecovery,#sheetClassSkillEditorGroup,#sheetSpeciesEditorGroup,#sheetCharacterLanguageChoices')||control.closest('[data-cleric-intervention]')||control.closest('[data-cleric-vitality]')||control.closest('[data-druid-slot-create]')||control.closest('[data-druid-resurgence]')||control.closest('#sheetDruidWildCompanion')||control.closest('#sheetDruidWildShape')||control.hasAttribute('data-paladin-aura')||control.hasAttribute('data-channel-effect')||control.hasAttribute('data-arcane-slot')||control.hasAttribute('data-class-resource-amount')||control.hasAttribute('data-artificer-source')||control.hasAttribute('data-metamagic')||control.hasAttribute('data-metamagic-level')||control.hasAttribute('data-bard-slot')||control.hasAttribute('data-invocation-cantrip')||['eldritch-invocations','divine-order','primal-order','elemental-fury','blessed-strikes','metamagic'].includes(control.dataset.choiceGroup)||control.closest('#sheet-skills .sheet-save-row,#sheet-skills .sheet-ability,#sheet-skills .sheet-skill-adjustments,#sheetClassExpertise,#sheetWeaponTraining,#sheetToolTraining,.sheet-slot-grid')||control.closest('#sheet-skills')&&control.name==='passiveBonus'){
    inlineHelp(control,label,explain(control,title));return;
   }
   const span=label?.querySelector(':scope > span');badge(span||label||control,title,explain(control,title));
  });
  document.querySelectorAll('h2,h3,h4,legend,details>summary').forEach(heading=>{
   if(heading.closest('[data-no-context-help],.vault-help-dialog,.sheet-paper-page,#card-container,.sheet-progression-feature,.sheet-spell-information'))return;
   const title=titleOf(heading),text=boxText(title);if(text)badge(heading,title,text);
  });
  document.querySelectorAll('[data-context-help]').forEach(node=>badge(node,node.getAttribute('data-help-label')||titleOf(node),D.boxes[node.dataset.contextHelp]));
  document.querySelectorAll('.sheet-summary-metrics>div>span,.sheet-metrics>div>span,.sheet-derived-readout>span,.sheet-companion-stat>small').forEach(node=>{
   if(node.closest('.sheet-paper-page'))return;const title=titleOf(node),text=boxText(title);if(text)badge(node,title,text);
  });
  for(const [id,text] of Object.entries(D.actions)){const node=document.getElementById(id);if(node&&!node.closest('.sheet-paper-page')){badge(node,titleOf(node)||node.textContent,text);const b=decorated.get(node),hidden=node.hidden||node.style.display==='none';if(b&&b.hidden!==hidden)b.hidden=hidden;}}
  const guide=document.getElementById('siteGuideButton');if(guide)guide.hidden=!currentUser;
  if(active&&!active.isConnected)hide();
 }
 // Static instructions and navigation actions; opening a guide does not write campaign data.
 const guides={
  player:{
  "title": "Player guide",
  "intro": "Create a character in the Adobe sheet, choose your table’s rules, and keep spells, equipment and campaign records together. Start below; optional details and class references follow.",
  "steps": [
    [
      "Join a campaign",
      "Ask your DM to invite the email you use to log in. On the dashboard, accept the invitation, then open the campaign. Each campaign has its own membership role. The bell at the top right collects pending invitations, saved DM-note updates, assigned loot and DM-application decisions. Open a notification to visit its source, or use Mark read, Dismiss and Clear read; these only change your notification list. Read status follows your account across devices.",
      "invitations",
      "View invitations"
    ],
    [
      "Create and select your character",
      "Open My Character and choose + Create new character. Open its character sheet, then enter the name, class and starting level agreed with your DM. Set your active character before saving wish-list items or claiming loot. The character picker can show another character without changing the active Library loot target.",
      "player",
      "My Character"
    ],
    [
      "Choose rules, class and origins",
      "The character sheet opens in the Adobe layout. On the first page, the 2014 / 2024 rules button is at the far right of the Player Name bar. Choose a campaign-permitted edition, then Class, Subclass, Race and Background. Click Level or choose Multiclass from Class to allocate levels. A planned subclass activates only at its required class level. Artificer has a separate rulebook choice. Class & level also has optional per-class Display name, Combined display text and separator fields; these change labels while class IDs and rules remain the selected ones. Review missing choices before Save sheet.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Set abilities and training",
      "Click an ability score to open Ability scores & skills. The primary-ability guide lists each assigned class and the standard array before bonuses; it advises without restricting scores. Enter base rolls or choose Point buy with its 27-point budget. Open Class improvements & multiclass reference for your assigned class milestones, remaining ASI/feat choices and minimum-score comparisons. It is guidance only; record ASIs or feats in Feats & choices. Skills also offers manual Half proficiency (round down); higher class/feat training remains active. Starting ability bonuses are in this same window: 2014 uses the selected race’s fixed or selectable increases; 2024 uses the selected background’s allowed abilities, with +2/+1 or +1/+1/+1. Choose different abilities for each bonus and review the effective totals, capped at 20 for starting increases. Final totals mode keeps existing entered totals without adding origin bonuses twice; choose Base values only when your entered scores and maximum HP exclude bonuses. The component table shows applied origin, feat, class and equipment bonuses. For a DM-agreed score exception, choose Custom on the origin or feat row and edit its six bonuses. Custom replaces that row for the matching source choices; changing sources uses automatic values. Restore automatic clears the custom row after Apply. Record agreed level increases and manual magic adjustments only when they are not already supplied automatically. A magic minimum raises a lower score; zero disables it. Manual components are inactive references in Final totals mode and do not spend an ASI allowance. The Optional ability tab enables Honor or Sanity by agreement with the DM. It adds a seventh score/save to page 1 and shares the same 27 point-buy points. None hides it while keeping its values. Use HoS in formulas or custom checks; the DM resolves changes and related effects. On a phone, scroll the table sideways. Preview a suggested spread and swap scores if useful. Review class skills, Expertise, Weapon Mastery, tools and languages in the relevant training popup. Armor and weapon proficiency bubbles open their training choices. Apply updates the draft; Cancel discards popup changes.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Choose class features and Metamagic",
      "Choose Feature above Class Features opens the available class/subclass choices. Use its categories for Fighting Styles, maneuvers, invocations, Metamagic and source-specific options. A Sorcerer must choose the Metamagic options available at their actual Sorcerer level and edition. Read each option and complete any follow-up spell or training choices. Unlocked automatic features already appear on the sheet. Save sheet retains applied choices.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Choose and configure feats",
      "On Feats, magic items & extra gear, click an empty feat name or its row button to open the chooser. A filled name remains an editable sheet copy; double-click it to change selected feats. Selected feats identify their origin, edition and source. Complete ability, training, damage-resistance and spell choices. Supported feat spells have their own casting ability and free-use counters; Fey Touched and similar choices use a source-filtered spell list. Free-use counters do not spend spell slots. Level and prerequisite messages guide your selection; the DM controls campaign availability. Supported effects and attack/reaction reminders appear on the sheet, including Savage Attacker, Sentinel and Healer. Healer adds an Action reminder using its selected 2014 or 2024 source. Open the reminder for kit, healing and Hit Die instructions; Hide feat reminder and Restore automatic feat actions affect only its display, without spending kit uses or healing HP. Create custom feat keeps a private definition on this character; its text alone does not create automatic mechanics.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Read the rules and source information",
      "Read a choice’s edition, book and page before using it. Sheet settings → Source Material limits new catalogue choices by book or individual category entry. Saved choices and their effects are retained; campaign permissions still apply. A 2014-era supplement is distinct from a 2024 revision. Species reminders include their inherited traits, such as Trance and Fey Ancestry, without requiring you to read another race. The site includes licensed SRD text and original short reminders; a short reminder is not the complete published rule. Follow the named source and your table’s rulings for conditional effects. <a href=\"rules-attribution.html\" target=\"_blank\" rel=\"noopener noreferrer\">Rules Sources &amp; Legal Information</a> explains coverage and attribution.",
      "sheet",
      "Open character sheet"
    ],
    [
      "AI Lookup · open-book icon",
      "Use the book beside the sheet’s zoom/printer controls, Show extra features → Table tools → AI Lookup, or a book in a class, background, spell, feat, subclass or item window. A specific reference fills its name, edition and source automatically; the page book allows a manual rule or feature lookup. Review the exact name, edition and sourcebook, then choose Search with Gemini for a brief web-grounded explanation and links. Results are AI-generated, may be wrong and are not official book text; check your sourcebook. Searches are sent to Google, cost API usage and are not saved to campaign records.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Choose class, race and feat spells",
      "Each casting source has its own spell page. Generate spell sheet reviews class, race and feat sources; Choose spells manages a class list within that class’s level and allowance. Wizard spellbook entries and prepared spells are separate. Click a spell’s preparation circle or the picker’s Prepared checkbox where applicable; always-prepared grants stay separate from the allowance. Displaying a full reachable class list does not teach or prepare its spells. Ordinary multiclass slots and Warlock Pact Magic remain separate. In Generate spell sheet → Race spells, complete the casting-ability choice for fixed racial magic such as Githyanki Mage Hand. Feat spells lists selected feats even while their choices are incomplete; Review opens that feat’s options directly. A background such as 2024 Haunted One first needs its permitted feat choice; Living Shadow then grants Mage Hand after its casting ability is chosen. Fixed grants do not consume class selections. Apply changes the draft; Save sheet keeps it.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Add other spells or write your own",
      "Use Add other spells beside a spell-page heading, in Generate spell sheet, or under Show extra features → Sheet choices. Search the permitted catalogue without a class-list or class-level filter, or choose Write a spell for your own name, level, casting details, short description and notes. Include damage and area in a handwritten description. Add the entry to the draft, then Apply to sheet. Additional spells has its own page; edit or remove entries through the same button, or edit saved name/description fields directly on the paper. These entries do not grant slots, free casts or a rules entitlement. Class spell limits remain independent. Save sheet keeps the changes.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Read spell damage, areas and scaling",
      "Read spell list groups cantrips and each spell level with casting time, range, components, duration, school and save. Short descriptions now include damage, area of effect and scaling where applicable; open a spell for full available information and separate facts. SL means spell slot level, CL character level and SC spellcasting ability modifier. Hunter’s Mark adds 1d6 per qualifying hit; higher slots extend duration. Fireball starts at 8d6 Fire in a 20-ft-radius sphere and gains 1d6 per slot level above 3. Your own short description stays editable, with source facts also shown in the reader. Descriptions are reminders; adding or reading one does not cast the spell.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Add starting equipment and personal gear",
      "On Features & equipment, Add Equipment offers specific items, packs, background equipment and Custom item. Preview the contents and choose actual tools or instruments where prompted. Background equipment and checked starting coins are added only after confirmation; choosing a background alone does not award them. Avoid adding the same bundle twice. Inventory row text, quantities and weights can be edited; unknown weights need your own value. An annotation does not award a second owned item. Save sheet retains applied additions.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Claim loot and attune magic items",
      "Library contains items your DM makes available; choose the correct active character before claiming. My Character → Gear & Loot shows owned items, while Wishlist records saved items without claiming them. Edit gear in character sheet opens the equipment controls. Owned magic items appear on Feats, magic items & extra gear. Click their Attuned circle to toggle attunement within the character’s limit; selected items also appear under Attuned Magical Items in inventory. Wearing, attunement and merely displaying a reference are separate states. Open Item information for requirement controls, and the detailed references below for item requirements and conditional attacks. Save sheet keeps your changes.",
      "library",
      "Campaign Library"
    ],
    [
      "Check movement and carried weight",
      "Movement uses supported species, class, feat, armor and item effects. Type a table-specific movement display, or clear the field to restore automatic text. Double-click it or press Alt+Enter for movement and carrying controls. Editing this text does not grant a new movement mechanic. Weight Carried explains physical gear, coins, containers and companion carriers. Use Containers above Equipment or under Show extra features → Sheet choices to see packed and loose items grouped by carrier. Open an item to preview a container change, then Apply placement and Save sheet. Location notes remain editable labels; they do not assign an actual container. + ? indicates unknown weights. The optional 2014 encumbrance rule must match your table. Record conditions explicitly; only supported effects are calculated, so resolve other penalties at the table.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Use attacks, reactions and limited features",
      "Click an attack name to choose eligible spells, weapons or special attacks. Additional catalogue spells can also be attack references; handwritten effects need manual attack details. Each casting source keeps its own ability. Supported worn/attuned spell items modify only their permitted classes; general spell bonuses apply to all eligible sources. Jester’s Mask applies only when the actual spellcasting ability is Charisma. Legacy talismans require their Good/Evil alignment and an allocated Cleric/Paladin level; revised talismans use their own requirements. Item charges, conditional damage rerolls and curses still need their stated table controls. Ice Knife shows its separate hit and explosion damage; area reminders still require you to choose affected creatures. For Toll the Dead, choose whether the target is missing HP. Witch Bolt and Hunger of Hadar have separate effect/turn-event choices in the attack menu; choose the correct phase and keep Hunger’s revised upcast allocation consistent. These choices describe the current reference and do not track target HP, casting or Concentration. An attack reference does not spend a slot or ammunition. Check Limited Features and reaction reminders before rolling: conditional extra damage, Savage Attacker rerolls and Sentinel reactions must be applied when their trigger occurs. Use the relevant resource, charge, rest and turn controls. Reviewed species abilities have source-specific Record use counters; these do not automatically apply healing or temporary HP. Supported temporary self-effects have separate Activate and End controls that spend their actual use. Stonecunning follows its stone-contact checkbox, and Chromatic Warding remains bound to its ancestry. Aasimar Revelation keeps the legacy Origin form or lets revised characters choose each activation. Only wing forms grant flight. Confirm a qualifying attack/spell damage event on your own turn to record its extra damage once; Start my turn resets this allowance without restoring the daily transformation. Fear and end-turn aura recipients stay with the table. End an effect when its duration expires; brief species effects also end after a completed rest. Fury of the Small has a separate New turn control that clears its turn limit without restoring daily uses. Complete species options in Origins, including Shifter forms and Eladrin’s feature ability. Save sheet retains counters. Undo corrects an accidental spend. Aasimar Healing Hands has its own controls from level 1: choose self or another touched creature, enter the PBd4 roll and confirm. Self adds that healing up to your current maximum, or to active Beast HP in 2014 Wild Shape. 2024 Wild Shape does not retain the trait. Another recipient is resolved at the table. Correct accidental use refunds only the use, so correct any accidental HP separately.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Choose XP or milestone leveling",
      "On the first page, click Experience or the XP box beside it. Turn on Use experience-based leveling for an XP campaign, enter total XP, and add earned amounts through Bonus XP. Press Enter to apply a pending amount or review it in the popup. Next level XP follows the character’s current level. When the threshold is reached, review the class-level allocation and unlocked choices before applying and saving. Leave XP leveling off for milestone advancement. Adventure Log rewards do not automatically change character XP or coins.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Write your background and appearance",
      "The background feature box follows your selected background: 2014 narrative features and 2024 Origin-feat reminders are different. Use Feature Name or Custom / manual to choose or write its short text. Clearing that box preserves background skills, tools, equipment and feats; choose a feature again to restore the text. Add Features offers editable personality, ideal, bond and flaw suggestions. Racial Traits on page two starts with the generated descriptions and can be edited directly. Your wording is kept separately for each race and rule edition, including a deliberately empty box. Restore racial traits above that page restores the automatic text after confirmation. These edits change wording, not proficiencies, senses, speed, spells or other mechanics. Background & appearance holds your story, portrait and organization symbol. The organization field offers five faction suggestions and accepts your own name; the symbol remains a separate choice. Height and body weight accept units or custom text, such as 200cm, 60kg, 5 ft 11 in or Varies. Plain numbers retain centimetres/kilograms. These are descriptive values; they do not change creature size or inventory load. A lifestyle’s daily cost is a reminder and does not deduct coins.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Add, hide, delete and restore pages",
      "Use Manage pages or the mobile page control. Add pages offers spell, companion, notes, log and other layouts; Add another creates a supported extra instance. Hide keeps a page in Your pages. Delete removes that exact page from the sheet and printing while keeping its spells, notes, companion and other character data. Restore it through Add pages → Removed pages. At least one page must remain visible. Save sheet keeps the layout across devices. Adding another spell explicitly reveals its Additional spells page again.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Use companions, familiars and Wild Shape",
      "Add a Companion / Familiar / Wild Shape page and choose its creature or form. Manual companion HP and notes belong to that companion. Druid transformations use actual Druid level, edition, known/seen forms and resource costs; use the active form card for form rolls and HP. Manage equipment opens the companion inventory table, or Move to companion transfers an owned stack from equipment. Removing a page keeps the companion and its gear. Removing the companion itself returns carried equipment to the character. Save sheet keeps changes.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Keep notes and an Adventure Log",
      "Notes keeps private character entries; More notes opens further columns and Notes options controls writing lines without clearing text. Adventure Log tracks session rewards, spending and balances over six-entry pages. Its row arrows edit, move, copy, clear or remove records; review confirmation before changing them. Log calculations remain separate from actual character XP, coins and loot. Save sheet keeps both the notes and the log. DM notes is a separate panel on the right on wide screens and a collapsible section above the sheets on mobile. Only your campaign DM (or approved adventure host) can write there; the assigned player can read the saved notes. The DM uses Save sheet to keep changes; the assigned player receives a bell notification when the saved wording changes. Opening it reloads saved notes after the usual unsaved-edit checks. These notes remain private to the DM and that player and are not added to the printed paper.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Save, reopen and print",
      "Apply changes the current draft; Save sheet keeps it. Reopen the sheet to verify important choices. Numbered page buttons on desktop and the mobile page control move between sheets; extra editors open as popups over the paper. Use the printer icon, header Print or Ctrl/Cmd+P for connected pages. Hidden pages are included only when requested, and deleted pages are excluded. Long field text continues into readable print notes. Review the PDF or browser print preview before printing. Zoom uses the magnifier on each sheet.",
      "sheet",
      "Open character sheet"
    ],
    [
      "Read and share campaign records",
      "Journal groups Recaps, World, known NPCs, completed chapters and Maps. Recaps contains only session recaps: From the DM shows the campaign owner and DMs; Player recaps shows campaign players. Completed chapters are read in Chapters. Open a World card to read its full article and larger illustration. Use the named buttons at the top of Maps to switch maps; the main map opens first. Zoom in to load the original detail when an overview is shown. You see the version your DM published; private preparation is excluded. If a shared page cannot load, use Try again; a loading failure does not mean the campaign has no entries. In character Notes, Share in Journal copies one selected note into a recap draft. Review it, choose the audience and Share recap; other character notes remain private.",
      "campaign-journal",
      "Open Journal"
    ],
    [
      "Join a One Shot",
      "My Character → My One Shots lists invitations and your proposals. Accept an invitation, then open an assigned sheet or create your own if allowed. Adventure sheets, gear and combat stay separate from campaign characters. Hosting needs campaign DM approval.",
      "player-adventures",
      "My One Shots"
    ],
    [
      "Start your own campaign",
      "A player account can apply for global DM access from the dashboard. An admin reviews the application. After approval, New Campaign becomes available; joining another campaign does not automatically make you its DM.",
      "application",
      "DM access application"
    ]
  ],
  "references": [
    {
      "title": "Equipment, paper tools and detailed settings",
      "entries": [
        ["Choose spell phases and conditional damage", "Hex asks for the ability chosen when casting; its penalty affects the target’s ability checks, not saves or attack rolls. Its hit damage stays 1d6. At slot 2, revised Hex lasts up to 4 hours of Concentration while legacy Hex stays at 1 hour. Hunter’s Mark shows the source’s compact die/type and actual Ranger feature scaling; it does not mark a target or spend a free cast. Fixed damage is not a damage roll. Check the source-specific trigger before using a retaliation reference; temporary-HP references do not grant a pool. Curse choices show the selected slot’s duration and Concentration requirement. Choose the actual source and nature; forced Dodge and a wasted Action are different effects. For spells with multiple events, choose the actual event in attack choices. Creation, later waves, normal or critical hits, fear and breath may have different dice or saves. Selecting an event records a reference; it does not cast the spell. ", "sheet", "Open character sheet"],
        ["Use aura and weapon spell riders", "Aura and weapon spell choices show extra damage separately from the original attack. Crusader’s Mantle allows Unarmed Strike only in its 2024 source. Holy Weapon’s dismissal is a separate CON-save burst measured from the weapon. Spirit Shroud needs your own hit within 10 ft and retains the type chosen when casting. Ashardalon’s Stride displays slot-scaled speed but does not activate movement; its trail can affect each target once per turn. Confirm actual casting, Concentration, proximity and target conditions at the table. Divine Favor retains Concentration only in its legacy source. Elemental Weapon requires a nonmagical weapon and a casting type; its separate attack-roll bonus and damage cap at slots 7–9. Flame Arrows increases affected quiver draws with higher slots, including pieces that later miss; the extra damage stays 1d6. Zephyr Strike allows one chosen own-turn weapon attack per casting, with +30-ft walking speed after a hit or miss only until that turn ends. These references do not activate buffs or create ammunition. ", "sheet", "Open character sheet"],
        ["Use persistent spell hazards", "For persistent hazards, choose the actual creation, turn-end or attack event. Wall of Light beams shorten the wall even on a miss; Wrath of Nature needs the actual ground cover/tree/loose rock. Symbol keeps the chosen glyph nature and its source’s save/detection rules. Reality Break needs the actual d10 result, not a preferred outcome. Initial and ending saves do not replace the displayed damage-event save. ", "sheet", "Open character sheet"],
        ["Check advanced magic-item requirements", "Item information holds any explicit requirement controls: Blackstaff needs recorded DM approval of the rightful heir and functioning non-weapon powers before its AC, save and spell-attack bonuses apply. For supported magic throwing weapons, open Weapons, choose the owned weapon, then Thrown and the actual target creature type. The attack editor offers the same target choice. Melee hits do not gain those extra dice; size and ancestry do not determine a target’s creature type. Some item prerequisites depend on your selected species. The revised Dwarven Thrower and Whelm can also use a Belt of Dwarvenkind attunement; attune the belt first and leave a separate slot for the weapon. Items with a represented class-only attunement requirement reject an ineligible class; open Item information for the reason. Recheck after changing class levels. For supported Ioun stones, Item information also records whether the attuned stone is orbiting your head; stowing clears the benefit. This shares Equipped, and attunement alone does not start the orbit. Review any rejection message and Save sheet.", "sheet", "Open character sheet"],

        [
          "Choose a magic item variant",
          "Open a magic-item row arrow in Adobe. Belt of Giant Strength offers the six original giant types; Ring of Resistance offers ten damage types. Choose item variant shows a preview before Apply, including your resulting STR or resistances. Use the type awarded by your DM. Apply asks for confirmation; Cancel and closing retain the current item settings. Save sheet keeps the choice. Wearing, attunement, quantities, weights and recorded uses are retained. Effects require wearing and attunement and obey the shared limit. Use original item restores the catalogue or personal item type. The campaign catalogue is unchanged. Use the options offered for the owned item and check its named source for other effects.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Copy a footer reference to Magic Items",
          "On Equipment page 2, open the arrow beside an Attuned Magical Items footer row. Copy to Magic Items opens its existing owned reference, or restores a hidden reference into the first empty magic row. A full table refuses without replacing another item. The correct continuation opens in the sheet stack. Copying and clearing the footer reference retain ownership, quantity, equipped effects, attunement and uses; change equipment or attunement explicitly in the magic-item menu. Clear reference asks for confirmation. Save sheet keeps the paper change.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Move equipment between the original pages",
          "Open a Gear row arrow and choose Move to Equipment (page 2) or Move to Extra Equipment (page 3). Its name, amount, unit weight, location and reference move together. The source column closes the gap; the first empty row on the destination page is filled. A full page refuses the move and preserves the source. The destination opens and focuses the moved row in the sheet stack. Same-name owned records and copied references keep their independent rows; quantities are not silently merged. Copy references retain their identity and current location, and clearing one does not clear another. Physical stock, equipment effects and uses are unchanged. Save sheet keeps the move. If the destination contains a matching name, Move & combine paper amounts previews existing + incoming = result and its retained unit weight/location. Confirming closes the source column and changes only the paper amount; owned records, effects and uses remain. Blank or 0 incoming counts one under the original combine rule. This can use a full destination; the ordinary Move still preserves separate rows. Companion transfers remain separate work.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Put Gear or Tools on an Adobe row",
          "Open the original Gear row arrow, then Put Gear / Tool on this line. The original 2014 catalogue has 106 Gear choices and 37 Tools, grouped by category and searchable in the light picker. Selection only previews amount, unit weight and reference price. Add & place creates carried personal gear and puts its reference on this line; confirm when replacing a populated row. The previous item remains owned with its equipment effects and uses. Blank source amounts stay blank on paper and count as one; ammunition keeps its bundled amount. The three gaming sets without listed weights require an explicit value, including 0 if appropriate. No coins are spent, and the item is not automatically equipped or attuned. Owning tools does not grant proficiency. Save sheet keeps both the item and paper arrangement. The catalogue follows campaign-enabled editions; equipment already owned remains available separately. The reference loads only when opened and offers Retry on failure.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Arrange and edit equipment paper rows",
          "Open the original arrow beside an Adventuring Gear or Extra Equipment row, or press Enter on its name, amount or weight. The row menu keeps Adobe visible. Change item selects owned equipment and swaps an existing reference instead of adding stock. Edit name, amount, weight & location opens the paper fields; Apply field changes updates them, while Done discards an unapplied field draft. Move up/down keeps all fields together. Insert uses the first blank below; Clear leaves a blank; Delete shifts the rest of that column only and can remove an empty gap. Clear/Delete ask for confirmation. A full section or destination refuses the action without losing an item. Paper changes keep physical stock, equipped effects and recorded uses in Inventory. Adobe section weight follows the edited paper fields; Inventory weight follows physical stock. Save sheet keeps the arrangement. Footer layout, catalogue creation and shared inventory management remain available through their own controls.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose what counts toward Weight Carried",
          "On Adobe page 2, click Weight Carried or its original button. Inventory → Weight settings opens the same draft. Inventory counts each carried item once. Adobe sheet sections offers the original twelve checkboxes and starts with coins plus the three page-2 equipment columns. Selected sections are added together; an item in two selected sections counts twice, so review the shown subtotals. Blank equipment amounts count one unit, while 0 counts none. Coin weight follows the original one-decimal rounding in this mode. Adjust field weights overrides armor, shield, weapon, ammunition or magic-item unit weights; blank or Automatic restores the known value. Ammunition uses the total remaining amount, including loaded ammo once. The preview shows weight and walking speed before Apply to sheet; Cancel/Escape keeps the previous settings. Save sheet retains applied choices. Missing weights stay marked. These controls do not move items, spend coins or change uses.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Check movement, carried weight and conditions",
          "In Adobe, double-click Speed to inspect the final speed and its reasons without leaving the paper. Inventory has the same controls. Choose standard capacity or the optional 2014 variant, include/exclude coins and inspect the final STR/size calculation. the shared editor capacity applies Heavy armor’s Strength requirement; the variant replaces that requirement with weight thresholds and automatically reduces speed above those thresholds. Supported racial build traits and active item exceptions are included. Unknown item weights remain explicit, so the known total gives only a minimum penalty. the shared editor over-capacity is a warning, not permission to carry the load. In the Speed popup, choose Conditions & movement and enter active names such as Grappled or Exhaustion 2; remove them when they end. The selected rule edition controls their movement effect, including different Stunned and Exhaustion rules. Other condition effects are reminders, not automatic HP or roll changes. Temporary creature forms use their own rules. Save sheet keeps the choices and condition text; the saved base speed and resources are retained.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose a background feature",
          "On Features & equipment, use Feature Name to follow the current background or choose a feature from the Adobe list. This narrative choice does not change background skills, tools, equipment or Origin feats. A source reference appears when full rules text is unavailable; the description stays editable. Custom / manual opens a name and description draft with Apply/Cancel. Choices are saved separately for each background. Changing the feature restores its source description. Save sheet keeps applied choices.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Use modifiers and skill options",
          "In Adobe, Shift/Ctrl/Cmd-click or double-click a supported calculated total to open its modifier/formula dialog. Skills opens ordering and training; its hover explanation shows class, background and race sources. the shared editor has Abilities & skills → Modifiers & calculations. Use numbers, Str/Dex/Con/Int/Wis/Cha, Prof, arithmetic and min/max with pipes, for example 2+Str or max(Wis|1). Check the preview and automatic origins before Apply. Blank restores the original manual bonus; editing a the shared editor numeric bonus returns that field to a fixed value. Formulas follow final ability and proficiency changes. Invalid future calculations retain the formula and use the original manual bonus with a visible explanation. Companion formulas use that creature’s statistics; prefix o for the character, such as oWis. Attack adjustments follow stable owned/attack references. Damage dice accept =C d6_Cha, with C/B/Q cantrip-die counts and underscores between added parts. The optional proficiency-dice setting omits fixed proficiency from trained skill/save/attack roll totals; roll that die separately, twice for expertise. Passive Perception and save DCs retain fixed proficiency. Class features, levels, resources and item ownership are unchanged. Hover over Skills or focus a skill total for the class, background and race proficiency choices, selected class/race training and remaining choices. Escape dismisses that explanation. Click Skills for alphabetical/ability ordering and training origins; ordering keeps values attached to the original skill and applies to companion pages and print. Save sheet retains these settings.",
          "sheet",
          "Open character sheets"
        ],
        [
          "Choose the HP method",
          "In Class, level & hit points choose fixed, rolled, maximum or Adobe average HP. Adobe average maximizes your first character level, retains the exact later die averages and rounds the combined total once. It differs from fixed HP and should follow your table’s chosen method. Constitution and supported bonuses use the shared engine. Set Max HP opens two cascading menus: Change the Max HP to sets a calculated or entered total once; Set the Max HP to automatically assume chooses average, fixed or maximum HP, with the active method checked. Don’t change the maximum HP automatically keeps the current final total. Recorded rolls and other options remain available under Change. A one-shot value lasts until the next HP-related build change; Manual freezes your final total, including bonuses. Edit the paper maximum directly or use the shared Manual maximum HP field. These choices do not heal current HP or replace saved rolls.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose companion maximum HP",
          "On the Companion paper page use Set Max HP, or open Maximum HP options in a the shared editor card’s Notes & manual adjustments. Existing companions keep their manual final totals. Automatic Adobe average, fixed and maximum methods use the selected creature’s own Hit Dice and Constitution; the first die is not maximized. Average rounds the complete total once. Add an explicit extra adjustment where needed. Setting a total once preserves the automatic method until a relevant input changes; Manual keeps a final total including bonuses. Current and temporary HP, death saves and spent dice remain unchanged. Class-specific companion scaling needs its separate review; use the final Manual total for those creatures. Save sheet to retain the setting.",
          "sheet",
          "Open character sheets"
        ],
        [
          "Restore HP and Hit Dice",
          "The original Heal and Comp Heal buttons open a recovery preview. Current HP returns to the selected character or creature’s final maximum, temporary HP clears and death saves reset. After a completed Long Rest, 2014 characters can recover half their total Hit Dice, rounded down (minimum one), with the largest dice selected first; 2024 restores all spent dice. You can change a legacy allocation or turn off Hit Dice recovery for HP-only recovery agreed at the table. Creature recovery uses that creature’s own dice and does not heal the character or another companion. Slots, conditions, feature/item counters and active form resources have their own controls. Apply recovery changes the opened sheet; Save sheet keeps it. Cancel leaves values unchanged.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Add a background detail",
          "Use the first-page Background Extra field or Background → Background detail for a short temple, specialty or former role. The detail stays with the selected background when you switch. It appears in both print styles and does not grant skills, languages or other features.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose a lifestyle",
          "In Background, choose one of the seven lifestyle suggestions or enter a custom description. Adobe Background & appearance and Extra background have the original dropdown and show the matching daily cost. Daily cost is guidance: it does not subtract coins. Custom descriptions are preserved; agree their cost with your DM. The sheet and its popups edit the same saved profile.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Use the original Tool row",
          "On the first Adobe page, enter a tool/check and its ability in parentheses, such as Thieves’ Tools (Dex). Prof and Exp record manual proficiency and expertise for that check. Existing tool training and class expertise are included once and cannot be unchecked here. Enter on the calculated bonus or Shared controls → Custom tool / ability check opens a compact ability picker and optional adjustment under Abilities & skills. Without an ability the total stays blank. The sheet and its popups save and print the same check. Legacy Bard half proficiency and Champion physical-check bonuses follow their actual class levels; revised Bard half proficiency applies only to skills.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Read paper equipment weights",
          "Each gear row shows unit weight and quantity. The subtotal below each paper column multiplies those values for that column, including continued equipment pages. A + after a subtotal means additional item rows have unknown weight; ? means there is no known subtotal. Weight Carried uses the same Inventory calculation and includes coins separately at 50 coins per pound. Unknown weights remain explicit. These readouts do not move gear or spend money. The selected optional 2014 variant adjusts Speed from the same carried-weight total. Open Equipment to correct an item’s weight or carried status.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Use magic-item row options",
          "On the Adobe magic-item page, use the arrow beside an item for its original row controls. Move up/down retains equipment effects. Insert empty item shifts into the first available blank below; a full table keeps all items. Clear leaves an empty row. Delete shifts later rows, stopping at a partly empty first-page boundary. Clear/Delete ask for confirmation and end that item’s equipped effects and attunement, while retaining the owned item, quantity and recorded uses in Inventory. Select an owned item to restore a reference; equip/attune it when appropriate. The same attunement limits apply as Inventory. Read full description opens its saved information. Save sheet at the top keeps changes. Copy to Adventuring Gear or Extra Equipment creates a paper reference with blank quantity, without adding another owned item or changing physical Inventory weight. The original Adobe column calculation counts a blank amount as one unit; enter 0 to exclude that paper row’s weight. Equipment layout enables the original three-row Attuned Magical Items footer on page 2; when enabled, its copy action appears here. Displaced owned gear stays in Extra Equipment. Footer references survive turning the layout off and can be cleared independently. Original catalogue/type and checkbox-visibility options are still being connected.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Type armor and weapon names",
          "In Adobe, type an armor, shield or weapon name directly into its original field, or choose a suggestion. Plate +1, Longsword +1, +1 Longsword and Longsword (+1) use the shared equipment engine. Existing owned gear is reused; a new recognized name adds and equips personal gear without spending coins or changing campaign stock. DM-configured item mechanics take priority. Weapon proficiency and ability controls update the same equipment settings as the shared editor. Unknown names stay highlighted until corrected; use shared Inventory or Combat controls for custom mechanics. Clearing a paper attack row keeps the owned item. Save sheet keeps these changes in the sheet and its popups.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Arrange paper attacks",
          "Use an arrow beside an Adobe attack to move it up/down, insert a blank or clear/delete its paper row. Delete shifts later paper rows; clear keeps the position empty. Both keep the actual gear and Combat references. A full attack table never drops a row to insert another. Show what affects this attack displays shared calculated values and notes. Copy to Adventuring Gear adds a recognized physical weapon to your personal Backpack without equipping it, spending coins or changing campaign stock; already-owned gear is reused without a duplicate. Spells and non-weapon actions cannot be copied as equipment. Save sheet retains the arrangement.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Arrange Limited Features",
          "Use the arrow beside a Limited Feature to move, insert, clear or delete its paper reference. There are eight rows on the first page and eight on More feats, magic items & resources; moving across that boundary keeps the same live counter. Clear/delete keeps the actual feature and spent counter in shared Combat. Restore automatic rows returns the current class/feat references to their normal order, without restoring uses. New features can fill unused automatic positions after a level change. Printing connected pages includes populated resource overflow together with action overflow once.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Track feature uses on paper",
          "In Adobe, editable Used fields under Limited Features change the same counters as Combat. Their maximum and recovery remain calculated from actual class/feat choices. These counters do not roll dice, heal HP, cast spells or spend slots. For features with related effects—Arcane Recovery, Wild Shape and Channel Divinity—use the arrow and shared controls to choose the relevant recovery, form or effect. Old spent counts are retained after a level reduction until you explicitly adjust them. Save sheet keeps the same values in the sheet and its popups.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose original paper icons",
          "In Adobe, click the character header icon, the Adventure Log icon or the organization symbol to open its artwork chooser. Class, faction and Adventure League season collections contain the original built-in icons. Preview a choice and Apply icon, or Cancel to keep your previous picture. You can also upload a private PNG/JPEG/WebP. Character and Log headers are independent; the Log choice is shared by its continuation pages. Include this icon when printing explicitly enables header artwork; original header controls otherwise remain nonprinting. Organization symbols reuse the same saved Background picture and print in the sheet and its popups. Appearance choices never grant class features or change campaign access. the shared editor Background → Organization symbol also opens these choosers. Save sheet retains changes.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Track item uses and charges",
          "Combat → Item uses & charges, or Adobe → Shared controls → Item uses & charges, opens the same private counters for supported owned items. Start by recording how much is currently remaining; existing items are never assumed full. A counter tracks one inventory row, so split copies into separate rows when needed. Use and Undo record expenditure; Used can also be edited on the paper sheet. Duration items use minutes in 0.1-minute rounds. Dawn on the paper opens eligible item recovery; the shared controls also offer item recovery after Short Rest or Long Rest. Enter the actual rolled or confirmed regain for partial recovery. These counters do not cast spells, resolve item effects, spend inventory or change HP/slots. Saved counters survive an item being removed; unavailable counters can be explicitly forgotten. Save sheet keeps changes. Both print styles include counters, with extra notes when all sixteen paper rows are occupied. Source-specific counters retain their own edition and recovery event. Whelm has two independent Dawn counters: Shock Wave and a shared use for Detect Evil and Good or Locate Object. Declare each remaining amount first; using one never spends the other. Item information retains the source DC and Action/Magic action. Actual powers still require holding the attuned weapon. Unsupported or computed item pools and automatic item spell effects remain under construction.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Track character Hit Dice",
          "Hit-die rows combine class levels that use the same die size. Used updates the saved counter and does not automatically roll or heal HP. the shared editor Combat → Actions & ammunition shows every pool. Recover hit dice after Long Rest lets a 2014 character divide recovery up to half their total dice, rounded down (minimum one); a 2024 character recovers all spent dice. Apply only after completing the rest at the table. HP, spell slots and feature uses have their own controls. Changing class order or reducing a level retains earlier spent counts until you explicitly edit or recover that pool. A fourth die size appears in the shared editor and complete print notes because the original paper has three rows.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Adobe armor and ability save DCs",
          "The Armor box shows the same armor, Dexterity, shield, magic and class bonuses as your character’s Armor Class. Type or choose armor and shield names to reuse owned gear or add recognized personal gear, as explained in Type armor and weapon names. Show 2nd DC switches the original layout to two ability save DCs. Choose each displayed ability separately; Shared controls → Actions & ammunition contains the second DC’s extra adjustment. These general ability DC references do not change the casting ability of Wizard, Cleric or other class spell profiles. Hide 2nd DC keeps its saved settings. Save sheet keeps changes and both print styles include the shown reference.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Adobe actions and ammunition",
          "Action, Bonus Action and Reaction each have twelve reminder rows across Character & combat and the overflow page. Use a row’s arrow to move, insert, delete or clear it; filled rows are never silently discarded during insertion. Shared controls → Actions & ammunition opens the same collapsed editor in the shared editor Combat. These reminders do not grant extra actions or spend feature uses. Ammunition names offer the original choices; enter remaining shots, click symbols to use or undo one, and Reload to load from what remains. Reload never creates ammunition. Inventory quantities are managed separately. Save sheet keeps the trackers; connected printing includes populated action overflow.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Companion statistics & natural attacks",
          "Selecting a creature fills its catalogue skills, saving throws, full traits, languages and natural attacks. These are 2014 stat-block references. To hit, damage and explicit save DCs use the same calculations in the shared editor, Adobe and print; fixed damage, such as an owl’s Talons, stays fixed. Use each attack’s arrow or expandable card for its conditions and special rules. Paper attack dropdowns arrange references; the creature’s attack-action count stays separate. Familiar action permissions follow the summoning feature. Keep custom changes in Attack notes / manual attacks; those notes survive another creature selection. Review printed conditional DCs when manually changing a creature’s statistics.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Adobe Wild Shape pages",
          "Choose Page → Wild Shape. Each card reads the existing Druid engine. Choosing a reference never spends uses or assumes that form. In 2024 the dropdowns edit your allowed known forms; in 2014 they only arrange paper references, and seeing a beast must still be confirmed in Wild Shape controls. More forms continues the list. Use Wild Shape controls under Companions to transform and choose equipment or temporary HP. Current HP is editable for the active form: 2014 uses separate beast HP, while 2024 uses your character’s HP. Return to normal form ends the form without refunding uses. Inactive references use merged equipment. Save sheet keeps changes.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Understand red setup markers",
          "A red ! marks a missing or invalid choice, such as a duplicate skill or language; a filled field may still need correction. The marker sits beside that field’s label. Hover it or focus it with the keyboard for the reason. Fix in the setup summary opens the owning section. Skilled training warnings belong to its granted choices on Feats, not Class Skill Proficiencies. Correcting a choice removes its marker; unrelated completed fields stay unmarked.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Character basics and training",
          "The Origins & class choices popup → Rules & character contains language choices, including standard, extra race and eligible background languages. Additional learned languages offers grouped standard, rare and setting/dialect choices, including Abyssal. Choose a language and Add language after a feature, training or DM approval grants it; Remove only removes a learned entry. Custom languages & saved text preserves existing text. The 2024 Rogue also has one additional language from Thieves’ Cant, including Rare table options. Fixed class languages still appear automatically. Class Skill Proficiencies and Race Skill Proficiencies contain the remaining training and race traits. Race size is no longer an editable choice here; an existing saved size is retained.",
          "sheet",
          "Open character sheet"
        ]
      ]
    },
    {
      "title": "Class features and resource reference",
      "entries": [
        [
          "Paladin auras",
          "From Paladin 6, Abilities & Skills → Saving throws applies your own Aura of Protection once using current Charisma, minimum +1. Range becomes 30 ft at Paladin 18. Canonical Unconscious disables it in both editions; 2024 also disables it for Incapacitated and the named conditions that imply it. Use the checkbox for other table restrictions. Own Aura of Courage is explained from Paladin 10; conditions and allies are not edited automatically. Other Paladins’ protection bonuses do not stack.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Druid Beast Spells",
          "From actual Druid 18, Spells labels each selected spell’s Wild Shape component status. Open Companions → active form → Review spells & component requirements to go there. Revised Druids can use ordinary materials but not costly or consumed ones. Legacy Druids at 18–19 can provide no Material components; at 20, Archdruid ignores Verbal, Somatic and ordinary unconsumed materials for Druid spells in normal or Beast form. Other classes do not gain the legacy waiver. Unverified materials, optional consumption and subclass exceptions show a source check. Spell information, actions and print include the same reminder; preparation, slots and concentration still apply.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Barbarian Rage",
          "Combat → Feature resources tracks Rage uses at your actual Barbarian level. Spend 1 Rage use records the resource; Undo corrects a mistaken spend. It does not turn every attack or resistance into a permanent bonus. Expand Rage benefits & duration for your edition’s Strength attacks, Rage Damage, resistances, spell restrictions and ending conditions. In 2014 Long Rest restores uses and Barbarian 20 has unlimited uses. In 2024 Short Rest restores one and Long Rest all; from Barbarian 15, the separate Initiative button optionally restores all expended uses once per Long Rest. Ordinary Initiative reset does not spend this optional recovery. Save after changing uses; the character sheet and print show them.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Legacy Ranger favored terrain",
          "In 2014 rules, Choose Feature → Natural Explorer offers Natural Explorer terrain choices: one at Ranger 1, two at 6 and three at 10. Choose distinct terrains. Lowering class levels retains extra choices as inactive; a setup notice explains this without marking a valid current choice as missing. the character sheet and print retain the selected names. Related Intelligence/Wisdom checks double proficiency only when you are proficient; Expertise is already doubled. Travel benefits require at least an hour in favored terrain: difficult terrain does not slow the group, you avoid becoming lost except magically, stay alert during other tasks, find twice as much food, and learn extra tracking details; traveling alone permits stealth at normal pace. These situational benefits are reminders, not permanent skill bonuses. 2024 Ranger does not gain this legacy feature.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Monk Martial Arts",
          "Unarmed Strike and base Monk weapons use your actual Monk level’s Martial Arts die when better than their normal damage. Automatic ability uses the better Strength/Dexterity modifier, while explicit attack choices are retained. Wear no armor, wield no shield and ready only Monk weapons to gain the benefit. the character sheet explains any blocked condition. The 2014 Bonus Action strike follows an Attack action with an Unarmed Strike or Monk weapon; the 2024 Bonus Action strike has no Attack-action prerequisite and shows both Grapple/Shove DCs. One Bonus Action cannot also be spent on Flurry. Kensei, Dedicated Weapon and racial natural-weapon exceptions need their own source rules. Save your attack choices; the calculated benefits appear in print.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Cleric Divine Intervention",
          "From Cleric 10, Combat → Divine Intervention tracks your edition’s feature. In 2024 choose a Cleric spell through level 5 (not Reaction); read its information and confirm the Magic action before casting. No slot, preparation or Material components are needed. Cleric 20 also permits Wish: enter your rolled 2d4 total to count the required Long Rests for the whole feature. In 2014 enter your percentile roll; Cleric 20 succeeds automatically. Failure recharges on Long Rest, success after 7 campaign days. Record each completed campaign day explicitly. Save keeps the result; the character sheet and print show recovery. Effects and Wish consequences remain table decisions.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Channel Divinity",
          "Combat tracks Cleric and Paladin Channel Divinity. Choose an effect, then Use selected effect; Undo reverses a mistaken use. In 2014, multiclass Cleric/Paladin share one pool; Short or Long Rest restores it. In 2024, each class has a separate pool; Short Rest restores one use per pool and Long Rest all. The selected effect shows its class-based DC/formula. Legacy Divine Sense has a separate Charisma-based pool. Read the selected subclass effect for its supported controls and table instructions.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Wizard Arcane Recovery",
          "Combat → Arcane Recovery lets you choose expended spell slots after a Short Rest. Their combined levels cannot exceed half your actual Wizard level, rounded up; no slot can be level 6 or higher. Recover selected slots applies the whole choice and consumes one activation, even below the budget. Save retains both changes. Revised Wizards recharge on Long Rest; legacy Wizards use New day only when the next in-game day begins.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Paladin healing pool",
          "Combat tracks Lay on Hands: five healing points per actual Paladin level. Choose the amount, then Spend points or Undo points. A Long Rest restores the pool. Apply healing or condition removal to the recipient separately. The expandable options show edition-specific five-point cures and 2024 Restoring Touch from Paladin 14.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Ranger features",
          "In 2024, Combat tracks free Hunter’s Mark castings separately from spell slots, plus Wisdom-based Tireless and Nature’s Veil uses. A Long Rest restores them. Roll Tireless and update Temporary HP yourself; its minimum applies to the final total. Track Exhaustion and Invisibility separately. Hunter’s Mark is extra damage on a marked hit, not its own attack roll; Foe Slayer updates its die at Ranger 20. Senses distinguishes revised Blindsight from legacy conditional awareness. Legacy Foe Slayer has a once-per-own-turn counter.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Extra Attack and multiclassing",
          "Combat and the character sheet show attacks per normal Attack action on your turn. The highest class or compatible subclass allowance applies; multiclass sources do not stack. Warlock pact-weapon attacks are labelled separately. Roll each attack separately. Loading, Net and limited actions can impose restrictions; bonus-action attacks, spell effects, Opportunity Attacks and Readied attacks outside your turn are separate. Print uses the same allowance.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Sheet settings · sources, Auto / Manual and reset",
          "Open Sheet settings beside Manage pages, or Show extra features → Sheet settings. Source Material filters new catalogue choices and preserves already selected records. Auto / Manual has separate checkboxes for attacks, background, class, feat and race. Checked means Manual: supported source effects for that area stop being calculated. Review the HP, AC, movement and ability preview before Apply; record agreed manual scores, training and modifiers yourself. Manual attacks accept your own name, to-hit and damage text. Manual Class also gives editable class-feature text, sixteen feature counters and manual maximum HP. Source selections, spent automatic uses and your manual rows remain stored; restore Automatic to rebuild supported effects from the current selections. Manual feature counters are a separate ledger, not automatic resource spending. Reset whole sheet clears the sheet fields, names, levels, notes, pictures, layout and equipped/attuned choices after typing RESET and a second confirmation. Campaign inventory ownership, DM notes, sharing and DM-controlled advancement allowances/spending stay in place. Choose whether source filters also reset. Save sheet is required to persist settings or a reset. Delete page still retains its contents.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Sorcery Points and Metamagic",
          "Choose your Metamagic in the class choices popup. Combat tracks class Sorcery Points, spends the chosen option’s cost, and restores points using your edition’s rest rules. Legacy Twinned Spell asks for the spell level. Apply temporary spell modifications at the table. Keep separate feat-granted points and any unsupported conversion at the table rather than spending this pool twice. Save to keep choices and spending.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Track Bardic Inspiration",
          "Combat shows your current inspiration die and Charisma-based use limit. Give inspiration spends one use; Undo reverses it. Font at Bard 5 adds Short Rest recovery. In 2024 you can also choose an available spell slot and restore one use, spending that slot. At high levels, Initiative recovery follows your edition’s Superior Inspiration rule. Save to keep counts and slot spending.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Track Fighter features",
          "Combat shows Second Wind, Action Surge and Indomitable when unlocked by Fighter levels. Use or Undo changes their saved counts. In 2024, Tactical Mind success spends the same Second Wind pool, and a Short Rest regains only one Second Wind use. Indomitable shows its current reroll bonus. Resolve rolls and healing at the table; save the sheet after use.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Track Monk points",
          "Combat shows your shared Ki or Focus pool from Monk level 2. Spend the selected feature’s cost one point at a time; Undo reverses a spend. Short or Long Rest restores points. From Monk 14, Reroll failed save spends one point from the same pool. the character sheet and print show remaining points and your feature save DC. Save to keep changes.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose Druid Elemental Fury",
          "At actual Druid level 7 under 2024 rules, choose Elemental Fury in the class choices popup. Potent Spellcasting adds current Wisdom to damaging Druid cantrips; Guidance and other ability-check dice do not gain damage. At Druid 15, cantrip ranges of at least 10 feet increase by 300 feet. Your Warlock or Wizard copy of the same spell keeps its own bonuses. Primal Strike instead shows an optional once-on-your-own-turn elemental hit reminder on Combat, qualifying weapon actions and Beast-form Wild Shape cards. Choose the damage type when the hit happens and resolve that conditional damage at the table. Save to retain the choice.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose a Cleric or Druid order",
          "Under 2024 rules, choose Divine Order or Primal Order in the class choices popup. Protector and Warden add their weapon/armor training. Thaumaturge and Magician add the Wisdom check bonus automatically and increase your class cantrip allowance; choose that extra cantrip on Spells. the character sheet and print show your chosen order. Under 2024 rules, Druidic also grants Speak with Animals: Generate the Druid spell sheet to include it as Always prepared, additional to the normal allowance. The 2014 Druidic feature grants the language without this spell.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose Warlock invocations",
          "Select Eldritch Invocations in the class choices popup. Passive choices update Senses, skills and Invocation effects. Under 2024 rules, choose the known Warlock cantrip enhanced by each Agonizing Blast or Eldritch Spear in the fields below the invocation list; attacks, spell range and print use those values. Their 2014 versions enhance Eldritch Blast automatically. If you know a spell from multiple classes, the attack picker labels each casting source.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Check class training",
          "Choose Fighting Styles with Choose Feature or Feats; both share the same allowance. Open Abilities & Skills for class Expertise and Weapon Mastery when unlocked. Weapon Master feat entries link to their weapon choices. the character sheet flags missing choices. Bard level 2 applies Jack of All Trades automatically to untrained skills; its 2014 version also applies to initiative. Rogue levels add Thieves’ Cant and Druid levels add Druidic to the character sheet languages automatically. Slippery Mind at Rogue 15 and all-save training at Monk 14 update saving throws automatically; the Monk bonus also appears for death saves. Save the sheet to keep choices; optional feature reminders explain manual Expertise circles.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Choose Cleric Blessed Strikes",
          "At actual 2024 Cleric 7, Choose Feature → Blessed Strikes offers Potent Spellcasting or Divine Strike. Potent adds current Wisdom to damaging Cleric cantrips, keeping other classes’ copies separate. At Cleric 14, Combat → Blessed Strikes → Grant temporary HP offers twice current Wisdom after a Cleric cantrip damages a creature. Choose the cantrip, confirm damage, and select yourself or another creature within 60 ft. Self records temporary HP only, with explicit keep/replace choices; save to retain changes. Another recipient shows instructions without editing their private sheet. Divine Strike instead adds a conditional once-per-own-turn weapon-hit reminder: 1d8 Necrotic or Radiant, 2d8 at Cleric 14. Resolve the rider at the table. Do not stack either choice with an older subclass version.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Create Druid spell slots",
          "Combat → Wild Shape → Create a spell slot with Wild Shape offers Wild Resurgence from actual 2024 Druid 5: spend one use for one extra level 1 slot. Nature Magician at Druid 20 converts 1–4 uses into one level 2/4/6/8 slot. These features have separate once-per-Long-Rest limits and take no action. Ordinary slots may already be full. View created slots in Spells opens their separate pool; Use records a cast, and Undo corrects that slot record without undoing other feature effects. The agreed table rule makes these extra slots expire at Long Rest. Short Rest and next-turn controls retain them. Created slots can also pay Wild Companion, own-turn Wild Resurgence recovery and Font of Inspiration; eligible spent slots can be selected in Arcane Recovery within its budget. Save after changes; print and optional the character sheet slots include the extra pool.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Regain Druid Wild Shape",
          "From actual 2024 Druid level 5, Combat → Wild Shape → Regain Wild Shape with a spell slot offers Wild Resurgence. Your Wild Shape pool must be empty. Choose an available ordinary or Pact Magic slot and confirm this is your own turn. Spend slot regains exactly one Wild Shape use, takes no action and does not cast a spell. This is limited to once per own turn. Start my next turn only resets that limit; it restores no uses or slots. Save the sheet to keep the payment and regained use. Short Rest does not clear the recorded turn limit; Long Rest does. This control does not create spell slots or implement Nature Magician.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Summon a Druid Wild Companion",
          "From 2024 Druid level 2, Combat → Summon familiar in Companions opens the dedicated card. Choose a CR 0 Beast and one Wild Shape use or spell slot as payment; no Material components are needed. The familiar is Fey and uses its own creature statistics. If you already have a familiar, confirm that this casting changes its form; existing manual cards remain as records. Track familiar HP separately. At 0 HP it disappears. Send to pocket dimension and Bring familiar back preserve HP and use no new casting payment; permanent dismissal requires another casting. Combat’s Long rest: feature uses, Spells’ Long rest restore and the catalogue Long Rest action expire it. It cannot attack; telepathy, senses and touch-spell delivery reminders appear on the card. Save to retain the familiar and spending.",
          "sheet",
          "Open character sheet"
        ],
        [
          "Artificer tools and features",
          "Choose the Artificer rulebook in the class choices popup: Tasha’s legacy or revised Eberron (2024 core rules). Existing characters keep Tasha’s. Starting Artificers choose an artisan tool there. Abilities & Skills calculates proficient tool checks using the ability called for by the DM, with Tool Expertise from Tasha’s Artificer level 6; revised Eberron does not grant this expertise. Combat tracks Flash of Genius from level 7, including Use, Undo and source-specific rest recovery. Eberron adds Mending and fixed prepared-spell counts. Inventory shows 4, 5 and 6 attunement slots at Artificer levels 10, 14 and 18. Class reference lists unlocked features and lets you pin their names or descriptions to the character sheet.",
          "sheet",
          "Open your sheet"
        ]
      ]
    }
  ]
},
  dm:{title:'Dungeon Master guide',intro:'Create a campaign, invite your table and control its rules, items and characters.',steps:[
   ['Find your DM section','DM Workspace keeps preparation separate from player reading in Journal. On a phone or narrow window, use the DM Workspace section dropdown to switch between World, Maps, NPCs, Chapters and Party & Loot. On desktop, use the side menu. World has one Category dropdown with entry counts; combine it with search, player visibility and Show archived. Switching sections still protects unsaved edits.','dm','Open DM Workspace'],

   ['Create or join','With global DM access you can use New Campaign on the dashboard. Creating a campaign makes you its owner. To join another DM’s campaign, accept an invitation; your membership there determines whether you manage it.','create','New Campaign'],
   ['Invite your players','Open a campaign, then Campaign settings → Members. Invite account emails as players or campaign DMs. Global account roles and campaign roles are separate.','dm-settings','Campaign settings'],
   ['Choose your campaign colours','Campaign settings → Campaign appearance → Change appearance offers Classic, Ocean, Forest and Horror presets. Choose Buttons, Page background and Accent with colour pickers or six-digit hex values. Preview changes only your screen; Cancel restores the saved look. Save appearance shares it with everyone viewing this campaign. Text and hover shades adjust automatically for readability, content panels stay light and original character paper stays white. Reset to Classic still needs saving. The dashboard and other campaigns keep their own colours.','dm-settings','Campaign appearance'],
   ['Choose the available rules','In Campaign settings, choose 2014, 2024 or both. Disallowed catalogue choices are hidden. Edit or remove campaign feats, create custom feats, or reset standard availability. Existing character choices are preserved.','dm-settings','Campaign rules'],
   ['Prepare campaign items','Library → Items contains campaign copies. Expand DM tools for rarity shortcuts, quick controls and Add from root catalogue; collapse or hide them when browsing. Set visibility, claim mode and limited or unlimited stock. Imported items keep available catalogue illustrations in Library and owned Inventory. If an illustration is unavailable, its item and equipment controls remain usable. Highlight marks items for easy reference without changing ownership. Refresh Items checks the latest campaign items, loot, saved items and stock after changes from another session. Removing an item preserves already owned gear.','library','Campaign Library'],
   ['AI Lookup · open-book icon','Use the book beside the sheet’s zoom/printer controls, Show extra features → Table tools → AI Lookup, or a book in a class, background, spell, feat, subclass or item window. A specific reference fills its name, edition and source automatically; the page book allows a manual rule or feature lookup. Review the exact name, edition and sourcebook, then choose Search with Gemini for a brief web-grounded explanation and links. Results are AI-generated, may be wrong and are not official book text; check your sourcebook. Searches are sent to Google, cost API usage and are not saved to campaign records.','library','Browse items'],
   ['Review characters and loot','DM Workspace → Party & Loot lists campaign characters and their saved/looted items. You can open sheets, assign or unloot items and grant bonus advancement to specific characters. Players manage equipment status in their own Active Gear.','dm-party','Characters & items'],
   ['Write and release World posts','DM Workspace → World is for preparation; Journal → World is for reading. On a phone, opening a post shows its editor; Back to World posts restores the list, search and scroll without discarding your draft. Continue editing resumes it. Save draft keeps changes; leaving the workspace still warns about unsaved edits. Write the description, add an illustration and choose Post layout: Illustration right, Illustration left, Panorama or Classic article. Preview, Save draft, then Publish changes. From a Journal article, Edit post opens that exact draft; Back to World restores your filtered list. Canceling the unsaved-changes warning keeps your draft and reading position. The saved text and selected image are released together. Publishing also prepares a smaller image for overview cards; opening the post shows the larger illustration. Older posts keep working; publish again to refresh their overview images; later drafts and DM notes stay private. Unpublish beside Save draft ends player access and keeps your draft.','dm-world','Prepare World posts'],
   ['Import SRD creatures','DM Workspace → Creatures & NPCs → Import SRD creature opens the searchable catalogue. Filter by name or edition. Open as draft lets you edit one creature before Save draft; Import selected saves private campaign copies and keeps your current draft. Neither action publishes to players. If the catalogue cannot load, choose Import SRD creature again to retry.','dm-creatures','Import creatures'],
   ['Publish known NPCs','Creatures & NPCs has Story NPCs and optional combat preparation. Use Save draft, then Publish changes to release the player description and selected illustration. Edit NPC from Journal opens that exact record; Back to NPCs restores your filtered list. Canceling the unsaved-changes warning keeps your draft and reading position. Unpublish beside Save draft hides the shared version and keeps your preparation. Motives, secrets and combat statistics stay private. A creature or encounter does not reveal itself automatically.','dm-creatures','Prepare NPCs'],
   ['Build your campaign maps','DM Workspace → Maps keeps a separate private draft for each map. Use Add map, give it a name and upload its image. Organise maps lets you move the selected map earlier/later or drag its name. Make main map chooses the published map that opens first. Organisation changes save immediately; map content still needs Publish changes. Players see only published maps. When a fast overview is available, zoom in to load the original map detail. Draw a road marks an existing road or trail with a solid line; Mark party route traces the group’s travels with a dashed line. Add 2–256 points, then Finish route. Routes can cross or revisit a place. Continue route adds more journey points; Adjust route points lets you move or remove individual points. Each route has its own name, description and reveal choice. Keep it in the draft and publish to share. Point markers have five styles: Location, City, Castle, Landmark and Point of interest. For a named region, draw 3–256 boundary corners, then Finish boundary. If edges cross, the editor highlights the two lines and numbers their corners. Adjust a corner lets you move or remove one point while keeping the rest of the outline. The last corner connects back to corner 1. Area colour and Transparency preview each region’s appearance on the map; 0% transparency is solid and 100% leaves only the outline. Keep the place and publish to share the new appearance. If you try to save before finishing, the highlighted Finish boundary button shows your next step. Keep place in draft, Save draft and Publish changes. Only revealed places appear for players; linked World posts must be published separately. Publication errors identify the failed step. If publication succeeded but places could not reload, choose Refresh; you do not need to publish again. If a saved draft is behind its publication, use Review publication changes. Review the differences, keep a draft backup if needed and choose Keep my draft for review. Check the preserved draft and explicitly Publish changes. A newer saved private draft is protected; close the review and Refresh to load it. The visible DM map actions offer Reveal all pins, Copy pins, Clone map and Delete map. Reveal all pins marks every hidden place, region and route on this map in the private draft; confirm, review and Publish changes to share them. Select a pin to use Copy pin to another map from its details. Copies are private with copied places hidden until revealed and published. Copy without pictures or choose a clone replacement background to rescue places from an unreadable map. Repair checks each protected picture and reports whether it was already readable, repaired, rebuilt or could not be repaired. A rebuilt picture is staged in your private draft; review and Publish changes to share it. A healthy picture needs no changes. Permission errors require the current Firestore rules.','dm-map','Prepare maps'],
   ['Moderate shared player recaps','Open Journal → Recaps and read a player recap. Edit shared recap changes only the version the campaign reads and keeps the original author’s attribution. Remove from Journal asks for confirmation and removes only that shared copy. Private character notes and author drafts remain untouched; the author can choose to share again later.','campaign-journal','Review Recaps'],
   ['Prepare chapters and recaps','Mark the chapter Completed, then use Publish to players beside Save draft. It saves current changes and publishes the title, summary, introduction, recap, illustration and caption together. Unpublish hides the player version and keeps your draft. Everything in Private chapter preparation stays private. Completing or publishing a chapter does not level characters; milestone approval and character-sheet level choices are separate. Journal is where players read published records.','dm-chapters','Prepare chapters'],
   ['Delete campaign content','More options offers Delete entry for saved World posts, NPCs, creatures and chapters; encounters and One Shots have it in their editor actions. Review the confirmation: related campaign entries and player records are kept. In your own saved recap, Delete recap removes its draft and shared copy; Remove from Journal moderates another author’s shared copy without touching their private original. Delete custom feat in Campaign settings also removes its automatic bonuses; hide availability instead to preserve existing benefits. Archive/Restore remains available when you want to keep an entry.'],
   ['Run a One Shot','DM Workspace → One Shots holds the adventure introduction, session settings and Private preparation. Save, approve the host, invite campaign members and assign sheets. Participants accept through My One Shots. Hosts run only this adventure’s encounters; campaign secrets and characters stay separate. Archive keeps records for later recovery.','dm-one-shots','Prepare One Shots'],
   ['Reuse your preparation','Library → Reusable content holds saved creature and NPC templates. Create campaign draft makes an independent copy. Edit and save it before deliberately publishing a Story NPC. Spells remain in character sheets.','library-reusable','Reusable content'],
   ['Remove a campaign from the app','The campaign owner can remove their campaign at the bottom of Campaign settings; admins can remove campaigns from their management view. The confirmation ends access and retains records for recovery. It does not permanently erase campaign data.','dm-settings','Campaign settings'],
   ['Keep table records','You can use character sheets, Story and Notes like a player when your campaign membership permits it. Use Print to prepare readable sheets for the table. Save edits before leaving.','sheet','Character sheets']
  ]},
  admin:{title:'Admin guide',intro:'Manage website accounts and global content while keeping campaign control with campaign owners and DMs.',steps:[
   ['Manage website accounts','Use Admin for the cross-campaign user list and global account roles. Wait for the accounts to load; if loading fails, choose Retry loading accounts. Global DM access allows campaign creation, while membership controls access inside each campaign.','admin','Admin'],
   ['Review DM applications','In Admin, review requests for global DM access and approve, reject or revoke as appropriate. This does not assign the user as DM in every campaign.','admin','DM access requests'],
   ['Maintain global items','Open the global catalogue from Admin to maintain root items. Campaign DMs work with campaign copies; changing a global record does not replace their campaign management.','admin','Global catalogue'],
   ['AI Lookup · open-book icon','Use the book beside the sheet’s zoom/printer controls, Show extra features → Table tools → AI Lookup, or a book in a class, background, spell, feat, subclass or item window. A specific reference fills its name, edition and source automatically; the page book allows a manual rule or feature lookup. Review the exact name, edition and sourcebook, then choose Search with Gemini for a brief web-grounded explanation and links. Results are AI-generated, may be wrong and are not official book text; check your sourcebook. Searches are sent to Google, cost API usage and are not saved to campaign records.','library','Browse items'],
   ['Create or join a campaign','Admin accounts can create campaigns. In another person’s campaign, your membership determines campaign management rights; use the campaign’s own DM Tools when permitted.','create','New Campaign'],
   ['Understand the player experience','Players accept invitations, create a character in the Adobe sheet, complete its class and training choices, manage gear and save sheets. Open the Player guide below for the complete path.','player-guide','Player guide']
  ]}
 };
 function accountRole(){return isAdmin()?'admin':isDM()?'dm':'player';}
 function role(){return activeCampaign&&document.getElementById('mainApp')?.style.display!=='none'?(canManageCampaign()?'dm':'player'):accountRole();}
 function roles(){return isAdmin()?['player','dm','admin']:isDM()||canManageCampaign()?['player','dm']:['player'];}
 function closeGuide(){const dialog=document.getElementById('siteGuideDialog');if(!dialog)return;if(dialog.open)dialog.close();dialog.remove();returnFocus?.focus?.();}
 /** Recheck live permissions before taking a guide shortcut into an existing editor. */
 function navigate(action){
  if(!currentUser)return;
  if(action==='player-guide'){closeGuide();openGuide('player');return;}
  closeGuide();
  if(action==='create'){if(isDM())openCampaignModal();else{showCampaignSelector();document.getElementById('dmApplicationPanel')?.scrollIntoView?.({block:'center'});}return;}
  if(action==='admin'){if(isAdmin())openAdminView();return;}
  const dmRoutes=['dm','dm-settings','dm-world','dm-map','dm-creatures','dm-chapters','dm-party','dm-one-shots'],memberRoutes=['player','sheet','library','library-reusable','campaign-journal','campaign-information','campaign-map','player-adventures'];
  if(activeCampaign&&(dmRoutes.includes(action)||memberRoutes.includes(action))){if(dmRoutes.includes(action)&&!canManageCampaign())return;if(['player','sheet','player-adventures'].includes(action)&&!canUseCharacters())return;showTab(action==='sheet'?'character-sheet':action);return;}
  showCampaignSelector();const target=action==='application'?'dmApplicationPanel':action==='invitations'?'dashboardInviteSection':'campaignSelectorList';document.getElementById(target)?.scrollIntoView?.({block:'center'});
 }
 const guideAction=(action,label)=>action&&label?'<button type="button" data-guide-action="'+action+'">'+label+'</button>':'';
 function openGuide(requested=role()){
  if(!currentUser)return;hide();const allowed=roles(),r=allowed.includes(requested)?requested:role();const old=document.getElementById('siteGuideDialog');if(old){if(old.open)old.close();old.remove();}else returnFocus=document.activeElement;
  const g=guides[r],dialog=document.createElement('dialog');dialog.id='siteGuideDialog';dialog.className='vault-help-dialog';dialog.dataset.guideRole=r;dialog.setAttribute('aria-labelledby','siteGuideTitle');
  dialog.innerHTML='<header><div><small>GET STARTED · CAMPAIGNATLAS</small><h2 id="siteGuideTitle">'+g.title+'</h2><p>'+g.intro+'</p></div><button type="button" data-guide-close aria-label="Close guide">×</button></header><nav aria-label="Choose a guide">'+allowed.map(k=>'<button type="button" data-guide-role="'+k+'" aria-pressed="'+(k===r)+'">'+guides[k].title+'</button>').join('')+'</nav><ol>'+g.steps.map(([title,text,action,label])=>'<li><h3>'+title+'</h3><p>'+text+'</p>'+guideAction(action,label)+'</li>').join('')+'</ol>'+(g.references||[]).map(group=>'<section class="vault-guide-reference" aria-label="'+group.title+'"><h3>'+group.title+'</h3>'+group.entries.map(([title,text,action,label])=>'<details><summary>'+title+'</summary><p>'+text+'</p>'+guideAction(action,label)+'</details>').join('')+'</section>').join('')+'<footer><p>You can always reopen it with Guide in the header. The small ? buttons explain fields as you go.</p><button type="button" class="btn-primary" data-guide-close>Done</button></footer>';
  document.body.appendChild(dialog);dialog.querySelectorAll('[data-guide-role]').forEach(b=>b.onclick=()=>{openGuide(b.dataset.guideRole);});dialog.querySelectorAll('[data-guide-action]').forEach(b=>b.onclick=()=>navigate(b.dataset.guideAction));dialog.querySelectorAll('[data-guide-close]').forEach(b=>b.onclick=closeGuide);dialog.addEventListener('cancel',event=>{event.preventDefault();closeGuide();});dialog.addEventListener('click',event=>{if(event.target===dialog)closeGuide();});dialog.showModal();
 }
 // Guides are opt-in: keep contextual hints and the header Guide button, but never show a modal on login.
 function onLogin(){refresh();const button=document.getElementById('siteGuideButton');if(button)button.hidden=!currentUser;}
 function onLogout(){hide();const d=document.getElementById('siteGuideDialog');if(d){if(d.open)d.close();d.remove();}const b=document.getElementById('siteGuideButton');if(b)b.hidden=true;}
 /** Install one tooltip, one Guide button and observation of dynamically rendered forms. */
 function init(){
  if(tip)return;tip=document.createElement('div');tip.id='vaultContextHelp';tip.className='vault-context-help';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.appendChild(tip);tip.addEventListener('pointerenter',()=>clearTimeout(hideTimer));tip.addEventListener('pointerleave',()=>{if(!pinned)hideTimer=setTimeout(hide,200);});
  const button=document.createElement('button');button.id='siteGuideButton';button.type='button';button.className='toolbar-btn';button.textContent='? Guide';button.hidden=!currentUser;button.onclick=()=>openGuide();document.getElementById('logoutButton')?.before(button);
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&active){event.preventDefault();event.stopImmediatePropagation();hide();}},true);
  document.addEventListener('pointerdown',event=>{if(active&&!event.target.closest('.vault-help-badge,#vaultContextHelp'))hide();});window.addEventListener('resize',position);window.addEventListener('scroll',position,true);window.addEventListener('beforeprint',hide);
  if(typeof MutationObserver!=='undefined'){observer=new MutationObserver(records=>{if(!records.some(r=>r.type==='attributes'?!r.target.closest('.vault-help-badge,#vaultContextHelp,.vault-help-dialog,#siteGuideButton'):[...r.addedNodes].some(n=>n.nodeType===1&&!n.matches('.vault-help-badge,#vaultContextHelp,.vault-help-dialog'))))return;clearTimeout(refreshTimer);refreshTimer=setTimeout(refresh,30);});observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['style','hidden']});}
  refresh();
 }
 return{init,refresh,explain,openGuide,closeGuide,onLogin,onLogout,role,roles,hide};
})();
