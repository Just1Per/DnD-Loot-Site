# Rule automation audit

Source revision: `b9061583536101068b3a59d27e886d1fa664e366`. This inventory distinguishes source facts, automatic sheet calculations, explicit counters/choices and table decisions. Counts of structured facts are not counts of fully automated features.

| Inventory | Count |
| --- | ---: |
| Species | 105 |
| Species with reviewed non-spell resource adapters | 22 |
| Reviewed non-spell species counters | 34 |
| Explicit temporary species effect adapters | 8 |
| Explicit species healing activation adapters | 2 |
| Subclass adapters | 186 |
| Missing subclass adapters | 0 |
| Selectable feats | 302 |
| Feats with additional exported mechanics | 119 |
| Feats with fixed/choice spell adapters | 82 |
| Feats with filtered spell choices | 29 |
| Other feat spell grants requiring review | 0 |
| Feat expanded class-list adapters | 12 |
| Supplement spell class-list corrections | 122 |
| Spells with numeric damage facts | 393 |
| Spells with numeric area facts | 337 |
| Spells with action damage formulas | 324 |
| Reviewed healing / temporary HP references | 18 |
| Reviewed incoming damage reduction references | 1 |
| Damage references still requiring manual resolution | 44 |
| Pinned item facts | 1278 |
| Reviewed magic throwing-weapon profiles | 5 |
| Items with independent reviewed power counters | 2 |
| Independent item power counters | 4 |
| Item race prerequisite records with reviewed attunement gates | 7 |
| Item class prerequisite records with reviewed attunement gates | 133 |
| Items with structured ability metadata | 75 |
| Item ability records with reviewed wearable scopes | 32 |
| Base items | 230 |
| Generic item templates, including inherited templates | 230 |
| Item spell bonus records with reviewed scope adapters | 60 |
| Item save/check bonus records with reviewed scope adapters | 18 |
| Item immunity records with reviewed passive adapters | 5 |

## Supported condition rolls

2024 Exhaustion applies −2 per level to represented D20 totals: saves, skills, initiative/death saves, weapon/unarmed/spell attacks, class/race/feat caster profiles, custom tool checks and Wild Shape roll readouts. Native attack previews use the same penalty once. Ability modifiers, save DCs, damage/healing, passive scores, proficiency dice and stored resources stay unchanged. Clear the condition to restore totals. Other conditions, 2014 non-movement effects and D20 Tests outside these displayed totals remain explicit table decisions.

## Subclass status

All 186 subclasses have an adapter. `partial-mechanics` still denotes table-resolved targets, timing, recipients and duration controls; it does not mean 186 missing implementations. The subclass audit retains this compatibility status and now separately records implementation and its reason.

## Remaining review

- Alternative feat spell packages, expanded class lists, and choices outside the bounded adapter: All spell-grant groups identified by this inventory have an adapter, including dedicated conditional transformations.
- Expanded spell tables add class-list choices rather than free prepared spells: Mark of Detection (EFA); Mark of Finding (EFA); Mark of Handling (EFA); Mark of Healing (EFA); Mark of Hospitality (EFA); Mark of Making (EFA); Mark of Passage (EFA); Mark of Scribing (EFA); Mark of Sentinel (EFA); Mark of Shadow (EFA); Mark of Storm (EFA); Mark of Warding (EFA). They extend actual Spellcasting/Pact Magic class lists, retain each class’s learning/preparation limits and spell-level reach, and grant no free preparation; fixed free-casting grants are audited separately.
- Damage without an action formula remains a readable reference; weapon-dependent, multi-stage and conditional formulas must be reviewed individually. Numeric display facts alone do not establish a safe unconditional damage formula.
- Reviewed simple race prerequisites use selected species families and the legacy Thief/Artificer exceptions. XDMG Dwarven Thrower and Whelm also allow an active Belt of Dwarvenkind attunement; both items still need their own slots. A prerequisite belt is reserved within the same legal loadout selection, not activated in a circular pass. Other combined or dragonmark prerequisites remain individually identified in `itemAttunementRaces`.
- Item class-only attunement requirements apply to all represented magic benefits, with actual allocated class levels and the legacy Thief/Artificer exceptions; combined class/race/alignment and other prerequisites retain separate review. See `itemAttunementClasses` in the JSON.
- Item ability metadata without a reviewed scope remains manual, including reading, consumables, attachment and inherited metadata needing its own source check: see `itemAbilityReview` in the JSON. Numerical ability metadata alone is not an activation or a permanent award.
- Item bonus/immunity records without reviewed scope remain manual: see `itemBonusReview` in the JSON. Metadata may describe an activated aura or conditional power. Netherese Ring of Protection applies its general +1; its +4 disarm protection stays conditional. Stone of Ill Luck stays with the DM.
- Whelm (DMG/XDMG) has independent once-per-dawn Shock Wave and shared divination counters. Declare current remaining uses first. Counter edits record uses; they do not cast, confirm attunement/holding, apply Stunned or activate other weapon powers.
- Source training alternatives and unrepresented prerequisites remain guided table decisions.

- Targets, recipient HP, positioning, auras, reactions and encounter time.
- Concentration, activated spell buffs, conditional damage, curse state and conditional item powers.
- Spell-grant abilities omitted by the pinned feature require an explicit player/DM choice. Conditional school triggers, Hit Dice, temporary HP/healing, card preparation/expiry and mascot positions/daily actions are resolved explicitly.
- Source prerequisites without a represented character choice; unknown requirements do not activate new item bonuses.

Generate: `node scripts/audit-rule-automation.cjs`. Verify: `node --test tests/rule-automation-audit.cjs tests/rule-automation.cjs`. The complete shipped inventory is in [JSON](rule-automation-audit.json); no source entries or copied rule prose are included.
