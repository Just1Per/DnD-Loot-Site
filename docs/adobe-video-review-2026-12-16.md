# Videogennemgang af Adobe-arket

16. december 2026 · web-baseline `d6d1c30134cd0d326b7bc9e6dba799c5a26f28aa` · opfølgninger v161 og v162.

De fem uploadede videoer giver konkrete eksempler på spillerens arbejdsgang. Denne gennemgang bruger synlige menuer, felter og resultater som acceptgrundlag; den erstatter ikke [den samlede funktionsanalyse](adobe-character-sheet-2024-analysis.md) eller en kørende Acrobat-test af alle menugrene. Ingen funktionsgruppe er hermed erklæret fuldt 1:1.

**Anden gennemgang:** [Den tættere genkontrol af alle fem filer](adobe-video-rereview-2026-12-16.md) undersøger de synlige afsnit hvert femte sekund og startens korte menuer hvert sekund. Den finder fem konkrete forskelle, herunder den tidligere oversete Source Material-dialog ved 0:16–0:18. Metode og tidsstempler i den nye rapport supplerer de historiske stikprøver nedenfor; de fem forskelle er endnu ikke implementeret.

## Materiale og afgrænsning

- **første del.mp4:** 8:27,47, 1280 × 720, 30 fps. Synlige karakter- og oprettelsesforløb.
- **anden del.mp4:** 17:55,47, samme format. Samplede billeder frem til 8:25 er sorte; første undersøgte synlige billede er 8:30. Den præcise overgang mellem disse tidspunkter er ikke fastlagt.
- **tredje del.mp4:** 27:52,30 på eksporttidslinjen. Sort sample ved 17:30, synlig fortsættelse ved 19:10 og detaljer ved 23:20–24:20.
- **fjerde del.mp4:** 37:46,27 på eksporttidslinjen. Sort sample ved 27:30, synlig fortsættelse ved 29:10 og frem.
- **femte del.mp4:** 47:51,87 på eksporttidslinjen. Sort sample ved 37:30, synlig fortsættelse ved 39:10 og frem.
- De første to filer gav kun omtrent 18 minutters synligt materiale. De tre efterfølgende filer er siden modtaget og gennemgået i deres synlige afsnit. Filerne ser ud til at beholde den oprindelige tidslinje med sort plads foran senere dele. Filernes varigheder må derfor ikke lægges sammen som forskellige optagelser. De nøjagtige grænser for alle sorte intervaller er ikke fastlagt.
- Oversigter er samplet sparsomt; de konkrete dialog-/menuvinduer er undersøgt med 5–40 sekunders mellemrum. De lange narrative udfyldninger er også stikprøvet med 100 sekunders mellemrum. Observationerne er visuelle stikprøver, ikke en påstand om at hvert billede eller klik er set. Lydsporet er ikke transskriberet eller vurderet.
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

Del 1, ca. 0:40–1:00 viser desuden modifier-felternes synlighed; ca. 1:20 er den gamle Adventurers League-menu åben. Der demonstreres ikke et resultat af dens enkelte indstillinger. De menugrene er derfor ikke godkendt af denne optagelse.

## De sidste tre dele

| Fil og tidspunkt | Synlig funktion eller resultat | Webvurdering og kontrol |
| --- | --- | --- |
| Del 3, ca. 19:10–24:20 | Personlige oplysninger, faith/hair/eyes/skin, alignment og organisationsnavn. Højde/vægt indeholder enheder | **Fundet og rettet i v162:** Height og Weight krævede før hele tal. De accepterer nu fx `200cm`, `60kg`, `1,75 m`, `5 ft 11 in`, `Varies` og tom tekst. Ældre rene tal bevares som numeric cm/kg. De ændrer ikke mekanisk size eller carried weight |
| Del 3, ca. 25:50; del 4, ca. 29:10–37:30 | Portræt, backstory, allies/organization, appearance og enemies udfyldes med længere tekster | Eksisterende private billeder og narrative felter genbruges. Ny syntetisk browserregression kontrollerer, at billedvalg/andre popups ikke sletter mål med enheder, og at hele historien stadig findes efter save/reopen og i PDF'ens læsbare overflow-noter |
| Del 5, ca. 39:10–41:00 | Notes-side samt ekstern billedkonvertering og forberedelse af et symbol | Noter, symbol-upload og PNG/JPEG/WebP-billedbehandling findes allerede. Den eksterne Paint-filgemning er ikke en character-sheet-funktion. Kildens endelige placering af det nye symbol er ikke vist i de undersøgte billeder; web-upload/render/persistens/print afprøves selvstændigt |
| Del 5, ca. 41:10–44:30 | Separate Sorcerer-, High Elf- og Cleric-dialoger; cantrips/spells ændres, next/previous og listefiltre er synlige | Eksisterende Class/Race/Feat-guide og kildeafgrænsede valg genbruges. Det er ikke fastslået, om alle dialogbilleder tilhører samme karakter. En kontrolleret webfixture med Sorcerer 3/Cleric 1 tester særskilte 2024-allowances; eksisterende High Elf-regression tester racevalget separat |
| Del 5, ca. 44:40–47:40 | Efter Continue ses Acrobat lysnet med busy-indikator; ingen færdig spellsheet-side vises | Det er ikke et dokumenteret færdigt output. Den præcise årsag kan ikke udledes visuelt. Webtests af valgte spells, private save/reopen og print genbruges; source-menuer og færdigt Adobe-spelloutput kan ikke godkendes ud fra disse slutbilleder |

Henvisningerne i tabellen er eksisterende testindgange for funktionerne, ikke et udsagn om at videoen viser alle deres grene. De tre rettelser har derudover de målrettede kontroller nedenfor.

## Den allerede uploadede færdige PDF-side

Det oprindelige udfyldte MPMB 12.999-eksempel er genkontrolleret direkte, ikke kun via videobilleder. PDF'en har seks sider; **side 5 er et færdigt spellsheet**. Den statiske side viser:

- Separat Sorcerer- og High Elf-afsnit med hver sin spellcasting ability, attack modifier og save DC.
- Spell slots og opdeling i cantrips, 1st level og 2nd level.
- Navn, kort beskrivelse, save, school, casting time, range, components, duration samt bog/sidetal.
- Metric afstandsvisning i det udfyldte eksempel. Det er en visningsindstilling, ikke en forskel mellem 2014- og 2024-regler.

Dette er et tilgængeligt statisk acceptgrundlag; der mangler **ikke** en ny upload af en færdig spellsheet-side. De eksisterende `adobe-mithral-reference-browser.cjs`, `adobe-spell-sources-browser.cjs`, `adobe-spell-list-browser.cjs` og `adobe-spell-pages-browser.cjs` dækker de relevante caster-/race-adskillelser, statistik, felter og gruppering på web. Egne korte spellbeskrivelser og 2024-tallene bevares. Kildens fulde beskrivelser, udfyldte personoplysninger, PDF og renderede source-billeder tilføjes ikke til repoet.

De sidste videobilleder dokumenterer stadig ikke afslutningen af **det interaktive genereringsforløb**. Det skal skelnes fra den færdige statiske reference, der allerede er leveret. Source-menuernes konkrete valg og reaktioner er heller ikke fuldt dokumenteret af en statisk side. Den samlede audit har fortsat globale afstands-/height-units og resterende Spell Sheet Options-/glossary-menuer som åbne punkter; den leverede metric-vægtindstilling og manuelle måltekst afslutter ikke de områder.

## Regeludgaver skal give forskellige data

Optagelsen bruger bl.a. Life Domain ved Cleric level 1, ældre Aasimar-bonusser/spells og den gamle Healer-healing. Det er 2014-adfærd og må ikke overføres som 2024-resultater.

- **Cleric:** revised subclass aktiveres ved class level 3. Heavy armor følger de aktuelle 2024-valg, herunder Divine Order, frem for videoens gamle Life Domain-grant.
- **Starting abilities:** 2014 racebonusser og 2024 background-bonusser forbliver adskilte. 2024 Aasimar får ikke den gamle races faste ability-/spellpakke fra videoen.
- **Hermit:** 2024-backgroundets tilladte ability-valg og Healer Origin feat erstatter ikke 2014-versionens egne narrative/træningsvalg.
- **Healer:** valgt PHB-version viser Action, `1d6 + 4 + målets maksimale Hit Dice`, per-target restbegrænsning og stabilisering til 1 HP. Valgt XPHB-version viser Battle Medic/Utilize, en kit use, målets Hit Die, brugerens PB og Healing Rerolls. Ingen af beskrivelserne udfører healing automatisk.
- **Sorcerer/Cleric spells:** 2014 Sorcerer 3 viser fire kendte spells i optagelsen; 2024 bruger seks prepared spells ved det class level. En 2024 Cleric 1 har fire forberedte class-spells og endnu ingen domæne-grants. Testens samlede level 4 må ikke bruges som hver klasses level. High Elf-cantrip følger sit eget species/source-valg.
- **Primary abilities:** de pinnede XPHB-klasser og EFA Artificer angiver egenskabsgrupperne; Fighter har alternativer, mens Monk/Paladin/Ranger har par. Anbefalingen er separat fra multiclass-minimum 13 og forhindrer ikke en startklasse med en lav score.

Kun navne, niveauer, tal og egne korte instruktioner bruges i ændringerne. Healer-fakta er kontrolleret mod den lokale pinnede `feats.json`; primære egenskaber mod klassernes metadata i `scripts/.source-cache/5etools-v1/class`.

## Rettelsernes regressioner

- `ability-advancement-reference.cjs`: alle 13 klasser, begge editions, AND/OR, capped multiclass, duplikerede/ukendte/ikke-tildelte levels, Artificer-version og ingen ændring af gemte data.
- `adobe-ability-reference-browser.cjs`: synlig multiclass-vejledning, standard array, Apply/Cancel, point/score-reference, gem/genåbn, desktop/mobil og axe.
- `adobe-field-adapter.cjs` og `adobe-native-feats-browser.cjs`: tomme navne åbner chooser; eksisterende tekster og featmekanik er særskilte.
- `character-paper-combat.cjs`: PHB/XPHB Healer, krydsvalgt feat-edition, 2024 Hermit-grant, ingen gratis HP/kit/dice, egne noter, skjul/gendan, continuation og overflow ved 12 optagne rækker.
- `adobe-healer-actions-browser.cjs`: synlig Cleric/Wisdom-guide, klik/Enter, draft/Cancel, featets navn/beskrivelse/Action, private save/reopen, uændrede ressourcer, skjul/gendan, mobil/axe, faktisk PDF og afvist kontrol fra en gammel session.
- `adobe-feat-reactions-browser.cjs`: de eksisterende Reaction-påmindelser, deres skjul/gendan, print og separate feat-ressourcer skal fortsat fungere efter den delte Action-menuændring.

`character-play-rules.cjs`, `adobe-field-adapter.cjs` og `adobe-personal-measurements-browser.cjs` dækker desuden tekstlige kropsmål, numerisk bagudkompatibilitet, tomme værdier, lange historier, privat portræt/symbol, Standard-roundtrip, mobil/axe, faktiske PDF-billeder og uændrede ressourcer samt særskilte 2024 multiclass-allowances.

Den eksisterende overflow-noteside bruges, hvis alle 12 Action-rækker indeholder spillertekst. Lange påmindelser følger den eksisterende PDF-notehenvisning frem for at blive mast ned i én papirrække. Ingen Firebase-regelændring eller datamigration er nødvendig; en ny privat liste husker skjulte feat-actions.

## Forløb som stadig ikke er demonstreret

Alle fem filer er nu visuelt samplet, og de konkrete viste arbejdsgange er sammenholdt med kode og tests. Metamagic, faktisk magic-item-attunement, companions/Wild Shape, Adventure Log, rest/recovery, alle side-/print-/reset-indstillinger og alle avancerede kontekstmenuer bliver ikke gennemført i de undersøgte billeder. Spell-valg er vist, og den færdige statiske spellsheet-side findes i den oprindelige PDF; videoens genereringsforløb afsluttes ikke synligt efter busy-indikatoren. Det er ikke en påstand om, at disse webfunktioner mangler; deres eksisterende kode/tests og åbne source-auditpunkter skal vurderes hver for sig.

For at godkende samme synlige reaktion i de manglende områder er der stadig brug for deres konkrete source-forløb, fx de konkrete Spell Sheet Options-, Units- og Metamagic-menuvalg og deres efterfølgende reaktioner. Den færdige statiske spellsheet-side er allerede tilgængelig. Mundtlige krav uden en synlig handling er ikke vurderet, da lyden ikke er transskriberet. Den samlede audit bevarer derfor sine delvise statusser og åbne menugrene. Der efterspørges ikke længere en generel rest af den første optagelse; alle fem uploadede dele er modtaget.

## Udgivet og verificeret

PR #303 leverede v161; PR #304 leverede v162. De respektive Hosting-deployments er gennemført, og 11 henholdsvis 10 ændrede offentlige HTML/JS-filer er verificeret byte for byte mod de testede commits. For v162 bestod 1.493 core-tests, 372 DOM-checks og alle 121 Adobe-browserforløb samt de øvrige GitHub-checks. Det er testbevis for webadfærden og regressionerne; det ophæver ikke de åbne source-menu- og 1:1-acceptpunkter.
