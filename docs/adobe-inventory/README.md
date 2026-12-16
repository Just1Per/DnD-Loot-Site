# Adobe PDF function inventory

See the [16 December 2024-edition parity analysis](../adobe-character-sheet-2024-analysis.md) for verified gaps, edition differences, runtime/template observations and test evidence. Inventory discovery is not a 1:1 certification.

The web popup dependency map is in [Adobe-popups og afhængigheder](popups-da.md), with [machine-readable routes and test references](popups.json). This is the removal checklist for preserving popups when retiring Standard.

Static scan of the supplied Adobe reference. No filled values or executable PDF code are included.

- Active pages: 6
- Widgets on active pages: 1235
- Active/template page objects: 18
- Widgets across all page objects: 4548
- Pushbuttons: 567
- Widgets with actions: 2355
- Field groups: 1538
- Leaf fields without a placed widget: 0
- Entries in Acrobat calculation order: 463
- Page lifecycle actions: 0
- Named script/data modules: 24
- Dynamic UI sites needing expansion: 287

These are inventory counts, not completion percentages. Template variants, hidden controls and calculated-field events are included. Dynamic menus and dialogs remain a separate review queue.

## Page and template coverage

| Location | Templates | Widgets |
|---|---|---:|
| page-1 |  | 576 |
| page-2 |  | 339 |
| page-3 |  | 269 |
| page-4 |  | 35 |
| page-5 |  | 7 |
| page-6 |  | 9 |
| template-ALlog | ALlog | 152 |
| template-ASbackgr | ASbackgr | 35 |
| template-AScomp | AScomp | 283 |
| template-ASfront | ASfront | 269 |
| template-ASnotes | ASnotes | 7 |
| template-ASoverflow | ASoverflow | 159 |
| template-PRsheet | PRsheet | 9 |
| template-SSfront | SSfront | 893 |
| template-SSmore | SSmore | 991 |
| template-WSfront | WSfront | 429 |
| template-blank | blank | 0 |
| template-remember | remember | 86 |

## Every discovered pushbutton

| Location | Button | Referenced functions | Status |
|---|---|---|---|
| page-1 | Image.calc_boxes.CSfront |  | Unmapped |
| page-1 | Image.calc_lines.CSfront |  | Unmapped |
| page-1 | Show Buttons | MakeButtons | Unmapped |
| page-1 | HeaderIcon | MakeIconMenu_IconOptions | Unmapped |
| page-1 | Add Experience Button | AddExperiencePoints | Unmapped |
| page-1 | Image.HoS |  | Unmapped |
| page-1 | Image.calc_boxes.HoS |  | Unmapped |
| page-1 | Image.calc_lines.HoS |  | Unmapped |
| page-1 | Buttons.HP Max | MakeHPMenu_HPOptions | Unmapped |
| page-1 | Heal | HealItNow | Unmapped |
| page-1 | Image.SaveDC |  | Unmapped |
| page-1 | AmmoLeft.Icon.Axes |  | Unmapped |
| page-1 | AmmoLeft.Icon.Spears |  | Unmapped |
| page-1 | AmmoLeft.Icon.Daggers |  | Unmapped |
| page-1 | AmmoLeft.Icon.Hammers |  | Unmapped |
| page-1 | AmmoLeft.Icon.Arrows |  | Unmapped |
| page-1 | AmmoLeft.Icon.Bullets |  | Unmapped |
| page-1 | AmmoLeft.Icon.Vials |  | Unmapped |
| page-1 | AmmoLeft.Icon.Flasks |  | Unmapped |
| page-1 | AmmoRight.Icon.Axes |  | Unmapped |
| page-1 | AmmoRight.Icon.Spears |  | Unmapped |
| page-1 | AmmoRight.Icon.Daggers |  | Unmapped |
| page-1 | AmmoRight.Icon.Hammers |  | Unmapped |
| page-1 | AmmoRight.Icon.Arrows |  | Unmapped |
| page-1 | AmmoRight.Icon.Bullets |  | Unmapped |
| page-1 | AmmoRight.Icon.Flasks |  | Unmapped |
| page-1 | AmmoRight.Icon.Vials |  | Unmapped |
| page-1 | ShowHide 2nd DC | Toggle2ndAbilityDC | Unmapped |
| page-1 | SR | ResetFeaSR | Unmapped |
| page-1 | LR | ResetFeaLR | Unmapped |
| page-1 | Dawn | ResetFeaDawn | Unmapped |
| page-1 | Button.Limited Feature 1 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Limited Feature 2 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Limited Feature 3 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Limited Feature 4 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Limited Feature 5 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Limited Feature 6 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Limited Feature 7 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Limited Feature 8 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| page-1 | Button.Action 1 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Action 2 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Action 3 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Action 4 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Action 5 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Action 6 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Bonus Action 1 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Bonus Action 2 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Bonus Action 3 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Bonus Action 4 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Bonus Action 5 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Bonus Action 6 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Reaction 1 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Reaction 2 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Reaction 3 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Reaction 4 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Reaction 5 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Button.Reaction 6 | MakeActionMenu_ActionOptions | Unmapped |
| page-1 | Attack.Button.1 | MakeWeaponMenu, WeaponOptions | Unmapped |
| page-1 | Attack.Button.2 | MakeWeaponMenu, WeaponOptions | Unmapped |
| page-1 | Attack.Button.3 | MakeWeaponMenu, WeaponOptions | Unmapped |
| page-1 | Attack.Button.4 | MakeWeaponMenu, WeaponOptions | Unmapped |
| page-1 | Attack.Button.5 | MakeWeaponMenu, WeaponOptions | Unmapped |
| page-1 | AmmoLeftDisplay.Reset | LoadAmmo | Unmapped |
| page-1 | AmmoRightDisplay.Reset | LoadAmmo | Unmapped |
| page-1 | d20warning |  | Unmapped |
| page-1 | Image.DnDLogo.long |  | Unmapped |
| page-1 | SkillsClick | MakeSkillsMenu_SkillsOptions | Unmapped |
| page-2 | Image.calc_boxes.CSback |  | Unmapped |
| page-2 | Image.calc_lines.CSback |  | Unmapped |
| page-2 | Class Features Menu | ClassFeatureOptions, MakeClassMenu | Unmapped |
| page-2 | Background Menu | BackgroundOptions, MakeBackgroundMenu | Unmapped |
| page-2 | Race Features Menu | MakeRaceMenu, RaceFeatureOptions | Unmapped |
| page-2 | Equipment.menu | InventoryOptions, MakeInventoryMenu | Unmapped |
| page-2 | Adventuring Gear Button 1 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 2 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 3 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 4 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 5 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 6 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 7 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 8 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 9 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 10 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 11 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 12 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 13 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 14 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 15 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 16 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 17 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 18 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 19 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 20 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 21 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 22 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 23 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 24 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 25 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 26 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 27 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 28 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 29 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 30 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 31 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 32 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 33 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 34 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 35 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 36 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 37 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 38 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 39 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 40 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 41 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 42 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 43 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 44 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 45 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 46 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 47 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 48 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 49 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 50 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 51 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 52 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 53 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Adventuring Gear Button 54 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-2 | Weight Carrying Capacity.Button |  | Unmapped |
| page-2 | Weight Carried Button | WeightToCalc_Button | Unmapped |
| page-3 | Image.calc_boxes.ASfront |  | Unmapped |
| page-3 | Image.calc_lines.ASfront |  | Unmapped |
| page-3 | Image.MagicItemAttuned.1 |  | Unmapped |
| page-3 | Image.MagicItemAttuned.2 |  | Unmapped |
| page-3 | Image.MagicItemAttuned.3 |  | Unmapped |
| page-3 | Image.MagicItemAttuned.4 |  | Unmapped |
| page-3 | Image.MagicItemAttuned.5 |  | Unmapped |
| page-3 | Extra.Gear Button 1 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 2 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 3 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 4 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 5 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 6 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 7 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 8 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 9 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 10 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 11 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 12 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 13 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 14 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 15 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 16 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 17 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 18 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 19 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 20 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 21 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 22 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 23 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 24 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 25 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 26 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 27 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 28 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 29 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 30 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 31 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 32 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 33 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 34 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 35 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Extra.Gear Button 36 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| page-3 | Feat Button 1 | MakeFeatMenu_FeatOptions | Unmapped |
| page-3 | Feat Button 2 | MakeFeatMenu_FeatOptions | Unmapped |
| page-3 | Feat Button 3 | MakeFeatMenu_FeatOptions | Unmapped |
| page-3 | Feat Button 4 | MakeFeatMenu_FeatOptions | Unmapped |
| page-3 | Extra.Magic Item Button 1 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| page-3 | Extra.Magic Item Button 2 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| page-3 | Extra.Magic Item Button 3 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| page-3 | Extra.Magic Item Button 4 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| page-3 | Extra.Magic Item Button 5 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| page-4 | Image.calc_boxes.ASbackgr |  | Unmapped |
| page-4 | Image.calc_lines.ASbackgr |  | Unmapped |
| page-4 | Image.DnDLogo.short |  | Unmapped |
| page-4 | Portrait | MakeIconMenu_IconOptions | Unmapped |
| page-4 | Symbol | MakeIconMenu_IconOptions | Unmapped |
| page-4 | Image.Background_FactionRank |  | Unmapped |
| page-5 | P5.ASnotes.Notes.Options | MakeNotesMenu_NotesOptions | Unmapped |
| page-6 | Image.DnDLogo.long |  | Unmapped |
| template-ALlog | Image.calc_boxes.ALlog |  | Unmapped |
| template-ALlog | Image.calc_lines.ALlog |  | Unmapped |
| template-ALlog | AdvLog.Options | MakeAdvLogMenu_AdvLogOptions | Unmapped |
| template-ALlog | AdvLog.HeaderIcon | MakeIconMenu_IconOptions | Unmapped |
| template-ALlog | Image.DnDLogo.AL |  | Unmapped |
| template-ALlog | Button.AdvLog.1 | MakeAdvLogLineMenu_AdvLogLineOptions | Unmapped |
| template-ALlog | Button.AdvLog.2 | MakeAdvLogLineMenu_AdvLogLineOptions | Unmapped |
| template-ALlog | Button.AdvLog.3 | MakeAdvLogLineMenu_AdvLogLineOptions | Unmapped |
| template-ALlog | Button.AdvLog.4 | MakeAdvLogLineMenu_AdvLogLineOptions | Unmapped |
| template-ALlog | Button.AdvLog.5 | MakeAdvLogLineMenu_AdvLogLineOptions | Unmapped |
| template-ALlog | Button.AdvLog.6 | MakeAdvLogLineMenu_AdvLogLineOptions | Unmapped |
| template-ASbackgr | Image.calc_boxes.ASbackgr |  | Unmapped |
| template-ASbackgr | Image.calc_lines.ASbackgr |  | Unmapped |
| template-ASbackgr | Image.DnDLogo.short |  | Unmapped |
| template-ASbackgr | Portrait | MakeIconMenu_IconOptions | Unmapped |
| template-ASbackgr | Symbol | MakeIconMenu_IconOptions | Unmapped |
| template-ASbackgr | Image.Background_FactionRank |  | Unmapped |
| template-AScomp | Image.DnDLogo.short |  | Unmapped |
| template-AScomp | Image.calc_boxes.AScomp |  | Unmapped |
| template-AScomp | Image.calc_lines.AScomp |  | Unmapped |
| template-AScomp | Companion.Options | CompOptions, MakeCompMenu | Unmapped |
| template-AScomp | Buttons.Comp.Use.HP.Max | MakeHPMenu_HPOptions | Unmapped |
| template-AScomp | Comp.Heal | HealItNow | Unmapped |
| template-AScomp | Comp.Use.Attack.Button.1 | MakeWeaponMenu, WeaponOptions | Unmapped |
| template-AScomp | Comp.Use.Attack.Button.2 | MakeWeaponMenu, WeaponOptions | Unmapped |
| template-AScomp | Comp.Use.Attack.Button.3 | MakeWeaponMenu, WeaponOptions | Unmapped |
| template-AScomp | Comp.img.Image |  | Unmapped |
| template-AScomp | Comp.img.Portrait | MakeIconMenu_IconOptions | Unmapped |
| template-AScomp | Comp.eqp.Image |  | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 1 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 2 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 3 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 4 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 5 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 6 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 7 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 8 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 9 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 10 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 11 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 12 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 13 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 14 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 15 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 16 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-AScomp | Comp.eqpB.Gear Button 17 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Image.calc_boxes.ASfront |  | Unmapped |
| template-ASfront | Image.calc_lines.ASfront |  | Unmapped |
| template-ASfront | Image.MagicItemAttuned.1 |  | Unmapped |
| template-ASfront | Image.MagicItemAttuned.2 |  | Unmapped |
| template-ASfront | Image.MagicItemAttuned.3 |  | Unmapped |
| template-ASfront | Image.MagicItemAttuned.4 |  | Unmapped |
| template-ASfront | Image.MagicItemAttuned.5 |  | Unmapped |
| template-ASfront | Extra.Gear Button 1 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 2 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 3 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 4 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 5 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 6 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 7 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 8 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 9 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 10 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 11 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 12 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 13 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 14 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 15 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 16 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 17 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 18 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 19 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 20 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 21 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 22 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 23 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 24 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 25 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 26 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 27 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 28 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 29 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 30 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 31 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 32 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 33 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 34 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 35 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Extra.Gear Button 36 | InventoryLineOptions, MakeInventoryLineMenu | Unmapped |
| template-ASfront | Feat Button 1 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASfront | Feat Button 2 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASfront | Feat Button 3 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASfront | Feat Button 4 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASfront | Extra.Magic Item Button 1 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASfront | Extra.Magic Item Button 2 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASfront | Extra.Magic Item Button 3 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASfront | Extra.Magic Item Button 4 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASfront | Extra.Magic Item Button 5 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASnotes | Notes.Options | MakeNotesMenu_NotesOptions | Unmapped |
| template-ASoverflow | Image.calc_boxes.ASoverflow |  | Unmapped |
| template-ASoverflow | Image.calc_lines.ASoverflow |  | Unmapped |
| template-ASoverflow | Image.MagicItemAttuned.6 |  | Unmapped |
| template-ASoverflow | Image.MagicItemAttuned.7 |  | Unmapped |
| template-ASoverflow | Image.MagicItemAttuned.8 |  | Unmapped |
| template-ASoverflow | Image.MagicItemAttuned.9 |  | Unmapped |
| template-ASoverflow | Image.MagicItemAttuned.10 |  | Unmapped |
| template-ASoverflow | Image.MagicItemAttuned.11 |  | Unmapped |
| template-ASoverflow | Image.MagicItemAttuned.12 |  | Unmapped |
| template-ASoverflow | Extra.Magic Item Button 6 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASoverflow | Extra.Magic Item Button 7 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASoverflow | Extra.Magic Item Button 8 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASoverflow | Extra.Magic Item Button 9 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASoverflow | Extra.Magic Item Button 10 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASoverflow | Extra.Magic Item Button 11 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASoverflow | Extra.Magic Item Button 12 | MakeMagicItemMenu_MagicItemOptions | Unmapped |
| template-ASoverflow | Feat Button 5 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASoverflow | Feat Button 6 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASoverflow | Feat Button 7 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASoverflow | Feat Button 8 | MakeFeatMenu_FeatOptions | Unmapped |
| template-ASoverflow | Button.Limited Feature 9 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Limited Feature 10 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Limited Feature 11 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Limited Feature 12 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Limited Feature 13 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Limited Feature 14 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Limited Feature 15 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Limited Feature 16 | LimFeaOptions, MakeLimFeaMenu | Unmapped |
| template-ASoverflow | Button.Action 7 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Action 8 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Action 9 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Action 10 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Action 11 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Action 12 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Bonus Action 7 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Bonus Action 8 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Bonus Action 9 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Bonus Action 10 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Bonus Action 11 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Bonus Action 12 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Reaction 7 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Reaction 8 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Reaction 9 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Reaction 10 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Reaction 11 | MakeActionMenu_ActionOptions | Unmapped |
| template-ASoverflow | Button.Reaction 12 | MakeActionMenu_ActionOptions | Unmapped |
| template-PRsheet | Image.DnDLogo.long |  | Unmapped |
| template-SSfront | Image.DnDLogo.short |  | Unmapped |
| template-SSfront | Image.SpellPoints |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.1 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.2 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.3 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.4 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.5 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.6 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.7 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.8 |  | Unmapped |
| template-SSfront | Image.SpellSlots.Checkboxes.9 |  | Unmapped |
| template-SSfront | spellshead.Image.Header.Left.0 |  | Unmapped |
| template-SSfront | spellshead.Image.prepare.0 | MakePreparedMenu_PreparedOptions | Unmapped |
| template-SSfront | spellshead.Image.Header.Left.1 |  | Unmapped |
| template-SSfront | spellshead.Image.prepare.1 |  | Unmapped |
| template-SSfront | spellshead.Image.Header.Left.2 |  | Unmapped |
| template-SSfront | spellshead.Image.prepare.2 |  | Unmapped |
| template-SSfront | spellshead.Image.Header.Left.3 |  | Unmapped |
| template-SSfront | spellshead.Image.prepare.3 |  | Unmapped |
| template-SSfront | spellsdiv.Image.0 |  | Unmapped |
| template-SSfront | spellsdiv.Image.1 |  | Unmapped |
| template-SSfront | spellsdiv.Image.2 |  | Unmapped |
| template-SSfront | spellsdiv.Image.3 |  | Unmapped |
| template-SSfront | spellsdiv.Image.4 |  | Unmapped |
| template-SSfront | spellsdiv.Image.5 |  | Unmapped |
| template-SSfront | spellsdiv.Image.6 |  | Unmapped |
| template-SSfront | spellsdiv.Image.7 |  | Unmapped |
| template-SSfront | spellsdiv.Image.8 |  | Unmapped |
| template-SSfront | spellsdiv.Image.9 |  | Unmapped |
| template-SSfront | spellsgloss.Image | MakeGlossMenu_GlossOptions | Unmapped |
| template-SSfront | spells.checkbox.0 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.1 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.2 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.3 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.4 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.5 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.6 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.7 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.8 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.9 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.10 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.11 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.12 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.13 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.14 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.15 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.16 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.17 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.18 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.19 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.20 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.21 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.22 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.23 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.24 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.25 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.26 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.27 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.28 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.29 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.30 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.31 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.32 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.33 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.34 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.35 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.36 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.37 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.38 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.39 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.40 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.41 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.42 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.43 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.44 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.45 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.46 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.47 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.48 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.49 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.50 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.51 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.52 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.53 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.54 | SetSpellCheckbox | Unmapped |
| template-SSfront | spells.checkbox.55 | SetSpellCheckbox | Unmapped |
| template-SSfront | Spells Button | MakeSpellMenu_SpellOptions | Unmapped |
| template-SSmore | spells.checkbox.0 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.1 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.2 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.3 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.4 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.5 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.6 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.7 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.8 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.9 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.10 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.11 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.12 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.13 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.14 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.15 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.16 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.17 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.18 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.19 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.20 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.21 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.22 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.23 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.24 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.25 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.26 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.27 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.28 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.29 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.30 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.31 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.32 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.33 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.34 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.35 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.36 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.37 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.38 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.39 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.40 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.41 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.42 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.43 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.44 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.45 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.46 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.47 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.48 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.49 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.50 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.51 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.52 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.53 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.54 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.55 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.56 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.57 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.58 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.59 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.60 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.61 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.62 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.63 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.64 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.65 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.66 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.67 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.68 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.69 | SetSpellCheckbox | Unmapped |
| template-SSmore | spells.checkbox.70 | SetSpellCheckbox | Unmapped |
| template-SSmore | spellshead.Image.Header.Left.0 |  | Unmapped |
| template-SSmore | spellshead.Image.prepare.0 | MakePreparedMenu_PreparedOptions | Unmapped |
| template-SSmore | spellshead.Image.Header.Left.1 |  | Unmapped |
| template-SSmore | spellshead.Image.prepare.1 |  | Unmapped |
| template-SSmore | spellshead.Image.Header.Left.2 |  | Unmapped |
| template-SSmore | spellshead.Image.prepare.2 |  | Unmapped |
| template-SSmore | spellshead.Image.Header.Left.3 |  | Unmapped |
| template-SSmore | spellshead.Image.prepare.3 |  | Unmapped |
| template-SSmore | spellsdiv.Image.0 |  | Unmapped |
| template-SSmore | spellsdiv.Image.1 |  | Unmapped |
| template-SSmore | spellsdiv.Image.2 |  | Unmapped |
| template-SSmore | spellsdiv.Image.3 |  | Unmapped |
| template-SSmore | spellsdiv.Image.4 |  | Unmapped |
| template-SSmore | spellsdiv.Image.5 |  | Unmapped |
| template-SSmore | spellsdiv.Image.6 |  | Unmapped |
| template-SSmore | spellsdiv.Image.7 |  | Unmapped |
| template-SSmore | spellsdiv.Image.8 |  | Unmapped |
| template-SSmore | spellsdiv.Image.9 |  | Unmapped |
| template-SSmore | spellsgloss.Image | MakeGlossMenu_GlossOptions | Unmapped |
| template-SSmore | Spells Button | MakeSpellMenu_SpellOptions | Unmapped |
| template-WSfront | Image.calc_lines.WSfront |  | Unmapped |
| template-WSfront | Image.calc_boxes.WSfront |  | Unmapped |
| template-WSfront | Wildshapes.Settings | MakeWildshapeMenu, WildshapeOptions | Unmapped |
| template-remember | SaveIMG.ALicon.tod |  | Unmapped |
| template-remember | SaveIMG.ALicon.ee |  | Unmapped |
| template-remember | SaveIMG.ALicon.rod |  | Unmapped |
| template-remember | SaveIMG.ALicon.cos |  | Unmapped |
| template-remember | SaveIMG.SpellSlots.1 |  | Unmapped |
| template-remember | SaveIMG.SpellSlots.2 |  | Unmapped |
| template-remember | SaveIMG.SpellSlots.3 |  | Unmapped |
| template-remember | SaveIMG.SpellSlots.4 |  | Unmapped |
| template-remember | SaveIMG.EmptyIcon |  | Unmapped |
| template-remember | SaveIMG.Spells.Uncheckedbox |  | Unmapped |
| template-remember | SaveIMG.Spells.Checkedbox |  | Unmapped |
| template-remember | SaveIMG.Spells.AtWill |  | Unmapped |
| template-remember | SaveIMG.Spells.1xLR |  | Unmapped |
| template-remember | SaveIMG.Spells.1xSR |  | Unmapped |
| template-remember | SaveIMG.ClickMeIcon |  | Unmapped |
| template-remember | SaveIMG.Faction.emeraldenclave.symbol |  | Unmapped |
| template-remember | SaveIMG.Faction.harpers.symbol |  | Unmapped |
| template-remember | SaveIMG.Faction.lordsalliance.symbol |  | Unmapped |
| template-remember | SaveIMG.Faction.ordergauntlet.symbol |  | Unmapped |
| template-remember | SaveIMG.Faction.zhentarim.symbol |  | Unmapped |
| template-remember | SaveIMG.Faction.emeraldenclave.banner |  | Unmapped |
| template-remember | SaveIMG.Faction.harpers.banner |  | Unmapped |
| template-remember | SaveIMG.Faction.lordsalliance.banner |  | Unmapped |
| template-remember | SaveIMG.Faction.ordergauntlet.banner |  | Unmapped |
| template-remember | SaveIMG.Faction.zhentarim.banner |  | Unmapped |
| template-remember | SaveIMG.Faction.emeraldenclave.icon |  | Unmapped |
| template-remember | SaveIMG.Faction.harpers.icon |  | Unmapped |
| template-remember | SaveIMG.Faction.lordsalliance.icon |  | Unmapped |
| template-remember | SaveIMG.Faction.ordergauntlet.icon |  | Unmapped |
| template-remember | SaveIMG.Faction.zhentarim.icon |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.barbarian |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.bard |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.cleric |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.druid |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.fighter |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.monk |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.paladin |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.ranger |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.rogue |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.sorcerer |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.warlock |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.wizard |  | Unmapped |
| template-remember | SaveIMG.ALicon.skt |  | Unmapped |
| template-remember | SaveIMG.Spells.Markedbox |  | Unmapped |
| template-remember | SaveIMG.Patreon |  | Unmapped |
| template-remember | SaveIMG.ALicon.totyp |  | Unmapped |
| template-remember | SaveIMG.ALicon.toa |  | Unmapped |
| template-remember | SaveIMG.ALicon.wda |  | Unmapped |
| template-remember | SaveIMG.ALicon.dia |  | Unmapped |
| template-remember | SaveIMG.ClassIcon.artificer |  | Unmapped |
| template-remember | SaveIMG.ALicon.rotf |  | Unmapped |
