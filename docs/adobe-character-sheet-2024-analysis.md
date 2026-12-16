# Character sheet: Adobe-paritet med 2024-regler

Analyse: 16. december 2026. Undersøgt app-kode: `4b50f1beea391a7e14b1c217589f1a1ab7965391` (PR #300, v158). Hjemmesidens syv kontrollerede offentlige HTML/JS/CSS-filer matcher denne checkout byte for byte.

Opfølgning på implementeringen: v159 tilslutter encumbered-speed-referencen, vægtenheder/separatorer og Adventure Log-generering; v160 tilslutter de repræsenterede 2024 Exhaustion-roll totals. Se [den aktuelle funktionsaudit](adobe-inventory/function-parity.md). v161 tilføjer [videobaseret opfølgning](adobe-video-review-2026-12-16.md) på primary abilities, feat-adgang og Healer-handlinger; v162 følger op på alle fem klip, personlige mål med enheder og narrative/image/spell-kontroller. Fund og testtal nedenfor beskriver fortsat den oprindeligt undersøgte v158-baseline.

**Hjemmesiden kan endnu ikke godkendes som funktionelt 1:1 med Adobe-arket.** Kerneberegninger og mange arbejdsforløb fungerer, men der findes konkrete manglende indstillinger, et ikke tilsluttet felt og menugrene, som ikke har en dokumenteret webækvivalent. 2024-data forklarer nogle resultatforskelle; de forklarer ikke disse funktionshuller.

## Hvad “1:1” betyder her

Spilleren skal kunne opnå samme relevante resultat: oprette/redigere en karakter, vælge tilladte features/spells, beregne tal, bruge/gendanne ressourcer, administrere udstyr og sider samt gemme/genåbne/udskrive. Katalogindhold og regler skal følge den valgte edition. Samme knapnavn eller samme implementering i JavaScript er ikke et krav.

Derfor er fx ni prepared Wizard-spells i 2014 og syv i 2024 ved level 4 og INT 20 en forventet forskel. Et felt uden nogen handling eller en manglende indstilling er en separat mangel. Manuelle bordafgørelser skal være tydelige; et manuelt notat tæller ikke som automatisk regelunderstøttelse.

Godkendte webtilpasninger fra brugerens tidligere ønsker er også relevante: altid Adobe-visning, sletning af sider med bevaret indhold, korte egne spelltekster med referenceopslag og private DM-noter. De skal ikke ændres tilbage alene for at kopiere PDF'ens brugerflade.

## Kilder og metode

| Reference | Rolle | Kontrolleret materiale |
| --- | --- | --- |
| Det uploadede udfyldte MPMB **12.999**, 2014 | Den konkrete Adobe-original | PDF genindlæst; felter/events, navngivne scripts, funktioner og menu-ID'er gennemgået statisk |
| Pinnet MPMB **13.0.4** | Hjemmesidens papir/layout-reference | Eksisterende felt-, action- og template-metadata sammenlignet med web-eksporten |
| Hjemmesiden v158 | Den aktuelle implementering | Kode, offentlig asset-kontrol, syntetiske browserkarakterer, motor-/DOM-/adgangstests |
| Pinnede 5etools/SRD-data og editionsmotorer | 2024-regler og kildespecifikke valg | Eksisterende regressioner og mekanik-audits; katalogdata behandles som data, ikke som bevis på en implementeret effekt |

Originalen er altså **12.999**, mens web-layoutet bygger på **13.0.4**. De er ikke samme PDF-version. Det udfyldte originals femte side er en instans af spellsheet-template'en; den må ikke sammenlignes blindt med hjemmesidens side 5. Auditværktøjet normaliserer fx `P4.SSfront.*` til `template-SSfront`.

| Statisk inventar – forekomster, ikke unikke funktioner | 12.999 | 13.0.4 |
| --- | ---: | ---: |
| Aktive sider + template-sideobjekter | 18 | 18 |
| Widget-forekomster | 5.428 | 4.548 |
| Checkbox-forekomster | 581 | 515 |
| Pushbutton-forekomster | 632 | 567 |
| Navngivne script/data-moduler | 21 | 24 |
| Dynamiske UI-steder i den eksisterende scanner | 428 | 287 |
| Poster i PDF'ens calculation order | 517 | 463 |

Originalens 21 scripts er AST-parset uden at blive kørt: **427 navngivne funktionsdeklarationer**, **676 dialog-control-udtryk** og **100 `cReturn`-udtryk**. Af de sidste er 35 statiske operationsudtryk, 13 separatorer/placeholders og 52 dynamisk konstruerede udtryk. De er ikke 100 forskellige færdigtestede funktioner. Den gamle regex-scanners 430 funktionsmatch omfatter tre kommentarer med `function if(...)`; de er ikke ekstra funktioner.

Den komplette funktionsliste og menu-ID-liste findes i [funktionsregisteret](adobe-inventory/2024-analysis-functions.csv) og [menuregisteret](adobe-inventory/2024-analysis-menus.csv). De kopierer ikke regelprosa, feltværdier eller eksekverbar PDF-kode. Den genererede felt-CSV indeholder alle **9.976 widget-forekomster** fra begge referenceversioner.

## Resultater fra browserens felt- og checkbox-kontrol

Tre syntetiske profiler blev gennemløbet: Sorcerer 4 i 2014, Sorcerer 4 i 2024 og Druid 8 i 2024. Alle 17 web-sider/templates blev indlæst for hver profil: **51 gennemløb**, hver med **3.048 feltbeskrivelser**. Der opstod ingen registrerede JavaScript-renderfejl. Denne probe kontrollerer tilslutning og tilstand; den afprøver ikke alle kombinationer af features.

Hver profil gav 442 checkbox-beskrivelser på tværs af templates. Sorcerer 2014 havde 237 redigerbare og 205 beregnede; de to 2024-profiler havde 235 redigerbare og 207 beregnede. 140 af de redigerbare var betinget skjult i disse profiler. Beregnet/readonly betyder ikke nødvendigvis utilgængelig: flere proficiency-felter åbner en native editor, og automatisk tildelt training skal beskyttes.

Følgende er særskilt vurderet:

- **“Speed encumbered”** på første side er `pending`, synligt og uden redigerings-/editorhandling i alle tre profiler. Det er en konkret UI-mangel. Originalens felt er redigerbart og har ingen beregningsaction; dette er ikke bevis for, at hjemmesidens almindelige Speed-beregning er forkert. Den fælles bevægelses-/encumbrance-motor virker separat.
- Mange deaktiverede spell-knapper tilhører tomme spell-rækker eller slotniveauer, som karakteren ikke har. De tæller ikke som fejl alene på grund af `disabled`.
- `Show Buttons` er eksporteret men udeladt fra den offentlige papirvisning efter den ønskede kompakte navigation. `.toFocus`-felter er Acrobat-fokushjælpere, og den gamle companion-portrætknap erstattes af billedkontrollen. Disse fire eksport-/observationsafvigelser pr. reference er ikke fire ødelagte brugerfunktioner.
- Der er 35 synlige kilde-widgets i 13.0.4 og 58 i 12.999 uden direkte web-kontrolmatch. Mange er sideinformation, copyright, labels eller ældre slot-glyfvarianter. De må ikke omregnes til et antal manglende features. Den synlige preparation-header-menu er derimod en konkret kildegren uden direkte eksport.

## Funktionsgennemgang – alle 23 områder

“Understøttet” nedenfor beskriver de nævnte forløb, ikke hele områdets originale menutræ. Den eksisterende audit markerer 21 familier som `partial` og to som `needs-review` (spell glossary og globale settings). Ingen af de 23 er certificeret fuldt 1:1.

| Område | Understøttet/afprøvet | Resterende forskel eller kontrol |
| --- | --- | --- |
| Ability scores | Seks scores, base/final, point buy, race/background-bonus, egne origin/feat-rækker, level/magic/minimum, Honor/Sanity og class/multiclass-reference | Originalens øvrige dynamiske valg og primary-ability-anbefalinger; specialregler med valgfrie abilities |
| XP og level | Total/bonus-XP, tærskel til næste level, XP-tilstand, klassefordeling og gemning | Hele originalens XP-dialog og alle omfordelingsgrene skal matches enkeltvis |
| Classes/subclasses | Edition/source, multiclass, subclass-unlock, faktiske class levels, valgbare features og pools | De 186 adapters er alle **partial mechanics**, ikke 186 fuldt afsluttede subclasses; øvrige class-menu-grene |
| Species/race/background | Kildevalg, egne featuretekster, starting abilities og spell grants | Alle source-specific extra-choice-menuer og efterkontrol efter ændret kilde |
| Skills, saves og modifiers | Seks saves, 18 skills, proficiency/expertise/half, formularer, sortering, PB-dice, beskyttede grants | Alle kontekstuelle bonus-/advantage-/condition-grene; vilkårlig Acrobat/JavaScript er ikke en webformularfunktion |
| HP og recovery | Class/CON-HP, automatic/manual/one-shot, recovery-preview, Hit Dice og companion-HP | Øvrige originale character/companion-menuvarianter; betingede HP-effekter |
| AC og DC | Armor/shield/class defense, komponenter, to DC'er og separate ability-valg | Alle field-specific modifiers og PMAR-varianten |
| Attacks | Våben/enhancements, hit/damage, spell/grant-adgang, fem rækker, row commands | Fuld dækning af betingede spell-/item-/feat-effekter og originalens recognition-varianter |
| Actions/reactions | Egne rækker, insert/move/delete/overflow samt feat reaction-reminders | Automatisk population fra samtlige class/spell-effekter er ikke afsluttet |
| Limited features/rest | Level-skalering, uses/undo, SR/LR/dawn og row operations | Beregnede/custom item-pools og de resterende recovery-/menu-grene |
| Ammunition | To trackers, kildeglyffer, spend/undo/reload | Tracker og fysisk inventory er særskilte; resterende kildegrene skal gennemgås |
| Feats | Edition/kilde, valg, prerequisites, granted spells, tekstkopi og relevante counters | Re-evaluering efter alle custom/magiske scoreændringer og resterende betingede effekter |
| Inventory | Gear/packs/tools/background-items, quantity, kolonner, beholdere, carrier/companion | Enhedsvalg, flere recognition/base-gear-varianter, volume/compartments og øvrige companion/footer-kommandoer |
| Weight/movement | Sektioner, subtotals, coin weight, carrying/encumbrance og edition-aware Speed | Det uforbundne papirfelt; kg/metric og yderligere class/form-inheritance |
| Magic items/attunement | Ejet udstyr, attune-cirkler, footer, rækkefølge og understøttede effekter | Valgfri checkbox-synlighed, flere varianter, custom/computed pools og conditional powers |
| Notes og sider | Skrivning, fortsættelse, add/hide/remove/restore | Øvrige reset/layout-varianter. Bevaring af indhold ved sidesletning er en godkendt ændring |
| Spells | Class/Race/Feat-guide, kendte/prepared spells, andre/manuelle spells, short damage/area-tekster og casting-statistik | Individuelle kilde-row-/header-/slotmenuer, blank-sheet-varianter og optional spell points |
| Spell glossary | Reference/grafik | Originalens `removeglossary`-handling er ikke genskabt som individuel elementmenu |
| Companions | Picker, abilities/saves/skills/attacks, separat HP, billeder, noter og udstyr | Alle class/level-skaleringer, item-bonusser, kopiering og layout-grene |
| Wild Shape | Edition-aware former, aktivering/return, uses og forskellige HP-regler | Alle conditional menus, form-/Hit Die-metadata og specialforløb |
| Adventure Log | 120 poster, seks pr. side, rækkeoperationer, decimal-præcise balancer og carry forward | Generér ny post ud fra karakterens aktuelle værdier; datoformat og resterende sidevalg |
| Icons | Class/faction/league, private billeder, Apply/Cancel og printflags | Original PDF-import/konvertering og øvrige reset-varianter |
| Globale settings | Web-save/export, navigation, dialogs og print | Hele originalens settings-/source-/automation-/reset-menu; PMAR, optional spell points og platform-importer |

Detaljerede kode- og testreferencer pr. familie findes i [den eksisterende funktionsaudit](adobe-inventory/function-parity.md) og [den maskinlæsbare analyse](adobe-inventory/2024-analysis.json).

## 2024-forskelle, som ikke må “rettes” tilbage til 2014

| Regelområde | Adobe-original / 2014 | Hjemmesidens 2024-mål | Relevant kontrol |
| --- | --- | --- | --- |
| Starting abilities | Race | Background; species lægger ikke samme bonus oveni | Origin-bonus- og native ability-tests |
| Subclass-start | Class-dependent level 1/2/3 | Reviderede core subclasses ved class level 3; kompatible legacy-valg skal gates korrekt | Subclass planning, class-source og native class-tests |
| Feats ved start | 2014 race-/variant-/DM-regler | Origin feats fra background og relevante species-grants | Origin/feat/grant-tests |
| Metamagic | Sorcerer level 3; gamle option-effekter/priser | Sorcerer level 2; reviderede options/omkostninger | Sorcery Points/Metamagic + Mithral-browserforløb |
| Prepared spells | Flere klasser bruger modifier + class level | Reviderede tabeller og ændrede kendt/prepared-modes | Spellcasting-tests. Wizard 4, INT 20: **9 → 7** |
| Ranger/Paladin Spellcasting | Starter ved level 2 | Starter ved level 1 | Ranger 1: **0 → 2** level-1 slots i kontrollen |
| Multiclass caster progression | 2014 class-fraktioner | Revideret afrunding for Paladin/Ranger; class/source skal bevares | Progression- og multiclass-tests |
| Wild Shape | Beast HP/replacement og gamle use/recovery-regler | Egen HP/temp-HP og reviderede use/form-regler | Wild Shape-, Druid- og recovery-tests |
| Hit Dice efter Long Rest | Halvdelen, mindst én, med budget | Alle brugte Hit Dice | Native recovery- og modeltests |
| Exhaustion | Gammel seks-trins tabel, bl.a. halv Speed fra trin 2 | −5 ft Speed og −2 på D20 Tests pr. trin | Bevægelsesdelen er automatisk; D20-delen er fortsat en manuel instruktion |
| Smite, Monk, Rage, Bard/Channel Divinity | Gamle action/resource/recovery-regler | Kildens reviderede action-/pool-/recovery-regler | De respektive class/resource-tests; samme visuelle navn er ikke nok |
| Reviderede spells | Gamle damage/save/duration/concentration/area-data | Den valgte 2024-spellversions data | Spell-effect-, grant-, aura-, hazard- og reactive-tests |
| Level 19 | Almindelig ASI/feat-grænse | Reviderede klassers Epic Boon/feat; legacy Artificer beholder sin kilde | Ability/class-budget- og Artificer-source-tests |
| Background feature | Ofte separat 2014 narrativ feature | 2024 background benefits/Origin feat; egne korte tekster og lookup | Background- og copied-text-tests |

Eksisterende mekanik-audit tæller bl.a. 186 subclass-adapters, 302 feats, 82 feat-spellpakker og 969 spell-records. Det er katalog-/adaptertal, ikke bevis for, at alle betingede effekter i alle records er automatiseret. Se [regelautomatiserings-auditten](rule-automation-audit.md).

## Prioriterede fund

| Prioritet | Fund | Bevis og vurdering |
| --- | --- | --- |
| P1 | Det synlige `Speed encumbered`-felt er ikke tilsluttet | Reproduceret i alle tre profiler; fallback `pending` i `character-adobe-fields.js`. Genskab den manuelle feltfunktion eller forbind en tydelig moderne erstatning |
| P1 | “Alle checks” omfatter stadig manuelle condition-effekter | `character-carrying.js` beregner Exhaustion-Speed men instruerer spilleren i selv at anvende D20-straffen. Dette er dokumenteret manuel håndtering af D20-effekten. Om det afviger fra det relevante Adobe-forløb skal kontrolleres pr. condition; det er ikke i sig selv bevis for en forkert numerisk grundberegning |
| P1 | Conditional race/feat/spell/item/companion-effekter er ikke færdigcertificeret | Familie- og mekanik-audits har konkrete åbne områder. Byg source-/edition-/level-cases, især ændring/fjernelse af en grant og multiclass |
| P1 | Dynamiske menugrene er ikke fuldt afstemt | 52 konstruerede `cReturn`-udtryk i 12.999; 13.0.4 findes kun som metadata i denne analyse. Forbind player-visible outcomes til webhandlinger og tests, før 1:1 godkendes |
| P2 | Unit/metric- og separatorvalg | Originalens `CalcEncumbrance` håndterer imperial/metric og decimal separator. Webfeltet `Display.Weighttxt.LbKg*` er fast `lb`; der findes ikke tilsvarende konverteringsindstilling |
| P2 | Individuelle spell-layout-menuer | `removeglossary` og `removepreps` findes i originalen. Preparation-header-knappen er ikke eksporteret som web-kontrol; sidehide/remove erstatter ikke nødvendigvis en enkelt glossary/kolonne |
| P2 | Adventure Log “generate” | Originalens `addALlogEntry` beregner en ny posts deltas fra aktuel character XP, wallet, renown og magic items. Web-loggen er en separat manuel ledger. Dette er **character → log**, ikke bevis for automatisk log → character-transfer |
| P2 | Log-datoformat og resterende layouts | Originalen har formatvalg/reset/sidevarianter; web har frie datofelter og egne layoutfunktioner. Flere grene mangler direkte ækvivalensbevis |
| P3 / optional variant | Spell points | Originalens spellmenu tilbyder `ssheet#spellpoints`; der er ikke en tilsvarende generel spell-point-motor. Det er ikke det samme som Sorcery Points, som understøttes |
| P3 / optional variant | Players Make All Rolls | 13.0.4-inventaret har checkbox/callback `setPlayersMakeAllRolls`; der er ingen tilsvarende webindstilling. Det er en optional PDF-funktion, ikke en obligatorisk 2024-regel |
| Platform-afvigelse | Acrobat import/script/XFDF og globale PDF-settings | Web-save/JSON/export/native dialogs giver nogle tilsvarende resultater, men er ikke identiske import-/automation-mekanismer. Tilpasninger skal godkendes som sådanne |

## Teststatus og begrænsninger

Den afsluttede kørsel bestod **1.472 eksisterende motor-/audit-tests, 372 DOM-checks og alle 117 Adobe-browserforløb**. De tre rapporter er afstemt mod [det fælles manifest](../tests/adobe-connected-suites.json): hver suite er kørt præcis én gang, alle rapporter er komplette, og alle resultater er bestået. Palet-/kampagneudseende-kontrollerne og de fire adgangssuiter bestod også. Derudover bestod tre nye auditværktøjstests og fem scanner-tests. De præcise resultater er registreret i [analyse-JSON](adobe-inventory/2024-analysis.json).

Udførte kontroltyper:

- Hele den eksisterende app-motor-/DOM-kørsel.
- Uafhængig grundberegningsmatrix: **9.600 cases, 336.000 sammenligninger**, scores 1–30, levels 1–20, begge editions, rank 0/½/1/2 og fixed/PB-dice. Den kontrollerer mod, saves, skills, initiative, spell attack/DC og passive Perception før conditional class/item-effekter.
- Alle Adobe-browserregressioner: Apply/Cancel, ugyldige værdier, stale/auth/detached controls, source/level/edition, spells/resources, inventory, private gem/genåbn og relevante rigtige PDF-udskrifter.
- Syntetisk gennemløb af samtlige 17 web-templates i tre profiler samt source-widget-/checkbox-/action-afstemning.
- Firestore-emulator: current-sheet permissions, Adobe/private adgang, journal/advancement og DM-noter. Det er emulatorbevis, ikke en manuel test med rigtige produktionsbrugere.
- Mobil/axe/print indgår i browserforløbene; særskilte palette-/kampagneudseende-kontroller er bestået, inklusive classic/forest/ocean, udfyldte karakterer og neutral udskrift. `textarea` og printprosa bruger fortsat line-height **1.58**.

Mobilkontrollen godkender de afprøvede forløb og popups. Et fast papir-layout giver stadig små tekst-/touchfelter ved Fit width; zoom og native editors er de nuværende hjælpemidler. Ingen horisontal body-overflow eller axe-fejl i et testforløb er ikke en generel godkendelse af alle papirfelters læselighed eller touchmål. En egentlig mobil reflow/entry-gennemgang står fortsat åben.

Der er **ikke** kørt en faktisk Acrobat-session eller eksekveret PDF-JavaScript. Kilderne er statisk undersøgt; webtests bruger Chromium og mobil-emulering. Safari, Firefox og fysiske mobiler er ikke godkendt af denne kørsel. En bestået regression viser det konkrete testforløb, ikke samtlige dynamiske Adobe-grene.

Der findes fortsat **19 aktive bridges til den fælles Standard-form** blandt de 48 popup-familier. Det er en teknisk afhængighed, ikke i sig selv 19 ødelagte popups. De skal bevares eller afkobles med tests før den gamle formkode slettes.

## Hvad der skal til for at godkende 1:1

1. Ret det dokumenterede ikke tilsluttede felt og afklar de manglende indstillinger/elementmenuer.
2. Registrér hver original player-visible operation som webækvivalent, bevidst 2024-forskel, godkendt platformtilpasning eller resterende opgave. Et familienavn eller en route tæller ikke som afslutning.
3. Gennemgå de resterende dynamiske menu-/condition-grene og bind dem til konkrete forventede resultater, især class levels/subclass/source/feature removal og multiclass.
4. Verificér alle relevante 2024-beregninger mod 2024-kilden. Bevar separate 2014-regressioner som kontrol; kopier ikke automatisk gamle spell-/feat-resultater.
5. Luk hver opgave med Apply/Cancel, gem/genåbn, korrekt adgang, relevante mobile/print-cases og kontrol af, at HP, slots, coins, inventory og andre karakterer kun ændres som tilsigtet.
6. Gennemfør en endelig side-om-side accepttest i Adobe og hjemmesiden. Indtil da er den korrekte status **delvis funktionel paritet med dokumenterede 2024-tilpasninger**.

## Reproduktion

Brug repositoryets dokumenterede testprofiler. Auditværktøjerne ændrer ikke produktionskarakterer.

```bash
adobe_audit_dir=/tmp/adobe-parity-evidence
adobe_reference_pdf=/path/to/original.pdf
mkdir -p "$adobe_audit_dir"
python scripts/scan-adobe-sheet.py "$adobe_reference_pdf" --source-version 'MPMB 12.999 Printer Friendly' --output "$adobe_audit_dir/reference-12"
python scripts/inspect-adobe-reference.py "$adobe_reference_pdf" --output "$adobe_audit_dir/source-menus.json"
node scripts/check-adobe-core-parity.cjs "$adobe_audit_dir/numeric-checks.json"
node scripts/test-profiles.cjs run browser -- node scripts/capture-adobe-parity.cjs "$adobe_audit_dir/runtime.json"
node scripts/build-adobe-parity-evidence.cjs "$adobe_audit_dir"
```

`live-assets.json` er den valgfrie eksterne asset-kontrol; den udførte analyse registrerer status, hash og byte-match for de syv filer. Browser-suiterne kan køres med `scripts/run-adobe-connected.cjs --shard 1/3 --report FILE` (og tilsvarende 2/3 og 3/3). Gem alle tre rapporter, kontrollér at manifestet er dækket uden dubletter, og behold fejlede/ufærdige resultater frem for at tælle dem som grønt.
