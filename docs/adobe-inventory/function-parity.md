# Current Adobe function parity review

Current function-family review, not a completion percentage or a full dynamic-menu branch audit.

Use this review for current scope; [web-bindings.md](web-bindings.md) retains detailed historical checkpoints. No full-parity percentage is asserted.

## References

- **MPMB 13.0.4 Printer Friendly** (`paper-template`): 567 button occurrences; 287 dynamic UI sites. SHA-256 `2f81ae4d45a726d6a59910db6ffd2afdce4aa470a1f4f78c4f186eef195032b6`.
- **MPMB 12.999 Printer Friendly** (`populated-reference`): 632 button occurrences; 428 dynamic UI sites. SHA-256 `42fd3f41c926ffe1318062dd6ca43c3ce47d0891c003758f8890c7b773ca6190`.

The populated original is version 12.999. The web paper geometry uses 13.0.4. The scans contain metadata only; neither source version is silently substituted for the other.

## Review in sheet order

| Order | Function family | Status | Confirmed remaining work |
|---|---|---|---|
| 1 | [Ability scores and component editor](#abilities) | partial | Unexpanded 13.0.4 dynamic ability/training menus need further review. Conditional optional-stat use for custom class/creature/spell automation remains manual. |
| 1 | [Experience and level advancement](#experience) | partial | Review all original XP dialog branches against both PDF versions. |
| 1 | [Classes and progression](#classes) | partial | Remaining class-menu training/progression branches. 186 subclass adapters are partial mechanics support, not proof of Adobe source parity. |
| 1 | [Race/species and background choices](#origins) | partial | Remaining source-specific background extra-choice menus and original race-menu branches. |
| 1 | [Skills, saves and modifiers](#skills) | partial | Check remaining original menu branches; arbitrary source code expressions are intentionally unsupported. |
| 1 | [Hit points, maximum HP and recovery](#hit-points) | partial | Review remaining character and companion source menu variants. |
| 1 | [Armor, saves and spell DC display](#defenses) | partial | Source branch review of remaining field-specific modifiers. |
| 1 | [Attack rows and row menus](#attacks) | partial | Conditional spell/item damage and further original recognition/menu branches. |
| 1 | [Actions, bonus actions and reactions](#actions) | partial | Automatic reminder population for all relevant class and spell effects. |
| 1 | [Limited features and rest recovery](#resources) | partial | Computed/custom item resource pools and remaining source recovery/menu branches. |
| 1 | [Ammunition and Reload](#ammunition) | partial | Finish source-branch review; inventory and tracker quantities remain explicit separate controls. |
| 2 | [Feat selection and copied sheet text](#feats) | partial | Remaining original feat-row/menu variants and conditional effects. Re-evaluating ability prerequisites after custom or magical score changes remains a rule-automation review; use the existing feat prerequisite controls for table-agreed exceptions. |
| 2 | [Equipment, packs, gear, tools and row menus](#inventory) | partial | Further free-text/synonym/nonnumeric recognition and remaining companion row/footer commands. Full volume/compartment allocation and remaining item/base-gear variants. |
| 2 | [Carried weight and section switches](#weight) | partial | Global distance/height unit controls, remaining class/form-specific carrying inheritance and dynamic source branches. |
| 2 | [Magic items, variants and attunement](#magic-items) | partial | Optional per-item attunement-checkbox visibility, remaining base-gear variants and conditional powers. |
| 3 | [Notes and page lifecycle](#notes-pages) | partial | Remaining original layout/reset variants; deleting a page deliberately preserves character data as requested. |
| 4 | [Spell generation, row presentation and preparation](#spells) | partial | Remaining source-specific race/feat picker layouts, slot/icon menus and original row variants. |
| 4 | [Spell glossary menus](#spell-glossary) | needs-review | Original interactive glossary menu branches need individual review. |
| 5 | [Companions and creature menus](#companions) | partial | Class/level-specific companion scaling and item bonuses; remaining original copy/layout/menu branches. |
| 5 | [Wild Shape](#wild-shape) | partial | Remaining original hit-die metadata and further conditional source menus. |
| 6 | [Adventure Log pages and entries](#adventure-log) | partial | Remaining source page/reset/date variants and dynamic menu branches. Generation is character-to-log; automatic log-to-character awards are not established source behavior. |
| 6 | [Header, faction and Adventure League icons](#icons) | partial | PDF import/conversion and remaining source reset variants. |
| 7 | [Global toolbar, source/automation/reset settings](#global-settings) | partial | Original unobserved Apply/regeneration/reset branches and remaining global text/layout menu variants. Source filtering retains existing selections; manual suspension is explicitly previewed. Acrobat-script import is a platform-specific function, not implemented as arbitrary web code execution. |

<a id="abilities"></a>

### Ability scores and component editor

**Status:** partial.

- Delivered: Six entered scores, 27-point buy, edition-specific origin choices, effective totals, saves and skills.
- Delivered: Applied origin, feat, class and equipment contributions; explicit level increase, magic adjustment and minimum, with transactional Apply/Cancel.
- Delivered: Automatic/Custom origin and feat score rows, bounded direct bonus entry, source-matched persistence and Restore automatic; other feat effects and protected ASI state are retained.
- Delivered: Optional Honor/Sanity score components, save/check totals, shared 27-point budget, HoS formulas, class-wide save training and proficiency dice; original seventh-ability frame with alternate senses/passive fields in paper and print.
- Delivered: Source-style class improvement and multiclass reference inside the ability draft: capped assigned levels, Fighter/Rogue extras, revised level-19 Boons versus legacy Artificer ASIs, existing spent/DM choice budgets and live 13-score comparisons with Fighter alternatives. Reference-only; no advancement is consumed.
- Delivered: Visible primary-ability guidance for each eligible assigned class, with Fighter alternatives, paired Monk/Paladin/Ranger abilities and standard array. Advice only; actual capped levels and Artificer source eligibility are retained. Confirmed in the supplied video ability dialog.
- Open: Unexpanded 13.0.4 dynamic ability/training menus need further review. Conditional optional-stat use for custom class/creature/spell automation remains manual.

Source review: `12.999` · `AbilityScores` · `AbilityScores_Button`, `ASCalcTotal`, `ASCalcPointBuy`, `ShowHonorSanity`. Six-ability component arithmetic, direct racial/feat entries, optional seventh-ability components/shared point-buy, ShowHonorSanity field/artwork visibility and alternate senses/passive coordinates. Static source inspection only. The supplied AbilityScores_Button class-improvement and multiclass reference sections are now represented by read-only class-level milestone and threshold guidance. Twenty-seven edition/source minimum-score fact sets were checked against pinned PHB/XPHB/TCE/EFA metadata; only numeric facts and authored guidance are used. The supplied video shows primary-ability guidance; the web now represents it with source-checked XPHB/EFA ability groups and the standard array.

Original button callbacks: field/dialog workflow, not a pushbutton callback.

Implementation: [character-adobe-ability-ui.js](../../js/modules/character-adobe-ability-ui.js), [character-sheet-model.js](../../js/modules/character-sheet-model.js), [character-rules.js](../../js/modules/character-rules.js), [character-feat-rules.js](../../js/modules/character-feat-rules.js), [character-adobe-engine.js](../../js/modules/character-adobe-engine.js), [character-overview-ui.js](../../js/modules/character-overview-ui.js), [character-play-rules.js](../../js/modules/character-play-rules.js).

Regressions: [ability-components.cjs](../../tests/ability-components.cjs), [adobe-ability-components-browser.cjs](../../tests/adobe-ability-components-browser.cjs), [adobe-origin-ability-bonuses-browser.cjs](../../tests/adobe-origin-ability-bonuses-browser.cjs), [adobe-native-abilities-browser.cjs](../../tests/adobe-native-abilities-browser.cjs), [ability-component-overrides.cjs](../../tests/ability-component-overrides.cjs), [adobe-ability-overrides-browser.cjs](../../tests/adobe-ability-overrides-browser.cjs), [optional-abilities.cjs](../../tests/optional-abilities.cjs), [adobe-optional-ability-metadata.cjs](../../tests/adobe-optional-ability-metadata.cjs), [adobe-optional-abilities-browser.cjs](../../tests/adobe-optional-abilities-browser.cjs), [ability-advancement-reference.cjs](../../tests/ability-advancement-reference.cjs), [adobe-ability-reference-browser.cjs](../../tests/adobe-ability-reference-browser.cjs).

<a id="experience"></a>

### Experience and level advancement

**Status:** partial.

- Delivered: Saved experience preference, XP entry/bonus, next-level threshold and shared level/class workflows.
- Open: Review all original XP dialog branches against both PDF versions.

Original button callbacks: `AddExperiencePoints`.

Implementation: [character-adobe-class-ui.js](../../js/modules/character-adobe-class-ui.js).

Regressions: [adobe-native-classes-browser.cjs](../../tests/adobe-native-classes-browser.cjs).

<a id="classes"></a>

### Classes and progression

**Status:** partial.

- Delivered: Native multiclass and subclass choices, capped actual class levels and shared feature/resource calculations.
- Delivered: Separate per-class and composed display labels/separator, retained class IDs/levels, private persistence and print.
- Open: Remaining class-menu training/progression branches.
- Open: 186 subclass adapters are partial mechanics support, not proof of Adobe source parity.

Original button callbacks: `MakeClassMenu`, `ClassFeatureOptions`.

Implementation: [character-adobe-class-ui.js](../../js/modules/character-adobe-class-ui.js), [character-class-feature-choices.js](../../js/modules/character-class-feature-choices.js).

Regressions: [adobe-native-classes-browser.cjs](../../tests/adobe-native-classes-browser.cjs), [adobe-presentation-settings-browser.cjs](../../tests/adobe-presentation-settings-browser.cjs).

<a id="origins"></a>

### Race/species and background choices

**Status:** partial.

- Delivered: Pinned origin selectors, editable racial/background text, starting ability choices and source-aware granted spell choices.
- Open: Remaining source-specific background extra-choice menus and original race-menu branches.

Original button callbacks: `MakeRaceMenu`, `RaceFeatureOptions`, `MakeBackgroundMenu`, `BackgroundOptions`.

Implementation: [character-adobe-builder-ui.js](../../js/modules/character-adobe-builder-ui.js), [character-racial-trait-text.js](../../js/modules/character-racial-trait-text.js), [character-background-features.js](../../js/modules/character-background-features.js).

Regressions: [adobe-pinned-origins-browser.cjs](../../tests/adobe-pinned-origins-browser.cjs), [adobe-background-feature-weight-browser.cjs](../../tests/adobe-background-feature-weight-browser.cjs), [adobe-origin-ability-bonuses-browser.cjs](../../tests/adobe-origin-ability-bonuses-browser.cjs).

<a id="skills"></a>

### Skills, saves and modifiers

**Status:** partial.

- Delivered: Native training, protected inherited expertise, ordering, bounded formulas and shared proficiency modifiers.
- Delivered: Native skill training now exposes the existing manual half-proficiency rank, with rounded-down PB, protected higher grants, proficiency-dice behavior and private persistence.
- Delivered: 2024 Exhaustion contributes once to represented D20 totals, per-caster attacks, custom tool checks and Wild Shape readouts; clear restores bonuses without changing stored scores, DCs, damage, passive scores, dice or resources.
- Open: Check remaining original menu branches; arbitrary source code expressions are intentionally unsupported.

Original button callbacks: `MakeSkillsMenu_SkillsOptions`.

Implementation: [character-modifier-ui.js](../../js/modules/character-modifier-ui.js), [character-modifiers.js](../../js/modules/character-modifiers.js), [character-adobe-ability-ui.js](../../js/modules/character-adobe-ability-ui.js).

Regressions: [adobe-native-abilities-browser.cjs](../../tests/adobe-native-abilities-browser.cjs), [adobe-skill-hover-browser.cjs](../../tests/adobe-skill-hover-browser.cjs), [ability-advancement-reference.cjs](../../tests/ability-advancement-reference.cjs), [adobe-ability-reference-browser.cjs](../../tests/adobe-ability-reference-browser.cjs), [character-condition-rolls.cjs](../../tests/character-condition-rolls.cjs), [adobe-exhaustion-rolls-browser.cjs](../../tests/adobe-exhaustion-rolls-browser.cjs).

<a id="hit-points"></a>

### Hit points, maximum HP and recovery

**Status:** partial.

- Delivered: Fixed/rolled/manual maximum HP, native recovery previews, class/Constitution effects and separate companion HP.
- Open: Review remaining character and companion source menu variants.

Original button callbacks: `MakeHPMenu_HPOptions`, `HealItNow`.

Implementation: [character-hit-point-ui.js](../../js/modules/character-hit-point-ui.js), [character-hit-point-options.js](../../js/modules/character-hit-point-options.js), [character-companion-hp-ui.js](../../js/modules/character-companion-hp-ui.js).

Regressions: [adobe-hp-methods-browser.cjs](../../tests/adobe-hp-methods-browser.cjs), [adobe-hp-flyout-browser.cjs](../../tests/adobe-hp-flyout-browser.cjs), [adobe-companion-hp-browser.cjs](../../tests/adobe-companion-hp-browser.cjs).

<a id="defenses"></a>

### Armor, saves and spell DC display

**Status:** partial.

- Delivered: Shared armor/shield and class defenses, additive AC parts, primary/secondary casting ability and independent displayed DC adjustment.
- Open: Source branch review of remaining field-specific modifiers.

Original button callbacks: `Toggle2ndAbilityDC`.

Implementation: [character-adobe-fields.js](../../js/modules/character-adobe-fields.js), [character-adobe-view.js](../../js/modules/character-adobe-view.js), [character-equipment.js](../../js/modules/character-equipment.js).

Regressions: [adobe-defenses-dc-browser.cjs](../../tests/adobe-defenses-dc-browser.cjs), [adobe-dc-ability-controls-browser.cjs](../../tests/adobe-dc-ability-controls-browser.cjs).

<a id="attacks"></a>

### Attack rows and row menus

**Status:** partial.

- Delivered: Recognized weapons/enhancements, shared attack/damage, five stable rows, move/insert/clear/delete and inventory reference copy.
- Delivered: 2024 Exhaustion contributes once to represented D20 totals, per-caster attacks, custom tool checks and Wild Shape readouts; clear restores bonuses without changing stored scores, DCs, damage, passive scores, dice or resources.
- Open: Conditional spell/item damage and further original recognition/menu branches.

Original button callbacks: `MakeWeaponMenu`, `WeaponOptions`.

Implementation: [character-named-equipment-ui.js](../../js/modules/character-named-equipment-ui.js), [character-actions.js](../../js/modules/character-actions.js).

Regressions: [adobe-attack-menus-browser.cjs](../../tests/adobe-attack-menus-browser.cjs), [adobe-attack-access-browser.cjs](../../tests/adobe-attack-access-browser.cjs), [adobe-attack-choice-flyout-browser.cjs](../../tests/adobe-attack-choice-flyout-browser.cjs), [character-condition-rolls.cjs](../../tests/character-condition-rolls.cjs), [adobe-exhaustion-rolls-browser.cjs](../../tests/adobe-exhaustion-rolls-browser.cjs).

<a id="actions"></a>

### Actions, bonus actions and reactions

**Status:** partial.

- Delivered: Twelve saved rows per group, row operations and overflow moves; supported feat reaction reminders.
- Open: Automatic reminder population for all relevant class and spell effects.

Original button callbacks: `MakeActionMenu_ActionOptions`, `MakeActionMenu`, `ActionOptions`.

Implementation: [character-paper-combat.js](../../js/modules/character-paper-combat.js), [character-paper-combat-ui.js](../../js/modules/character-paper-combat-ui.js).

Regressions: [adobe-feat-reactions-browser.cjs](../../tests/adobe-feat-reactions-browser.cjs), [adobe-combat-feats-equipment-browser.cjs](../../tests/adobe-combat-feats-equipment-browser.cjs).

<a id="resources"></a>

### Limited features and rest recovery

**Status:** partial.

- Delivered: Derived resources, bounded spending/undo, short/long/dawn recovery and original row operations.
- Open: Computed/custom item resource pools and remaining source recovery/menu branches.

Original button callbacks: `LimFeaOptions`, `MakeLimFeaMenu`, `ResetFeaSR`, `ResetFeaLR`, `ResetFeaDawn`.

Implementation: [character-paper-resource-ui.js](../../js/modules/character-paper-resource-ui.js), [character-item-resources.js](../../js/modules/character-item-resources.js), [character-item-resource-ui.js](../../js/modules/character-item-resource-ui.js).

Regressions: [adobe-resource-menus-browser.cjs](../../tests/adobe-resource-menus-browser.cjs), [adobe-item-resources-browser.cjs](../../tests/adobe-item-resources-browser.cjs), [adobe-feature-counters-browser.cjs](../../tests/adobe-feature-counters-browser.cjs).

<a id="ammunition"></a>

### Ammunition and Reload

**Status:** partial.

- Delivered: Two saved trackers, 8/10/20/50-position glyph variants, use/undo and reload without adding stock.
- Open: Finish source-branch review; inventory and tracker quantities remain explicit separate controls.

Original button callbacks: `LoadAmmo`.

Implementation: [character-paper-combat.js](../../js/modules/character-paper-combat.js), [character-paper-combat-ui.js](../../js/modules/character-paper-combat-ui.js).

Regressions: [adobe-combat-feats-equipment-browser.cjs](../../tests/adobe-combat-feats-equipment-browser.cjs).

<a id="feats"></a>

### Feat selection and copied sheet text

**Status:** partial.

- Delivered: Native source/edition choices, prerequisites, editable player-owned text copies and granted spell choices.
- Delivered: Single-click and keyboard entry from empty feat names, retaining editable selected text. Selected PHB/XPHB Healer supplies a an authored short description and source-specific Action/Utilize reminder, including 2024 background grants; manual notes, hide/restore, continuation/overflow, private persistence and print are retained without spending kit uses, dice or HP.
- Open: Remaining original feat-row/menu variants and conditional effects.
- Open: Re-evaluating ability prerequisites after custom or magical score changes remains a rule-automation review; use the existing feat prerequisite controls for table-agreed exceptions.

Original button callbacks: `MakeFeatMenu_FeatOptions`, `MakeFeatMenu`, `FeatOptions`.

Implementation: [character-adobe-feat-ui.js](../../js/modules/character-adobe-feat-ui.js), [character-feat-rules.js](../../js/modules/character-feat-rules.js), [character-paper-combat.js](../../js/modules/character-paper-combat.js), [character-paper-combat-ui.js](../../js/modules/character-paper-combat-ui.js), [character-catalog-ui.js](../../js/modules/character-catalog-ui.js).

Regressions: [adobe-native-feats-browser.cjs](../../tests/adobe-native-feats-browser.cjs), [adobe-player-feats-browser.cjs](../../tests/adobe-player-feats-browser.cjs), [adobe-personal-feats-browser.cjs](../../tests/adobe-personal-feats-browser.cjs), [character-paper-combat.cjs](../../tests/character-paper-combat.cjs), [adobe-healer-actions-browser.cjs](../../tests/adobe-healer-actions-browser.cjs).

<a id="inventory"></a>

### Equipment, packs, gear, tools and row menus

**Status:** partial.

- Delivered: Packs, 106 gear and 37 tool catalogue entries; background equipment, row/column/page commands and quantity combining.
- Delivered: Owned containers show carrier/path and explicit placement previews; companion equipment has its own 17-row table.
- Delivered: Paper weight columns, companion equipment and totals support original D&D metric (0.5 kg/lb) and dot/comma display; edits convert to canonical pounds without changing physical stock.
- Open: Further free-text/synonym/nonnumeric recognition and remaining companion row/footer commands.
- Open: Full volume/compartment allocation and remaining item/base-gear variants.

Original button callbacks: `InventoryLineOptions`, `MakeInventoryLineMenu`, `InventoryOptions`, `MakeInventoryMenu`.

Implementation: [character-paper-gear-ui.js](../../js/modules/character-paper-gear-ui.js), [character-paper-inventory.js](../../js/modules/character-paper-inventory.js), [character-item-containers-ui.js](../../js/modules/character-item-containers-ui.js), [character-companion-equipment-ui.js](../../js/modules/character-companion-equipment-ui.js).

Regressions: [adobe-gear-catalog-browser.cjs](../../tests/adobe-gear-catalog-browser.cjs), [adobe-gear-page-transfers-browser.cjs](../../tests/adobe-gear-page-transfers-browser.cjs), [adobe-gear-combining-browser.cjs](../../tests/adobe-gear-combining-browser.cjs), [adobe-companion-equipment-browser.cjs](../../tests/adobe-companion-equipment-browser.cjs), [adobe-parity-fixes-browser.cjs](../../tests/adobe-parity-fixes-browser.cjs).

<a id="weight"></a>

### Carried weight and section switches

**Status:** partial.

- Delivered: Twelve section weight flags, per-column subtotals, coin choice, empty quantity as one, carrying/encumbrance and supported movement consequences.
- Delivered: Original encumbered-speed reference updates through the shared movement engine, including supported armor exceptions and conditions; a bounded text override clears back to automatic. Actual carried-load movement remains separate. Weight settings provide transactional imperial/metric and dot/comma display, preserving canonical load and source overrides.
- Open: Global distance/height unit controls, remaining class/form-specific carrying inheritance and dynamic source branches.

Original button callbacks: `WeightToCalc_Button`.

Implementation: [character-carrying.js](../../js/modules/character-carrying.js), [character-paper-weight.js](../../js/modules/character-paper-weight.js).

Regressions: [adobe-weight-settings-browser.cjs](../../tests/adobe-weight-settings-browser.cjs), [adobe-weight-subtotals-browser.cjs](../../tests/adobe-weight-subtotals-browser.cjs), [adobe-parity-fixes-browser.cjs](../../tests/adobe-parity-fixes-browser.cjs).

<a id="magic-items"></a>

### Magic items, variants and attunement

**Status:** partial.

- Delivered: Owned-item controls, attunement circles, inventory attuned footer, saved row order and supported base/generic variants and effects.
- Open: Optional per-item attunement-checkbox visibility, remaining base-gear variants and conditional powers.

Original button callbacks: `MakeMagicItemMenu_MagicItemOptions`, `MakeMagicItemMenu`, `MagicItemOptions`.

Implementation: [character-paper-magic-ui.js](../../js/modules/character-paper-magic-ui.js), [character-magic-items.js](../../js/modules/character-magic-items.js), [character-magic-item-choices.js](../../js/modules/character-magic-item-choices.js).

Regressions: [adobe-magic-menu-browser.cjs](../../tests/adobe-magic-menu-browser.cjs), [adobe-magic-variant-browser.cjs](../../tests/adobe-magic-variant-browser.cjs), [adobe-magic-footer-browser.cjs](../../tests/adobe-magic-footer-browser.cjs), [adobe-attunement-inventory-browser.cjs](../../tests/adobe-attunement-inventory-browser.cjs).

<a id="notes-pages"></a>

### Notes and page lifecycle

**Status:** partial.

- Delivered: Writing-line settings, journal/continuations, add/hide/remove pages, retained content and restoration.
- Delivered: Video-checked personal-information workflow: bounded descriptive height/body-weight text with units and deliberate blanks, retained legacy numeric cm/kg values, independent portrait/symbol, long narrative fields and complete printed overflow. No mechanical size or carrying changes.
- Open: Remaining original layout/reset variants; deleting a page deliberately preserves character data as requested.

Original button callbacks: `MakeNotesMenu_NotesOptions`.

Implementation: [character-adobe-pages.js](../../js/modules/character-adobe-pages.js), [character-adobe-stack-ui.js](../../js/modules/character-adobe-stack-ui.js), [character-adobe-view.js](../../js/modules/character-adobe-view.js), [character-play-rules.js](../../js/modules/character-play-rules.js), [character-play-ui.js](../../js/modules/character-play-ui.js), [character-adobe-fields.js](../../js/modules/character-adobe-fields.js), [character-sheet-print.js](../../js/modules/character-sheet-print.js).

Regressions: [adobe-page-deletion-browser.cjs](../../tests/adobe-page-deletion-browser.cjs), [adobe-page-layout-browser.cjs](../../tests/adobe-page-layout-browser.cjs), [adobe-notes-options-browser.cjs](../../tests/adobe-notes-options-browser.cjs), [character-play-rules.cjs](../../tests/character-play-rules.cjs), [adobe-field-adapter.cjs](../../tests/adobe-field-adapter.cjs), [adobe-personal-measurements-browser.cjs](../../tests/adobe-personal-measurements-browser.cjs).

<a id="spells"></a>

### Spell generation, row presentation and preparation

**Status:** partial.

- Delivered: Separate Class/Race/Feat guide, native known/prepared selection, extra/manual spells, editable copied spell rows and short damage/area descriptions.
- Open: Remaining source-specific race/feat picker layouts, slot/icon menus and original row variants.

Original button callbacks: `MakePreparedMenu_PreparedOptions`, `MakeSpellMenu_SpellOptions`, `SetSpellCheckbox`.

Implementation: [character-adobe-spell-ui.js](../../js/modules/character-adobe-spell-ui.js), [character-spellcasting.js](../../js/modules/character-spellcasting.js), [character-adobe-fields.js](../../js/modules/character-adobe-fields.js).

Regressions: [adobe-native-spells-browser.cjs](../../tests/adobe-native-spells-browser.cjs), [adobe-spell-sources-browser.cjs](../../tests/adobe-spell-sources-browser.cjs), [adobe-additional-spells-browser.cjs](../../tests/adobe-additional-spells-browser.cjs), [adobe-spell-list-browser.cjs](../../tests/adobe-spell-list-browser.cjs), [adobe-personal-measurements-browser.cjs](../../tests/adobe-personal-measurements-browser.cjs).

<a id="spell-glossary"></a>

### Spell glossary menus

**Status:** needs-review.

- Delivered: Read-only glossary/reference artwork is present.
- Open: Original interactive glossary menu branches need individual review.

Original button callbacks: `MakeGlossMenu_GlossOptions`.

Implementation: [character-adobe-view.js](../../js/modules/character-adobe-view.js).

Regressions: [adobe-spell-pages-browser.cjs](../../tests/adobe-spell-pages-browser.cjs).

<a id="companions"></a>

### Companions and creature menus

**Status:** partial.

- Delivered: Creature/familiar picker, independent cards, HP/recovery, derived attacks, pictures, fields and equipment.
- Open: Class/level-specific companion scaling and item bonuses; remaining original copy/layout/menu branches.

Original button callbacks: `MakeCompMenu`, `CompOptions`.

Implementation: [character-adobe-pages.js](../../js/modules/character-adobe-pages.js), [character-creature-ui.js](../../js/modules/character-creature-ui.js), [character-companion-equipment-ui.js](../../js/modules/character-companion-equipment-ui.js).

Regressions: [adobe-companions-browser.cjs](../../tests/adobe-companions-browser.cjs), [adobe-companion-attacks-browser.cjs](../../tests/adobe-companion-attacks-browser.cjs), [adobe-companion-images-browser.cjs](../../tests/adobe-companion-images-browser.cjs), [adobe-companion-equipment-browser.cjs](../../tests/adobe-companion-equipment-browser.cjs).

<a id="wild-shape"></a>

### Wild Shape

**Status:** partial.

- Delivered: Edition-aware form choices, shared use/return commands, 2014 separate HP and revised form rules.
- Delivered: 2024 Exhaustion contributes once to represented D20 totals, per-caster attacks, custom tool checks and Wild Shape readouts; clear restores bonuses without changing stored scores, DCs, damage, passive scores, dice or resources.
- Open: Remaining original hit-die metadata and further conditional source menus.

Original button callbacks: `MakeWildshapeMenu`, `WildshapeOptions`.

Implementation: [character-adobe-pages.js](../../js/modules/character-adobe-pages.js), [character-wild-shape.js](../../js/modules/character-wild-shape.js).

Regressions: [adobe-wild-shape-browser.cjs](../../tests/adobe-wild-shape-browser.cjs), [character-condition-rolls.cjs](../../tests/character-condition-rolls.cjs), [adobe-exhaustion-rolls-browser.cjs](../../tests/adobe-exhaustion-rolls-browser.cjs).

<a id="adventure-log"></a>

### Adventure Log pages and entries

**Status:** partial.

- Delivered: Six-entry pages, 120-entry bound, row operations, signed exact-cents balances and carry-forward arithmetic.
- Delivered: Generate-from-character previews current XP, all wallet denominations, renown and owned magic-item deltas against opening balances, copies preceding adventure/DM/session and dates the new entry. Cancel/stale guards protect data; no rewards are awarded. Six date formats affect new generated records.
- Open: Remaining source page/reset/date variants and dynamic menu branches. Generation is character-to-log; automatic log-to-character awards are not established source behavior.

Original button callbacks: `MakeAdvLogLineMenu_AdvLogLineOptions`, `MakeAdvLogMenu_AdvLogOptions`.

Implementation: [character-adventure-log.js](../../js/modules/character-adventure-log.js), [character-paper-log-ui.js](../../js/modules/character-paper-log-ui.js).

Regressions: [adobe-adventure-log-browser.cjs](../../tests/adobe-adventure-log-browser.cjs), [adobe-log-operations-browser.cjs](../../tests/adobe-log-operations-browser.cjs), [adobe-log-menus-browser.cjs](../../tests/adobe-log-menus-browser.cjs), [adobe-parity-fixes-browser.cjs](../../tests/adobe-parity-fixes-browser.cjs).

<a id="icons"></a>

### Header, faction and Adventure League icons

**Status:** partial.

- Delivered: 13 class icons, 15 faction variants, 10 league seasons, private images, preview/Apply/Cancel and print flags.
- Delivered: Organization field offers five faction suggestions alongside free text, independently of symbol selection.
- Open: PDF import/conversion and remaining source reset variants.

Original button callbacks: `MakeIconMenu_IconOptions`.

Implementation: [character-paper-icons-ui.js](../../js/modules/character-paper-icons-ui.js).

Regressions: [adobe-paper-icons-browser.cjs](../../tests/adobe-paper-icons-browser.cjs), [adobe-presentation-settings-browser.cjs](../../tests/adobe-presentation-settings-browser.cjs).

<a id="global-settings"></a>

### Global toolbar, source/automation/reset settings

**Status:** partial.

- Delivered: Web save/export, page management, shared dialogs and native print controls.
- Delivered: Native Source Material filters, independent Auto/Manual areas with preview and retained selections/uses, and separately confirmed whole-sheet reset preserving campaign ownership, sharing and DM notes.
- Open: Original unobserved Apply/regeneration/reset branches and remaining global text/layout menu variants. Source filtering retains existing selections; manual suspension is explicitly previewed.
- Open: Acrobat-script import is a platform-specific function, not implemented as arbitrary web code execution.

Original button callbacks: `MakeButtons`.

Implementation: [character-adobe-view.js](../../js/modules/character-adobe-view.js), [character-adobe-stack-ui.js](../../js/modules/character-adobe-stack-ui.js), [character-sheet-settings.js](../../js/modules/character-sheet-settings.js), [character-sheet-settings-ui.js](../../js/modules/character-sheet-settings-ui.js).

Regressions: [adobe-page-choices-browser.cjs](../../tests/adobe-page-choices-browser.cjs), [adobe-multipage-print-browser.cjs](../../tests/adobe-multipage-print-browser.cjs), [character-sheet-settings.cjs](../../tests/character-sheet-settings.cjs), [adobe-sheet-settings-browser.cjs](../../tests/adobe-sheet-settings-browser.cjs).

## Unresolved discovery

- paper-template: 287 dynamic menu/dialog sites await branch-by-branch review.
- populated-reference: 428 dynamic menu/dialog sites await branch-by-branch review.
- Unclassified button callbacks: 0. This is routing coverage, not functional completion.

- Repeated templates and artwork are not distinct player features.
- Calls are routing evidence; nested menu branches require explicit review.
- Unexpanded dynamic sites, calculated-field events and visual/print equivalence remain separate review work.
- The populated 12.999 reference and the 13.0.4 paper template are different source versions.
- Rule support for 2014/2024 is audited separately; an adapter is not full automation.

## Reproduce

`node scripts/audit-adobe-functions.cjs` regenerates this document and its JSON. `--check` rejects stale outputs or newly unclassified callbacks. Manual reviews live in `function-review.json`.

To refresh the populated reference metadata, first verify its printed version label, then scan without executing scripts:

```sh
python3 scripts/scan-adobe-sheet.py /path/to/reference.pdf --source-version "MPMB 12.999 Printer Friendly" --output /tmp/adobe-reference
node scripts/audit-adobe-functions.cjs --reference /tmp/adobe-reference/inventory.json
```

The compact reference snapshot deliberately omits all widget values and source scripts. Updating evidence files never changes a manually reviewed status.
