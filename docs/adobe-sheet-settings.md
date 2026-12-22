# Adobe sheet settings · v166

22 December 2026. Implements the five concrete differences recorded in the [second video review](adobe-video-rereview-2026-12-16.md). The original videos demonstrate the presence and options of the cancelled dialogs; their unseen Apply branches remain outside strict source certification.

## Player controls

- **Class & level:** each class has an optional Display name. Combined display text can replace the composed label, and the separator is editable. Blank names restore the automatic label. Class IDs, subclass activation, actual class levels and spell/resource rules keep their meaning. Labels persist privately and print.
- **Organization:** browse five faction suggestions or type a custom name. This changes neither the separately selected organization symbol nor the organization notes. No automatic name-to-symbol behavior is inferred from the video.
- **Sheet settings:** available beside Manage pages on desktop/mobile and in Special features. All settings use an isolated draft with Apply/Cancel, guarded against character/account/campaign changes. Normal Save sheet persists changes.

## Source Material

Include/exclude sourcebooks and individual records in eleven categories: classes/subclasses, races/species, backgrounds, background features, feats, weapons, armor/shields, ammunition, gear/tools, spells and creatures. Class records use canonical class IDs across compatible versions and show the character’s current edition first. Other records keep their catalogue IDs. Entries are searchable and paginated; sourcebooks stay in a disclosure. Restore all includes the available catalogue again.

These preferences filter **new choices** within existing campaign permissions. Saved selections, spells, feat definitions, ongoing effects and spent uses remain stored and mechanically available. Filtering is separate from changing rules edition or importing a different source package. Existing selected class/subclass/origin choices remain visible when their source is excluded. Generic stock/reference equipment follows its catalogue metadata; older records without a book remain explicitly `Unspecified` rather than acquiring an invented book citation. Already owned items remain selectable independently of the new-equipment catalogue filter.

No uploaded Acrobat/JavaScript executes. Library ownership, catalogue definitions and campaign permission rules are unchanged. The source's regeneration/reset of fields after changing source inclusion is not copied without a demonstrated acceptance case.

## Auto / Manual

Five independent checkboxes use **checked = Manual**. Their meaning is explicit in the dialog and preview:

| Area | Manual behavior |
| --- | --- |
| Attacks | Copies the current five paper rows to editable name, to-hit, damage, type, range and note fields. No weapon recognition or automatic hit/damage update runs for those rows. Generated attacks are available again on restoring Automatic |
| Background | Suspends selected-background automatic training, starting ability bonuses and its feat grant; the underlying selection and narrative text are retained |
| Class | Suspends class/subclass automatic mechanics and progression. Copies the current maximum HP, class-feature reminder text and sixteen feature counters to manual fields. The manual maximum is a final total; current HP is not healed |
| Feat | Suspends selected and Origin-feat effects, including the early revised Tough/Alert/Skilled effects; stored selections and spent uses are retained |
| Race | Suspends racial/species grants while retaining the source choice and edited trait text |

Other automatic areas continue using the shared engine. A preview shows maximum HP, AC, Speed and ability totals before applying. This does **not** freeze every previously calculated total: suspending an automatic source can remove its bonuses. The player records agreed manual values through score, movement and modifier controls. A manual training list and the paper’s armor/weapon proficiency bubbles add explicit proficiencies while an origin/class area is Manual; other automatic grants remain protected. Manual Class gives an editable feature ledger; its counters are separate from spending an automatic class pool. Manual rows, trait/background/feat wording and the final manual HP value are retained when hidden by Automatic and reused when Manual is selected again. Manual feature maxima accept text such as PB or Unlimited.

The shared calculation path uses an effective input copy, never overwriting the selected sources or their spent counters. Returning to Automatic rebuilds supported effects once from current selections. Restoring class automation refuses to reduce already spent ordinary-slot capacity. Manual attacks use the same copied text in Adobe and Standard printing. Global PB and unrelated physical inventory remain independent of suspending class effects.

## Reset whole sheet

Reset has its own tab and does not change Delete page's content-retention behavior. Type `RESET`, review the second confirmation, then reset the **unsaved draft**. It clears sheet fields, names, levels, abilities, spells, narrative notes, private definitions, counters, pictures, layout and equipped/attuned choices. The character's edition, campaign identity/ownership, sharing/access, DM notes and protected DM advancement allowances/spending are preserved. Those protected counters can be adjusted by the DM separately. Campaign inventory records/content are not deleted; retained items remain campaign-owned and can be selected again. The source filters are retained unless their reset checkbox is selected.

Save sheet persists the reset. Cancel before the second confirmation leaves the current draft unchanged. Existing export remains available for a backup. This is a scoped web operation; it does not claim to erase unrelated campaign records or reset imported Acrobat scripts.

## Verification

- `character-sheet-settings.cjs`: bounded/malformed preferences, independent source/category filters and campaign limits, both editions, reversible manual sources, retained uses, actual revised ASI/Tough removal, manual field intents and reset isolation.
- `adobe-presentation-settings-browser.cjs`: class aliases with retained mechanics, draft Cancel, free organization/faction suggestions, private Save/reopen and an actual PDF.
- `adobe-sheet-settings-browser.cjs`: visible settings entry, all eleven populated categories, source Cancel/Apply and saved-spell retention, additional-spell filtering, manual attacks/class/feat preview/edit/Save/reopen/restore, mobile/axe and confirmed reset with DM-note/campaign isolation.
- `character-sheet-rules-current.cjs` also proves that a player can save a reset with nonzero protected DM grants/ASI spending and a DM note under the actual Firestore rules.
- The new browser flows are registered in the shared Adobe suite manifest. Existing core/DOM, class/gear/spell/companion/page/print regressions and GitHub checks remain required.

The function audit remains partial. Unseen original menu branches, global distance/height conversion, further Spell Sheet Options/glossary and other previously open parity work are not completed by these settings.

Source Material waits for the catalogue to finish loading before listing choices. Closing the sheet or cancelling a pending opening prevents a late response from reopening the dialog. Failed loads can be retried.
