# Adobe sheet parity backlog

The [16 December functional analysis](adobe-character-sheet-2024-analysis.md) checks both PDF versions against v158, separates 2024 rule changes from missing features, and records the remaining acceptance gates. The audit retains 22 partial families and one needing review; none is certified complete.

Second video review (16 December, v162): [580 five-second samples across all five visible sections, plus one-second inspection of the opening menus](adobe-video-rereview-2026-12-16.md), identify five concrete open differences. All five settings are implemented in v164; see [behavior, scope and regression coverage](adobe-sheet-settings.md). The cancelled source dialogs still leave their unseen Apply branches unverified. Several refine the existing global-settings/display-text backlog:

- [x] Separate class display aliases/composed display text from mechanical class IDs and levels (part 1, 0:24–0:26).
- [x] Offer faction suggestions alongside free organization text; preserve the existing separate private symbol selection (part 3, 23:50–24:10, plus PDF choice metadata).
- [x] Character-level sourcebook/category filters within campaign permissions (part 1, 0:16–0:18); edition filtering and Artificer version selection alone do not cover this.
- [x] Per-area Auto/Manual controls for attacks, background, class, feat and race, with explicit suspension/preview, retained selections and return to automatic calculation (part 1, 0:27–0:30).
- [x] A separate, explicitly scoped whole-sheet reset; page deletion must continue to retain contents (part 1, 0:09–0:11).

The source dialogs are mostly cancelled in these sequences: their presence/options are confirmed, but Apply/reset effects are not demonstrated. Existing distance/height unit, Spell Sheet Options and further layout/print/reset acceptance gates remain open. No source frames, recordings or filled character text are committed.

Video parts 3–5 follow-up (16 December, v162): body height/weight now accept source-style unit-bearing or custom text, including deliberate blanks, while old numeric centimetre/kilogram values remain numeric. Regression covers shared editor/portrait/symbol changes, long narratives, private save/reopen, both print paths and per-class revised spell allowances. All five supplied clips are now sampled in the [video review](adobe-video-review-2026-12-16.md); the final Acrobat frames show a busy application rather than a completed spell sheet. Remaining unseen source branches stay open.

Video follow-up (16 December, v161): visible class primary-ability guidance and standard array, direct empty feat-name access, and source-specific Healer Action reminders are implemented and covered by targeted regression tests. The supplied clips were sampled visually; part two starts with a long black interval, and audio was not transcribed. This is not a full Acrobat execution or certification. See the [video observations, edition differences and remaining demonstrations](adobe-video-review-2026-12-16.md).

Condition follow-up (16 December, v160): represented 2024 Exhaustion D20 penalties now update character saves/skills, initiative/death saves, weapon/unarmed/spell attacks, per-source caster profiles, tool checks and Wild Shape readouts. Native previews apply the penalty once; clearing restores totals. Ability modifiers, DCs, damage, passive scores and stored resources stay unchanged. Other condition effects and source variants remain open.

Implementation follow-up (16 December, v159): the encumbered-speed paper reference updates automatically and accepts a clear-to-automatic text override; weight units and decimal formatting have isolated Apply/Cancel with canonical-pound storage; Adventure Log can preview/generate a record from current XP, wallet, renown and owned magic items, with six date formats and stale-state guards. See the [parity fixes browser regression](../tests/adobe-parity-fixes-browser.cjs). Remaining source menus and conditional automation are still open.

Current entry points: [documentation index](README.md) and [26 November loading/CI work](performance-loading-2026-11-26.md). PR #290 is merged: native starting ability choices use races in 2014 and restricted background pools for all 57 selectable 2024 backgrounds. The six-ability component editor is now implemented (v154): entered scores, applied automatic contributions, explicit level/magic adjustments and magic minimum. The direct origin/feat row variants are now implemented (v155), with Automatic/Custom, source binding and Restore automatic. Honor/Sanity now has its seventh-score editor, shared point buy, checks/saves and source paper/print layout (v156). The ability draft now also includes class-level improvement and multiclass-minimum references, plus manual half proficiency (v158). Further dynamic training/progression branches and conditional optional-stat automation still need review. The [current function-family review](adobe-inventory/function-parity.md) separates delivered behavior from open branches for both PDF versions. Historic numbered releases below are retained.

Rule automation checkpoint (24 November 2026): expanded racial daily-spell counters, 34 reviewed non-spell counters across 22 species/source variants, eight temporary species effect adapters with explicit activation/End and separate Aasimar own-turn damage tracking, 82 feats with fixed/choice spell grants and managed transformations (including separate ritual-book, Quick Ritual and worn/carried rune controls), source defenses/training/senses, all 60 pinned item spell-bonus records with reviewed class/ability/alignment/approval scope, 17 reviewed item save/check records with explicit global/death/INT scope and bearer requirements, inherited item facts and 324 action damage formulas, including compound and edition-specific calculations. See [implementation and validation](rule-automation-expansion.md) and [remaining-work inventory](rule-automation-audit.md). The larger automation item remains open: unrepresented spell formulas, remaining race/feat effects and conditional spell/item activation still require individual source review. Toll the Dead, Witch Bolt and Hunger of Hadar have explicit condition/phase attack choices, and catalogue loading follows the deployed code’s checked release. All feat spell-grant groups identified in the audit have adapters; Misty Escape has explicit trigger, daily-use and active-form controls. All 186 subclass adapters exist; their table-resolution status is tracked separately.

UI review checkpoint (22 November 2026): shared screen colour tokens cover the main site, dialogs and Adobe controls; classic/forest/ocean test palettes exercise populated level-4 characters, responsive layouts, contrast and neutral printing. Mobile sign-in fields and sidebar-number contrast are improved. See [review, evidence and scope](ui-review-2026-11-22.md). The 23 November follow-up adds [DM-managed campaign colours](campaign-appearance.md), presets, preview/reset, persistence and live member updates in PR #284. Remaining follow-ups: a complete mobile entry/reflow design for undersized Fit-width PDF targets; optional individual account preferences are separate from the shared campaign look. These remain separate from source mechanics/PDF parity work below.

Invitation email checkpoint (21 November 2026): a separate disabled-by-default Firebase Functions codebase supports new invitation emails through a reusable private queue/template/transport layer. See [activation, limits and tests](invitation-email-setup.md). Broader DM/loot/campaign-change email categories and email preference controls remain deferred at the user's request; merging alone does not activate sending.

Historical agreement from 30 October 2026: PR #250 has since merged. New deliveries target `main` in their own PRs. No assistant merge, live/rules deployment or production migration. A finished numbered point does not mean the entire PDF is complete. The [current function-family review](adobe-inventory/function-parity.md) records reviewed workflows and source callback mappings; [detailed historical checkpoints](adobe-inventory/web-bindings.md) remain available. Neither is a finished branch-by-branch audit.

1. **Original modifier and field-option menus — implemented; verification is recorded in PR #250.**
   - Shared native modifier dialog: original manual bonus, formula, live result, automatic calculation/training origins, Apply/Cancel and restore original bonus.
   - Bounded arithmetic with six ability modifiers, Prof, min/max, aliases and companion references to the character. No Acrobat/user code execution.
   - Saves, skills, all-skill/all-ability-save bonuses, initiative, passive Perception, custom checks, AC adjustments, stable attack hit/damage/dice, ordinary slot adjustments and caster-specific attack/DC/preparation settings.
   - Optional proficiency-dice field setting, retaining fixed passive/DC calculations and manual roll resolution.
   - Skill ordering and training-origin menu, with source/companion/print parity.
   - Shared persistent tool disclosure over the paper. Source Show extra features opens it; page, zoom and print remain directly available. Disclosure is a local scoped preference, separate from character mechanics.
   - The feature-specific menus for items, logs and layouts belong to points 3, 4 and 7; their unresolved actions remain explicit in the function ledger.
2. **Movement and encumbrance — implemented in v55; validation recorded in PR #250.** One shared carried-weight projection drives final character Speed, optional 2014 encumbrance, Heavy armor, supported item/racial exceptions and recognized edition-specific movement conditions. Native Movement/Conditions popups explain the result. Unknown weights remain explicit; other condition effects are reminders. Twelve section weight flags are implemented (v57); remaining class/form inheritance belongs to point 5. See [scope and calculations](adobe-movement-and-load.md).
3. **Equipment and magic items.** Weight-inclusion flags, attunement circles/footer, native gear editing, container paths and carrier transfers are delivered. Remaining work: global distance/height unit controls, further item/base-gear variants, optional per-item attunement visibility, computed/custom pools, conditional powers and companion row/footer branches.
4. **Adventure Log.** Row add/insert/duplicate/move/clear/remove and balance arithmetic are delivered. Generate-from-character and six date formats are delivered. Remaining work: further original page/reset/date branches. Source generation records character totals; it does not award XP, coins or items.
5. **Class-specific companions.** Per-feature class/level scaling beyond ordinary creature Hit Dice, with multiclass and retained-state tests.
6. **Background choices and action reminders.** Source-specific background lists and supported class/spell action/bonus-action/reaction population.
7. **Conditional layouts and printing.** Page add/hide/remove/restore is delivered with retained content. Remaining work: original per-field/section text/layout/reset options and print variants.
8. **Final PDF parity audit.** Review every relevant original button/function, end-to-end characters, multiclass, private save/reopen and actual PDFs. Passing field counts are not a completion percentage.

Character data stays in the existing private save/grants envelope. Each point must state tests and any actual rule changes in the PR. Keep future unsupported options read-only/unavailable and describe their remaining scope honestly.

## Adobe owns every workflow — revised requirement

The user approved **collapsed initially, then remember the choice** for Sheet tools. After testing, the user clarified that Adobe must provide every setting itself and is intended to become the future standard. Opening Standard/builder panels is an interim bridge, not completed Adobe parity. Shared rules, private persistence and catalogue data remain reusable.

The class/level priority has a native Level popup since v43 and direct Class/Subclass choices since v65. The final Class option, Multiclass, opens the allocation popup. It includes rule/source eligibility, multiclass allocation, class choices and training, HP review, Apply/Cancel, and retained resources. Continue the remaining native origins/equipment/companion workflows and paper tools; remove each legacy navigation bridge only when its replacement is working and tested. Do not switch the global default until this complete path has been tested. The remaining numbered mechanics/layout tasks above still apply.

### Native configuration checkpoint v43

Implemented in the #250 worktree: single-click Level/Class and Levels popup with isolated draft, class/edition/subclass/source selection, multiclass allocation, XP and one-shot limits, class choices, invocation cantrips, class skills/Expertise/weapon training, Artificer tools and HP review. An independent abilities/saves/skills popup includes point-buy validation and collapsed starting spreads. Both keep the paper visible and the old builder hidden. They retain unrelated state and require the normal Save sheet after Apply. The remaining origins/feat/spell/equipment/companion and paper-tool bridges are still open work; this checkpoint does not mark native parity complete.

### Native feat checkpoint v44

Added an Adobe-owned selected-first feat dialog for granted/advancement choices, rule information, supported effect controls, weapon choices, simple resources, description display and Magic Initiate selection/free use/spellbook actions. The existing pure entitlement/effect functions remain authoritative. The native class Training step now includes the revised Rogue’s extra language. Origins, DM feat-grant/approval administration, class spell management, equipment, companions and remaining paper-tool bridges remain open; the global default is unchanged.

### Feedback from the first preview test

Hide unavailable choices from the other rule edition in Adobe pickers, preserving existing saved selections. The next display task is a continuous editable stack of the connected paper sheets with a fixed left shortcut rail (including direct Spell slots navigation) and a compact mobile alternative. Keep the shared character engine, input validation, private save and printing; avoid disconnected screenshots or a second character draft per page.

### Continuous display checkpoint v45

View → All sheets adds a continuous editable stack with a fixed left shortcut menu and compact mobile Jump to. It reuses the same live fields/controllers and session, keeps caster/companion/continuation contexts separate, mounts pages on demand, retains invalid/focused drafts, and preserves the existing private save and print paths. Single page remains an alternative with the selected layout retained. The preference is local and scoped per user/character. No global default or rules changed. See [continuous-sheet behavior and tests](adobe-continuous-sheets.md). The remaining native editor bridges and numbered mechanical/layout parity tasks remain open.

## Preview feedback — v46

- Left navigation now lists actual numbered sheet pages, without a second section-shortcut list.
- Native Add pages offers spell, companion and rules pages first, plus original templates. Repeated companions/continuations retain independent data. Blank optional choices persist locally after a successful open and join the connected print output.
- Readable/searchable Adobe pickers replace raw browser menus on source fields and native class/ability/feat dialogs. Race/background lists come from shared catalogues rather than the Standard DOM; names stay short on paper and source details appear in the picker. Source resistance/ammo suggestions, six companion sizes and Cohort/Mount roles are included.
- [All exported nonempty option lists are reviewed](adobe-inventory/dropdown-audit.md); computed fields and unimplemented source overrides are explicitly recorded. This is not full functional parity.
- The user’s self-contained Adobe requirement remains the release target. Origins, full spell/equipment/advanced companion management and the remaining legacy editor bridges still require native replacement. Do not merge #250 as a completed 1:1 version.

### v48 stability follow-up

Navigation reclaims older prefetch views at completion, even for cached destinations. Visible, focused, selected and invalid drafts are retained; the prefetch buffer alone cannot exceed the twelve-view budget. The regression covers a tall viewport with delayed animation frames and checks each completed jump. Keyboard opening/canceling a picker leaves a clean character unchanged. The associated UI build is v48; no rules change.

## Native spell selection — v49

Choose spells now opens an Adobe-owned catalogue/selection draft, with class/level/school filters, exact-name search ranking, inline spell facts/description and separate selected list. Reach and limits reuse CharacterSpellcasting and CharacterCatalog; Wizard book/preparation, automatic grants, both rule editions and Artificer source profiles remain shared. Class switch retains draft choices, while existing manual/unassigned/out-of-list entries and other resources remain intact. Apply changes only spells; Cancel/Escape/session guards discard the local draft. Mobile has a dedicated detail view and Back to spells. Paper, single-page toolbar and per-caster All sheets headings provide entry points. The single-spell information window is unchanged.

This replaces the spell-selection bridge. Slot spending retains its existing separate route, and custom spell authoring, additional spell tools and the other remaining native-editor bridges still need parity work. No new rules or migration. See [spell picker](adobe-native-spell-picker.md).

## Cleric reference list and daily preparation (v52)

Fixed the native and shared generator using prepared-class allowance as the reference-list cap. Cleric and other prepared classes can add reachable reference spells, independently mark Prepared, and retain both states through Save/reopen and Standard round trips. Cantrip/known/fixed-prepared limits and separate always-prepared grants remain in force. Guide and regression coverage updated; no Firebase rule change.

## Direct paper preparation (v53)

Prepared spell circles on the source paper now enable all prepared classes, using the same shared preparation action and allowance. Single/continuous/continuation, keyboard, blocked over-preparation, grant/cantrip protection, class/resource isolation and private Save/reopen have browser coverage. The popup remains optional for daily preparation.

## Stay on Adobe and readable armor choices (v54)

Remaining shared editors now open as bounded modal sections over the Adobe paper, retaining the original form/controller and Save button. Close restores controls and focus; errors/save status stay visible inside the popup. Rules route to the source reference page; unknown routes remain on Adobe. Explicit Sheet style selection is the deliberate Standard switch. Source dropdowns and nested popup choices share the light searchable picker, with mechanics-derived Light/Medium/Heavy/Shield labels at the right. These changes close navigation escapes, while specialized source-layout parity work remains. See [navigation audit](adobe-native-navigation-audit.md).

## Source equipment operations — local work after v55

The original magic-item menu is audited action by action in [the equipment function audit](adobe-equipment-function-audit.md). The next component preserves the source Move/Insert/Clear/Delete distinctions, owned-item selection, full text and common equipment/attunement rules. Empty positions and removed references are private paper state; Clear/Delete end the removed reference’s effects while retaining inventory ownership/uses. Catalogue/type/gear variations, attunement visibility and weight inclusion/modifiers still remain. The original footer and copy destinations are implemented in the next local component. Point 3 is open.

## Weight Carried settings — v57

The original twelve section choices and separate unit-weight fields now have a native draft with Apply/Cancel, section subtotals, movement preview and automatic reset. Inventory remains available; the explicit Adobe mode follows the original additive calculation, coin rounding and total ammunition. Preferences save privately and feed the shared movement engine. Legacy manual/final ability totals are retained during unrelated recalculations; selecting Point buy still explicitly uses base scores. Gear-row direct edits, magic catalogue/type variants and checkbox visibility remain open in point 3. See [weight settings](adobe-weight-settings.md).

## Equipment paper rows — v58

The original character Gear/Extra Equipment arrows now open native row options. Stable moves, column moves, first-empty Insert, distinct Clear/current-column Delete and private paper fields preserve physical ownership/resources. Owned selection swaps/restores references; selected-source weight and print follow edited amounts/weights. Light searchable choices, top Save/Done and collapsed editing keep the menu compact. Catalogue Put Gear/Tool, page/companion transfers, magic variants/visibility and unit-system options still keep point 3 open. See [Gear scope](adobe-gear-row-integration.md).

## Source blank-amount rule — v59

The original CalcWeightSubtotal uses one unit when an equipment amount is blank. Corrected all source columns and selected-section totals, including footer/copied references and private row overrides; 0 still counts none. Physical Inventory weight is unchanged. Source tests and the Gear/footer browser flows cover this distinction before continuing Put Gear/Tool catalogue work.

## Original Gear and Tools catalogue — v60

Original row menu Put Gear/Tool now offers 106 Gear and 37 separate Tools with categories, source amounts, weights and prices. Preview/Cancel stays read-only; Add & place applies private inventory plus paper placement together, preserving overwritten stock/effects and spending no coins. Unknown tool weights require an explicit value; campaign edition policy, limits and stale guards apply. Metadata loads on demand with Retry. Save/reopen, PDF and mobile/accessibility have a dedicated connected flow. Page/companion transfers, magic variants/visibility and units remain open; point 3 is not complete. See [catalogue placement](adobe-gear-catalogue-placement.md).

## Equipment page transfers — v61

Ordinary Gear and copy references move atomically between the original page-2/page-3 tables, with source-column compaction and first-empty target placement. Fields, independent reference identity and physical stock are retained. The destination opens/focuses the moved row in Single/All sheets; full targets refuse without losing data. Multiple copied references survive moving to one page and can be cleared individually. Native close handling prevents focus jumping back. Companion transfers, original matching-name amount combination, footer-specific Magic Item actions, magic variants/visibility and units remain open. Functionality and calculations from the supplied Adobe sheet remain the primary target; visual work supports those flows.


## Original matching-name amount combination — v62

Gear page transfers now offer an explicit previewed Move & combine when the destination contains a matching name. It shows existing + incoming = result, destination unit weight and location before confirmation, including full-page destinations. Original blank/0 incoming and blank existing fallback arithmetic is retained; the source column compacts while physical records/effects/uses stay unchanged. Save/reopen and print retain the private paper amount. The ordinary Move option keeps references separate. This covers numeric/blank matching-name arithmetic, not full source synonym parsing, catalogue combining or nonnumeric amounts. Companion transfers, footer-specific Magic Item actions, magic variants/visibility and units remain open in point 3. See [transfer scope](adobe-gear-page-transfers.md).


## Footer Copy to Magic Items — v63

Footer arrows now open native Save/Done, owned-reference Copy, full text and confirmed Clear. Copy reuses an existing magic row or restores a hidden one into its first empty position, focusing the correct repeated continuation in Single/All sheets. Physical records, effects, attunement and resources are retained; full tables and stale controls refuse. Source free-text recognition and other footer editing/move branches remain open alongside companion transfers, magic catalogue/variants/visibility and units. Point 3 is not complete. See [footer scope](adobe-magic-footer-copy.md).


## Original magic variants — v64

Six Giant Strength belt types and ten Resistance ring types now have native preview/Cancel/Apply, shared STR/resistance/attunement behavior, private save/reopen and source print. Choices live on the existing equipment state, retain original records/resources and follow the owned item in both presentations. The original-source guard catches catalogue changes during confirmation. Other magic families, base-gear choices and remaining point-3 functions stay open. See [scope](adobe-magic-item-variants.md).

### Direct character choices checkpoint v65

Class and Subclass now sit together on the first paper page; the final Class option, Multiclass, opens the native allocation popup. A selected future subclass is retained as planned and activates only at the correct class level for its edition/source. The reviewed 2014/2024 JSON class facts supply activation thresholds; existing shared effect rules remain authoritative. This is a source foundation, not a completed external catalogue import.

Background and Race remain direct filtered dropdowns with Custom last. Add Features on page two opens an anchored background-specific Personality trait/Ideal/Bond/Flaw menu with hover, touch and keyboard support. Suggestions remain editable; Custom focuses the existing text field. In v67, multiple suggestions toggle as checked lines and preserve custom writing; Reset the four fields asks first. Guide and contextual information are updated. No rules deployment or production migration is needed. See [implementation scope](adobe-inline-character-choices.md) and [Danish preview test](adobe-v65-testplan-da.md). Numbered points 3–8, remaining external source/effect coverage and final 1:1 audit remain open.

### Source Equipment / Feature menu checkpoint v66

Original page-two Add Equipment now opens a dedicated preview with edition/source-filtered individual gear, packs, exact background options, real tool/instrument/holy-symbol choices and Custom item. Optional starting coins remain separate from physical inventory and are explicit in confirmation. Current reviewed facts include 81 legacy and 16 revised background packages; absent newer-source packages remain unavailable. Source class Choose Feature opens the focused native class-feature category popup, with shared training and an owned Druid forms popup. Normal Level/class setup remains available separately. Shared Wild Shape controls reject detached/stale-session events. Guide and [scope/testing](adobe-equipment-feature-menus.md) are updated. No rules deployment or production migration is needed. The supplied screenshots will be used to refine the menu structure; remaining full source/effect/parity coverage stays open.

### Screenshot menu and skill-help checkpoint v67

The original personality menu now uses compact nested flyouts, mirrors at viewport edges, supports multiple checked suggestions, preserves custom writing, and has a confirmed four-field reset. Source attack names open Cantrips / Spells / Weapons / Special attacks. Selected unprepared spells remain reference choices without being prepared or cast. Owned weapon references reuse ownership; ordinary reference weapons do not create stock. Grapple and Shove now use edition-specific Athletics/save output in the shared action engine. Hovering Skills or focusing a skill total explains the current class/background/race skill pools, selected primary/racial choices, missing choices and supported feature skill groups. Click retains the existing order/training popup.

These complete the current personality/attack/skill-help checkpoint. The other supplied screenshots remain active backlog: (1) Add Equipment's full category → destination-column hierarchy and copy/show-location commands; (2) class/XP/level popup's allocation table, editable display text/source controls and transactional XP level distribution; (3) Calculate Ability Scores component table and single-click score entry. Existing equipment/level/ability dialogs remain available meanwhile. Do not claim full PDF parity or the replacement of every Standard editor. See [v67 test steps](adobe-v67-testplan-da.md).

### Attack-access correction v68

Attack-name and shared attack-picker spell choices now validate the actual class list, edition and per-class spell level rather than accepting every saved spell row. Only recorded cantrips/ordinary spells and supported live grants are offered. Subclasses must be unlocked; Eldritch Knight/Arcane Trickster, learned Magical Secrets/Arcanum/Tome exceptions and both Artificer sources retain their appropriate reach. Racial magic, validated Magic Initiate picks, automatic class/subclass spells and fixed selected-invocation spells use guarded references that stop calculating if the grant is removed. Grant-only references do not create ordinary learned spells. Unassigned legacy rows show only eligible class sources; selecting one explicitly assigns that source. Source labels identify general actions versus granted racial attacks. Existing manual character attacks remain available; old inaccessible spells are retained in saved data. Preparation and spent resources remain independent from reference selection. No rules deployment, migration, purchasing or automatic resource use. See [v68 test steps](adobe-v68-testplan-da.md).

### Background Feature Name and weight display v69

Feature Name on page two is now a real dropdown with the original Adobe feature titles, automatic current-background selection and a Custom name/description draft. The actual name now displays correctly (previously a string title was misread as a feature object); available source references and editable descriptions are separate. Narrative overrides persist per background and update its trait label, while numerical background grants and Origin feats retain their original choices. Unbundled full prose remains a source lookup/manual text task. The two original weight/capacity hit targets now have transparent backgrounds/borders, preserving their clicks while revealing the underlying labels and capacity artwork in both weight modes and print.

Next user-requested presentation change: always All sheets, navigation only in the side rail, remove Page/View selectors and Sheet tools, and put Zoom/Print icons at the sheet’s top left; Print always prepares all connected pages.

### Paper controls / always-All presentation v70

The public Adobe presentation now always opens All sheets, ignoring a previously saved Single-page preference. Page navigation and optional-page addition remain in the side rail/mobile navigation. The old Page/View selectors, Sheet tools and introductory preview paragraph are hidden from the public interface; the source Show extra features button is omitted. Each sheet card has compact Zoom and Print icons at its top left. Zoom opens the current fit/percentage choices. The printer icon, common header Print and Ctrl/Cmd+P all prepare every connected page and needed notes continuations; the browser handles page-range selection. Keyboard printing flushes the active paper field first. Controls do not appear in print.

The retained single-page renderer remains an internal controller-test presentation. Existing browser controller regressions now explicitly opt into that fixture profile; a new production-default browser flow verifies the actual public always-All UI, ignored old preferences, side navigation, optional pages, zoom, printing from all three entry points, private persistence, mobile and accessibility. This does not restore a user-facing Single-page option.

The newly supplied spell-generator screenshots are the next spell-sheet design task: source-separated class/race/feat steps and Origin of Entry, known-spell choices versus prepared-class full reachable lists, separate preparation, display modes that do not grant extra access, and class-level-gated subclass grants. These are queued; the current spell picker remains in use. Full 5e data expansion into a versioned reference catalogue/Firebase is still incomplete.


### Set Max HP cascading menu v71

The original first-page Set Max HP button now opens the supplied two-branch menu: “Change the Max HP to” offers current average/fixed/maximum totals and an entered final value; “Set the Max HP to automatically assume” offers average, fixed, maximum and “Don't change the maximum HP automatically”. The selected method is checked, and totals use the existing shared progression calculator including multiclass dice, Constitution and supported bonuses. Manual freezes the current final maximum, including any one-shot override. Choosing a new automatic method clears that override. Recorded rolls and the existing detailed HP options remain reachable from the Change branch. The maximum field's existing double-click opens the same cascade; direct numeric editing remains supported.

The custom-value dialog is transactional, validates bounded whole values, supports Enter/Cancel and restores focus. Flyouts reuse the existing keyboard, touch and edge-mirroring controller. Session/build/actor/save guards reject stale choices; maximum changes preserve current/temporary HP, death saves, recorded rolls, spell references, inventory, coins and spent resources. Saving remains explicit. A production always-All browser flow covers menu labels/totals, checked modes, one-shot expiry, manual persistence, custom validation/Cancel, keyboard/focus, mobile/axe and stale/detached guards. Existing detailed HP calculation, persistence and print coverage remains in place.

The source-step spell generator and full versioned 5e catalogue/Firebase import remain queued as described above.


### DC selectors and single-click ability entry v71

Clicking any of the six first-page ability scores now opens the existing transactional native Ability scores & skills editor immediately. Previously this required a double-click. Apply recalculates dependent totals; Cancel discards its draft. The ability component-table expansion remains separate backlog.

Show/Hide 2nd DC retains the original dual layout: each visible DC has its own six-ability selector. The primary selector is shared across single/dual layouts; the secondary selection survives hiding. These use shared ability modifiers and proficiency without replacing per-class spellcasting abilities. The HP and second-DC source buttons now sit above focused overlapping fields, so a focused score/maximum cannot intercept the next button click. A production always-All browser regression exercises actual pointer clicks, both DC selectors and all six score entry points, draft Apply/Cancel, dependent totals, save/reopen, connected print, resource/caster isolation and mobile accessibility.


### Player-owned feat choices v72

Players may add catalogue feats independently of normal feat/ASI counts, prerequisites and level. Advancement counts and rule requirements remain guidance. Adobe and Standard share the same selection helper and manual-add operation. New manual choices enable supported effects despite unmet prerequisites, preserve a visible rules-guidance report and store an explicit optional prerequisite-override flag per instance. Existing records retain their previous automatic behavior until the player enables that option. Required ability/training choices, resource bounds, duplicate protection and the 30-record storage bound remain in place. Class/race/background automatic grants keep their existing source-level rules.

Adobe now has a rules-edition filter so the player can browse either campaign-approved edition without changing the character build. The existing DM-owned Campaign rules & feat catalogue can hide individual feats from new choices. This is rechecked at selection time; hiding a feat preserves already-selected records and effects. Players cannot change DM catalogue records or protected advancement grants.

Players can also create private custom feats on their own character. A custom feat has a bounded name, plain-text description, rules reference and optional explicit HP-per-level, speed and armor-training mechanics; all other effects remain table notes. It is never published into the campaign catalogue, and a similarly named published feat cannot supply effects. A selected custom feat cannot be deleted before it is removed from the character. A campaign DM can hide that private feat ID to prevent future selections while keeping an existing selected feat intact. No new campaign setting, Firestore rule, deployment or migration is required.

Hover, focus or click Height or Weight in either sheet presentation now shows read-only adult random-table guidance in centimetres/kilograms and feet/inches/pounds. The helper uses only numeric source-table facts; if the selected printing has no matching table it identifies an earlier-printing reference, and if no verified table exists it says so without inventing a range. It never restricts what the player may enter.

Coverage includes level-1 selection beyond normal budgets and unmet prerequisites with actual effects, repeatable choices, private homebrew create/edit/delete boundaries, retained resources/private save/reopen, Standard/Adobe parity, cross-edition browsing, transactional Cancel, live DM catalogue blocks, retained hidden selections, race-table conversions/fallbacks and mobile accessibility.

## Adobe som eneste tilgængelige visning

Brugerbeslutning 9. november 2026: skjul valget af Standard og åbn altid karakterarket i Adobe. Bevar Standard-renderere, formularer, styles, session, gemning og de komponenter, som Adobe-popups bruger. En tidligere gemt Standard-præference skal ikke åbne den gamle visning.

**Backlog:** Gennemgå senere den gamle visning som vedligeholdelsesreference. Brug [popup-kortlægningen](adobe-inventory/popups-da.md) til at vurdere, om en intern referencevisning skal genindføres, eller om komponenterne skal afkobles. Den gamle kode må først slettes efter særskilt gennemgang og test af alle popup-afhængigheder. Dette punkt genindfører ikke et synligt visningsvalg for spillere.


## Source-step spell generator — v84

The queued source-generator design is implemented: a visible Generate spell sheet entry, class/race/feat review steps with navigation, Origin of Entry, live source-specific sheets and casting statistics, independent known/book/preparation allowances, and selected/prepared-only/full reachable prepared-class presentation. Display preferences never grant extra spells or change use counters. Expanded subclass lists remain ordinary choices, while unlocked grants are separate. Generated source references and full lists do not duplicate saved spells; direct preparation explicitly saves one eligible reference with normal limits. Existing race/feat choice dialogs remain shared and transactional; unsupported feat mechanics are still reference/manual work. See [scope and tests](adobe-native-spell-picker.md#source-generator-and-printed-references--v84).

The full versioned 5e catalogue/Firebase expansion and numbered parity tasks 3–8 remain separate backlog work. This checkpoint does not mark full PDF parity complete.


## Companion equipment and audit refresh — v85

Equipment audit refreshed after the attunement/footer and source-generator deliveries. The original hidden companion equipment layer is restored, with 17 rows and adjacent existing notes. Whole owned stacks move from character gear to companions, between companions and back, with correct physical carrier weight and retained paper annotations. Equipped/worn items must be unequipped before transfer; charges, attunement, quantities, ownership and creature statistics/notes are retained. Companion removal safely returns assigned items. Full/missing/stale destinations refuse atomically. See [scope and validation](adobe-companion-equipment.md).

Point 3 remains open for further magic/base-gear variant families, computed/custom pools/effects and remaining source layout/unit options. Adventure Log (point 4), class-specific companion rules (point 5), action reminders, conditional layouts and final parity audit follow separately.


## Pinned source mechanics expansion

Background language/tool facts, restricted skill choices, Pallid/Lotusden spell grants and free uses, Fizban ancestry resistances, the remaining 22 legacy invocations, Talisman and legacy Tasha's styles are implemented in the next delivery. See [scope and remaining manual decisions](pinned-character-mechanics.md). Item variants, extended item pools/effects and containers are the next part of that delivery; source-specific conditional mechanics remain explicitly bounded.

## Pinned item facts and containers — v87

The recommended item follow-up now supports additional source variant/base-gear families, both-edition numeric charges, bounded fixed/dice recovery and explicit owned container placements. Container contents follow companion transfers atomically; source-dependent physical weight remains separate from paper totals. See [delivered behavior and boundaries](pinned-item-mechanics.md). Remaining point-3 work includes inherited source records, conditional item powers, full compartment/volume handling, unit choices and the outstanding source row-arrangement/copy commands.

## Selvstændige racebeskrivelser — v88

Alle 105 valgbare racer har nu korte, selvstændige forklaringer på de 427 forekomster af navngivne egenskaber i deres pinnede kilder. Henvisningerne til »normal elf« og »legacy Tiefling« er erstattet, og de tidligere tomme lister er udfyldt. Den rigtige kilde/udgave styrer blandt andet Trance, spell grants, recovery og valgmuligheder. Fremtidige fordele er mærket med deres krævede karakterniveau.

Se [gennemgangen af alle racer](species-description-audit.md) og den tilhørende JSON. Dette punkt gælder beskrivelser; resterende automatisering og manglende racevalg i builderen skal gennemgås særskilt. Eksisterende markeringer af delvis/mønsterbaseret understøttelse bevares. Gemte karaktervalg og regelberegninger ændres ikke.

## Sletning af sider med bevaret indhold — v89

Efter brugerens valg fjerner **Delete page** siden fra arket, Your pages og al udskrift, mens karakterens indhold bevares. Funktionen findes i sidens ⋯-menu og som skraldespand ved synlighedskontakten i Manage pages. Skjul er fortsat et særskilt valg. Sletning bekræftes, gemmes på karakteren og modstår genberegning/genåbning. En bestemt companion-, caster- eller noteside kan tilføjes igen via Add pages → Removed pages med samme indhold. Den sidste synlige side er beskyttet. Se [omfang og tests](adobe-page-deletion.md) og [dansk testvejledning](adobe-page-deletion-testplan-da.md).

### Extra spells and numeric summaries v90

Implemented following the spell-sheet user test: **Add other spells** supports campaign-permitted off-list/high-level catalogue choices and handwritten spells with edit/remove, draft/Cancel and private save/reopen. A separate Additional spells source preserves normal class limits, grants and resources. Short descriptions now include display-only damage, geometry and scaling facts from the pinned source plus original concise exceptions. The generated audit covers all 969 source records; personal short text remains independent. See [scope and regression checks](adobe-additional-spells.md) and [Danish user-test steps](adobe-additional-spells-testplan-da.md). This does not complete the remaining PDF parity or general spell-mechanics backlog.


### Adobe AI Lookup v92

The shared lookup is now directly available from paper controls, Table tools and native spell, reader, additional-spell, feat, subclass and owned-item information windows. Explicit reference controls replace reliance on legacy body selectors for these paths. Name, source and edition are prefilled without submitting a request or sending personal notes. Owned-session cancellation, keyboard/focus, mobile, fallback/error handling and stale requests are covered by the connected browser regression. See [scope and tests](adobe-ai-lookup.md).


### Class and background lookup v93

Added class books beside every native class draft and independent class/background books in searchable selection lists. The paper Background picker and shared origins controls use the same path. Opening lookup preserves search, selected options and unapplied multiclass levels; standard classes follow the draft rules edition, Artificer follows the selected Tasha’s/Eberron source edition, and backgrounds retain their own printing metadata. Manual lookup now offers Class and Background types. No automatic requests, provider configuration, character-data changes or migration. See [scope and tests](adobe-ai-lookup.md).


### Tydelige beholdere og lokationer — v94

Containers ved equipment- og companion-overskrifterne samt under Sheet choices åbner et søgbart overblik over beholdere, direkte indhold, løse items, kapacitet og den faktiske carrier. Item-, gear-row- og companion-vinduer viser placering som en sti samt en separat Location note. Destinationer forhåndsvises før Apply; søgning og drafts bevares, og ugyldige eller utilgængelige forbindelser forklares. Brugerens eksisterende private placeringer og carrying/transfer-regler genbruges. Se [omfang og test](adobe-container-locations.md). Volumen/compartments og de øvrige inventory-punkter er fortsat særskilt backlog.


### Private DM-noter på character sheet — v95

Et panel til højre viser DM-noter, som gemmes med karakterens normale Save sheet. På mobil ligger det som en sammenklappelig sektion over siderne. Kun DM (eller godkendt adventure-host) kan skrive; den tilknyttede spiller kan læse, mens andre spillere og uvedkommende afvises af de private sheet-regler. Noterne er adskilt fra spillerens egen journal og fra udskriften. Revisioner, igangværende gemninger, skift af karakter/konto og genåbning er testet. Se [omfang, adgang og rules-deployment](character-dm-notes.md). Dette afslutter ikke Adventure Log-backloggen.


### Redigerbart Racial Traits-felt — v96

Racial Traits på side to er nu et redigerbart tekstfelt med de genererede beskrivelser som udgangspunkt. Egne tekster og bevidst tomme felter gemmes særskilt pr. race og regeludgave. Restore racial traits over siden gendanner den automatiske tekst efter bekræftelse. Racens faktiske mekanikker og katalogbeskrivelser bevares. Se [omfang og tests](adobe-racial-trait-text.md).


### Notifikationer i kontohovedet — v98

Klokken samler gemte DM-noteændringer, DM-tildelt/overført loot, kampagneinvitationer og globale DM-ansøgninger/godkendelser. Læsestatus og skjulte notifikationer følger kontoen; private hændelser følger karakterens aktuelle ejer og kampagnens/adventurets adgang. Links bevarer normale advarsler om ugemte ændringer. Se [omfang, test og Firestore-udgivelse](account-notifications.md). Notifikationer om offentliggjort Journal/kort-indhold og et egentligt DM-beskedsystem er separate opfølgende backlogpunkter.


Spell-choice follow-up (25 November 2026): Generate spell sheet lists pending race/feat sources, identifies casting-ability choices and opens a selected feat directly. Checked Githyanki Mage Hand/Jump/Misty Step and Haunted One’s 2024 Dark Gift selection without granting those spells to the 2014 background. Effective XP level controls the source dialogs and native feat choices. Remaining conditional mechanics stay in the [automation inventory](rule-automation-audit.md).
