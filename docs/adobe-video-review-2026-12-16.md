# Videogennemgang af Adobe-arket

16. december 2026 · web-baseline `d6d1c30134cd0d326b7bc9e6dba799c5a26f28aa` · opfølgning v161.

De to uploadede videoer giver konkrete eksempler på spillerens arbejdsgang. Denne gennemgang bruger synlige menuer, felter og resultater som acceptgrundlag; den erstatter ikke [den samlede funktionsanalyse](adobe-character-sheet-2024-analysis.md) eller en kørende Acrobat-test af alle menugrene. Ingen funktionsgruppe er hermed erklæret fuldt 1:1.

## Materiale og afgrænsning

- **første del.mp4:** 8:27,47, 1280 × 720, 30 fps. Synlige karakter- og oprettelsesforløb.
- **anden del.mp4:** 17:55,47, samme format. Samplede billeder frem til 8:25 er sorte; første undersøgte synlige billede er 8:30. Den præcise overgang mellem disse tidspunkter er ikke fastlagt.
- Der er således omtrent 18 minutters synligt materiale tilsammen, ikke 26 minutters demonstrerede funktioner. Den sorte begyndelse kan være et mellemrum fra klipningen; det er ikke bekræftet. Materialet dokumenterer ikke hele den tidligere nævnte 40-minutters optagelse.
- Oversigter er samplet sparsomt; de konkrete dialog-/menuvinduer er undersøgt med 5–20 sekunders mellemrum. Observationerne er visuelle stikprøver, ikke en påstand om at hvert billede eller klik er set. Lydsporet er ikke transskriberet eller vurderet.
- Tiderne nedenfor er relative til den angivne fil. Udfyldte personoplysninger, kildeprosa, screenshots og selve optagelserne kopieres ikke til repoet. Browserfixtures bruger syntetiske karakterer.

## Observerede arbejdsgange

| Fil og tidspunkt | Synlig funktion eller resultat | Webvurdering og kontrol |
| --- | --- | --- |
| Del 1, ca. 2:30–3:10 | Class/subclass vælges; en særskilt forespørgsel tilbyder at generere spellsheet | Native class/subclass-valg findes. Webarkets levende spellvisning erstatter PDF'ens regenerering; den gamle Yes/No-dialog kopieres ikke uden at kontrollere dens øvrige grene. `adobe-native-classes-browser.cjs`, `adobe-native-spells-browser.cjs` |
| Del 1, ca. 3:20–5:30 | Race og Hermit vælges; et sprogvalg og træning tilføjes | Native origins/proficiency-valg og den fælles regelmotor genbruges. At en dialog står åben længe er ikke i sig selv bevis på en fejl. `adobe-inline-character-choices-browser.cjs`, `adobe-pinned-origins-browser.cjs` |
| Del 1, ca. 5:50–6:00; del 2, ca. 8:50–10:05 og 14:25–15:25 | Ability-dialog viser klassens primære egenskaber, standard array, point buy og separate bonuskomponenter | **Fundet og rettet:** primære egenskaber manglede i webdialogen. Nu synlige for de faktisk tildelte klasser; ingen scorelås eller tildeling af ekstra ASI. Eksisterende komponent- og origin-editor bevares |
| Del 1, ca. 6:40–7:10 | Gear-menu med Pack/Gear/Tools, baggrundens ting/guld og kolonnedestinationer | Eksisterende native katalog-/gear-funktioner genbruges. `adobe-gear-catalog-browser.cjs`, `adobe-gear-rows-browser.cjs` |
| Del 1, ca. 7:20–8:10; del 2, ca. 12:05–12:25 og 17:05–17:55 | Navngiven armor/shield, weaponvalg, AC og attacktal følger udstyret og abilities | Eksisterende genkendelse og fælles beregninger genbruges. `adobe-armor-choices-browser.cjs`, `adobe-attack-choice-flyout-browser.cjs`, `adobe-ability-components-browser.cjs` |
| Del 2, ca. 10:05–10:25 og 16:05–16:25 | Skills/proficiencies og forklaringer følger ability-valg | Eksisterende beskyttet automatisk træning, manuelle valg og hjælpetekst genbruges. `adobe-native-abilities-browser.cjs`, `adobe-skill-hover-browser.cjs` |
| Del 2, ca. 12:45–13:45 | Personality/Ideal/Bond/Flaw vælges i kategorier; fælles reset er tilgængeligt | Web har allerede egne korte forslag, kategori-popup og separat reset-bekræftelse. Kildens fulde persontabeller kopieres ikke. `adobe-background-flyout-browser.cjs` |
| Del 2, ca. 16:35–16:45 | Healer vælges i feat-feltet og beskrivelsen udfyldes | **Fundet og rettet:** tomme feat-navne krævede dobbeltklik/Enter/rækkeknap. Et almindeligt klik åbner nu også chooser. Healer får desuden en egen kort regelbeskrivelse med den valgte versions konkrete healing i feat-feltet. Udfyldte navne/tekster er fortsat spillerens redigerbare kopi; en omdøbning giver ikke et nyt feat |
| Del 2, ca. 17:15 | Healer tilføjer en påmindelse under Actions | **Fundet og rettet:** kildeafgrænset Healer-påmindelse tilføjes automatisk i ledige Action-rækker, også ved 2024-background-grant. Detaljer åbnes med klik/Enter. Skjul/gendan ændrer kun visningen; kit uses, målpersonens Hit Die og healing afgøres ved bordet |

Henvisningerne i tabellen er eksisterende testindgange for funktionerne, ikke et udsagn om at videoen viser alle deres grene. De tre rettelser har derudover de målrettede kontroller nedenfor.

## Regeludgaver skal give forskellige data

Optagelsen bruger bl.a. Life Domain ved Cleric level 1, ældre Aasimar-bonusser/spells og den gamle Healer-healing. Det er 2014-adfærd og må ikke overføres som 2024-resultater.

- **Cleric:** revised subclass aktiveres ved class level 3. Heavy armor følger de aktuelle 2024-valg, herunder Divine Order, frem for videoens gamle Life Domain-grant.
- **Starting abilities:** 2014 racebonusser og 2024 background-bonusser forbliver adskilte. 2024 Aasimar får ikke den gamle races faste ability-/spellpakke fra videoen.
- **Hermit:** 2024-backgroundets tilladte ability-valg og Healer Origin feat erstatter ikke 2014-versionens egne narrative/træningsvalg.
- **Healer:** valgt PHB-version viser Action, `1d6 + 4 + målets maksimale Hit Dice`, per-target restbegrænsning og stabilisering til 1 HP. Valgt XPHB-version viser Battle Medic/Utilize, en kit use, målets Hit Die, brugerens PB og Healing Rerolls. Ingen af beskrivelserne udfører healing automatisk.
- **Primary abilities:** de pinnede XPHB-klasser og EFA Artificer angiver egenskabsgrupperne; Fighter har alternativer, mens Monk/Paladin/Ranger har par. Anbefalingen er separat fra multiclass-minimum 13 og forhindrer ikke en startklasse med en lav score.

Kun navne, niveauer, tal og egne korte instruktioner bruges i ændringerne. Healer-fakta er kontrolleret mod den lokale pinnede `feats.json`; primære egenskaber mod klassernes metadata i `scripts/.source-cache/5etools-v1/class`.

## Rettelsernes regressioner

- `ability-advancement-reference.cjs`: alle 13 klasser, begge editions, AND/OR, capped multiclass, duplikerede/ukendte/ikke-tildelte levels, Artificer-version og ingen ændring af gemte data.
- `adobe-ability-reference-browser.cjs`: synlig multiclass-vejledning, standard array, Apply/Cancel, point/score-reference, gem/genåbn, desktop/mobil og axe.
- `adobe-field-adapter.cjs` og `adobe-native-feats-browser.cjs`: tomme navne åbner chooser; eksisterende tekster og featmekanik er særskilte.
- `character-paper-combat.cjs`: PHB/XPHB Healer, krydsvalgt feat-edition, 2024 Hermit-grant, ingen gratis HP/kit/dice, egne noter, skjul/gendan, continuation og overflow ved 12 optagne rækker.
- `adobe-healer-actions-browser.cjs`: synlig Cleric/Wisdom-guide, klik/Enter, draft/Cancel, featets navn/beskrivelse/Action, private save/reopen, uændrede ressourcer, skjul/gendan, mobil/axe, faktisk PDF og afvist kontrol fra en gammel session.
- `adobe-feat-reactions-browser.cjs`: de eksisterende Reaction-påmindelser, deres skjul/gendan, print og separate feat-ressourcer skal fortsat fungere efter den delte Action-menuændring.

Den eksisterende overflow-noteside bruges, hvis alle 12 Action-rækker indeholder spillertekst. Lange påmindelser følger den eksisterende PDF-notehenvisning frem for at blive mast ned i én papirrække. Ingen Firebase-regelændring eller datamigration er nødvendig; en ny privat liste husker skjulte feat-actions.

## Reference som stadig mangler

De synlige stikprøver demonstrerer ikke spellsheet-opsætning og dens fulde menuer, Metamagic, faktisk magic-item-attunement, companions/Wild Shape, Adventure Log, rest/recovery, alle side-/print-/reset-indstillinger eller alle avancerede kontekstmenuer. De funktioner har eksisterende kode/tests og åbne auditpunkter, men videoerne godkender dem ikke som samme reaktion i Acrobat.

For at afslutte den videobaserede sammenligning kræves resten af den nævnte optagelse eller nye demonstrationer af disse områder. Hvis der blev forklaret krav mundtligt uden en synlig handling, skal de leveres som tekst eller undertekster. Den samlede audit bevarer derfor sine delvise statusser og åbne menugrene.
