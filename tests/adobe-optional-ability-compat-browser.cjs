'use strict';
const assert=require('node:assert/strict'),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const {page,errors}=await require('./adobe-browser-fixture.cjs')(browser,{adobeOnly:true});
 // An already-open tab can fetch new lazy tools after deployment while retaining
 // the previous core contract: neither normalized build nor totals has HoS.
 await page.evaluate(async()=>{
  const normalize=CharacterSheetModel.normalize,derive=CharacterSheetModel.derive;
  CharacterSheetModel.normalize=raw=>{const data=normalize(raw);delete data.build.optionalAbility;return data;};
  CharacterSheetModel.derive=(...args)=>{const derived=derive(...args);delete derived.optionalAbility;return derived;};
  auditSeed('player');testSheetDocs['campaigns/a/characters/c1']={...characters[0]};await openCharacterSheet('c1');
 });
 const host=page.locator('#sheetAdobeView'),paper=host.locator('[data-continuous-page="page-1"]'),field=id=>paper.locator('[data-pdf-field="'+id+'"]');
 await page.evaluate(()=>CharacterAdobeView.ready());assert.doesNotMatch(await host.locator('#adobeStatus').textContent(),/Cannot read properties/);assert.deepEqual(errors,[]);
 await field('Str').waitFor({state:'visible'});assert.equal(await field('HoS').isVisible(),false);assert.equal(await paper.locator('.adobe-optional-art').count(),0);
 await field('Str').click();const dialog=page.locator('#adobeAbilityDialog');await dialog.locator('[data-ability-step="optional"]').click();
 assert.match(await dialog.locator('[data-ability-optional-unavailable]').textContent(),/save.*reload/i);assert.equal(await dialog.locator('[data-ability-optional-type]').count(),0);assert.equal(await dialog.locator('[data-ability-apply]').isDisabled(),true);
 await dialog.locator('[data-ability-step="scores"]').click();await dialog.locator('[data-ability-mode]').selectOption('total');await dialog.locator('[data-ability-path="abilities.str"]').fill('16');await dialog.locator('[data-ability-apply]').click();assert.equal(await field('Str').inputValue(),'16');
 await page.locator('#sheetSave').click();await page.waitForFunction(()=>!sheetSession.saving&&!sheetSession.dirty);await page.evaluate(async()=>{closeCharacterSheet(true);await openCharacterSheet('c1')});assert.equal(await field('Str').inputValue(),'16');assert.equal(await field('HoS').isVisible(),false);assert.deepEqual(errors,[]);
 console.log('PASS new lazy Adobe tools with previous-core optional ability contract: sheet opens, safe reload guidance, ordinary edits/save/reopen');
}finally{await browser.close()}})().catch(error=>{console.error(error);process.exitCode=1});
