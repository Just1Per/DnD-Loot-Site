# Anden gennemgang af de fem Adobe-videoer

16. december 2026 · kontrolleret mod `main` ved `996f7d0823a100cf7bf2ff4176153ecd99c90175` (v162).

Den tættere gennemgang finder **fem konkrete forskelle**, som ikke var beskrevet tilstrækkeligt i [første videorapport](adobe-video-review-2026-12-16.md). Flere hører til allerede åbne punkter i funktionsauditten; de er nu afgrænset med konkrete kildeobservationer og kodehenvisninger. Dette er en analyse, ikke fem implementerede rettelser eller en godkendelse af fuld 1:1-adfærd.

**Opfølgning 22. december:** De fem indstillinger er siden implementeret i v164. Se [den konkrete webadfærd, afgrænsning og tests](adobe-sheet-settings.md). Vurderingerne nedenfor beskriver v162 ved selve gennemgangen; de annullerede kildeforløb er stadig ikke udført i Acrobat.

## Hvad der faktisk er gennemgået

Alle fem filers synlige afsnit er undersøgt med et billede hvert femte sekund. Hvert udtaget billede er visuelt gennemgået på kontaktark med tidsstempler. Startens korte menubesøg er desuden undersøgt hvert sekund fra 0:00 til 0:39. Udvalgte dialoger er genåbnet som billeder i original opløsning for at læse felter og knapper.

| Fil | Undersøgt afsnit på filens tidslinje | Billeder ved femsekunders gennemgang | Supplerende kontrol af sort indledning |
| --- | --- | ---: | --- |
| Første del | 0:00–8:27,47 | 102 | Ingen særskilt indledning |
| Anden del | 8:25–17:55,47 | 115 | Hvert femte sekund fra 0:00 til 8:25: alle 102 udtagne billeder sorte |
| Tredje del | 17:50–27:52,30 | 121 | Hvert 20. sekund fra 0:00 til 17:40: alle 54 billeder sorte |
| Fjerde del | 27:50–37:46,27 | 120 | Hvert 20. sekund fra 0:00 til 27:40: alle 84 billeder sorte |
| Femte del | 37:45–47:51,87 | 122 | Hvert 20. sekund fra 0:00 til 37:40: alle 114 billeder sorte |

De 580 billeder i hovedgennemgangen inkluderer fem sorte overgangsbilleder. De efterfølgende synlige billeder blev ikke sprunget over, heller ikke lange skriveforløb eller Acrobats afsluttende busy-visning. Senere filer beholder sorte intervaller foran fortsættelsen, så filernes samlede varighed skal ikke lægges sammen. Den præcise overgang mellem sorte og synlige billeder er ikke fastlagt.

Dette er en tættere **visuel billedgennemgang**, ikke afspilning af alle 30 billeder pr. sekund. En hændelse mellem billederne kan stadig være overset. Lydsporet er ikke vurderet eller transskriberet. Nye fund er sammenholdt med kode og den oprindelige PDFs feltmetadata; der er ikke udført en ny fuld browsertest af hjemmesiden eller kørt Adobe-dialogernes handlinger i Acrobat. Private karaktertekster, kildebilleder og videoer er ikke lagt i repoet.

## Fem konkrete forskelle

### 1. Auto/Manual pr. funktionsområde

**Kilde:** del 1, 0:27–0:30; læsbar dialog ved 0:30.

Adobe viser fem separate valg: Attacks, Background, Class, Feat og Race. Dialogen beskriver, at hvert område kan styres manuelt, og at automatisk behandling kan slås til igen. Dialogen annulleres i den undersøgte sekvens; den efterfølgende reaktion ved Apply er derfor ikke demonstreret.

**Web:** Der findes manuelle attacks, HP-metoder, ability-komponenter, modifier-felter og egne race-/feattekster. Det er ikke samme funktion som at stoppe automatisk behandling af et helt område. Den aktuelle Adobe-state og dens normalisering har ikke fem tilsvarende indstillinger, og arket har ingen samlet chooser til dem.

**Kodekontrol:** [Adobe-state og beregninger](../js/modules/character-adobe-engine.js), [feltadapter](../js/modules/character-adobe-fields.js), [klassevalg](../js/modules/character-adobe-class-ui.js) og [arkets kontrolpanel](../js/modules/character-adobe-stack-ui.js).

**Acceptpunkt:** Beskriv først præcist, hvilke værdier der fryses, og hvilke der stadig er mekanisk aktive ved et klasse-, feat-, race- eller background-skift. Implementeringen skal bevare spillertekst, kunne gendanne automatik uden dobbelte bonusser og have særskilte edition-/multiclass-tests. Et ekstra fritekstfelt afslutter ikke dette punkt. Kildens konkrete Apply/tilbage-til-auto-forløb mangler fortsat at blive udført og sammenlignet.

### 2. Source Material på det enkelte ark

**Kilde:** del 1, 0:16–0:18; læsbar hoveddialog ved 0:17. Dette korte besøg blev overset af den første rapport.

Dialogen viser inkluderede/ekskluderede bøger og yderligere afgrænsning af klasser, racer, backgrounds, background features, feats, våben, armor, ammunition, spells og creatures. Import af ekstra materiale er også synligt. Der ses ingen gennemført ændring med Apply.

**Web:** Edition-filtrering og DM'ens feat-katalog findes. [CampaignRules](../js/modules/campaign-rules.js) giver ikke et tilsvarende bogfilter pr. karakter og kategori. Valget af Artificer-version i klasse-popupen dækker kun det særtilfælde.

**Acceptpunkt:** En karakter skal kunne begrænse sit katalog inden for kampagnens tilladte valg, med synlige kildeangivelser og en forklaring på allerede gemte valg, som falder uden for filteret. En spillerindstilling må ikke udvide DM'ens tilladelser. Hvordan kilden genbehandler eksisterende valg ved Apply, er endnu ikke demonstreret. Kildens import af Acrobat-scripts er en særskilt platformfunktion; behovet for katalogfiltre indebærer ikke, at hjemmesiden skal køre uploadet JavaScript.

### 3. Klassens visningsnavn og sammensatte tekst

**Kilde:** del 1, 0:24–0:26; læsbar dialog ved 0:25.

Der er et særskilt tekstfelt pr. class-række til det navn, der vises på arket, samt samlet klassevisning og separator. Class, subclass, source og levels vælges separat. Et navn kan dermed være en præsentationsværdi ved siden af den mekaniske klasseidentitet.

**Web:** Class/Subclass, multiclass-rækker og level-fordeling findes. Førstesidens klassefelt er en canonical class-selector, og den beregnede tekst bygges fra class ID og level. Den gemte class-række har ingen separat visningsalias eller separator. Dette konkretiserer det tidligere åbne punkt om editable display text i backloggens v67-afsnit.

**Kodekontrol:** [Klassefeltets binding](../js/modules/character-adobe-fields.js), [klasse-popup](../js/modules/character-adobe-class-ui.js) og [normalisering af classLevels](../js/modules/character-adobe-engine.js).

**Acceptpunkt:** Et redigerbart præsentationsnavn skal kunne gemmes/genåbnes og udskrives, mens class ID, subclass, class level, ressourcer og spells beholder deres betydning. Tomt alias skal gendanne standardnavnet. Det konkrete samspil mellem fri tekst og kildens genkendelse er ikke afprøvet i optagelsen.

### 4. Organisationsfeltets forslag

**Kilde:** del 3, ca. 23:50–24:10, og del 5, ca. 39:25. Dropdown-pilen er synlig, og der skrives et eget organisationsnavn. Det udfyldte navn kopieres ikke til rapporten.

**Supplerende PDF-kontrol:** `Background_Faction.Text` er et redigerbart choice-felt med fem forslag: Emerald Enclave, Harpers, Lord's Alliance, Order of the Gauntlet og Zhentarim.

**Web:** Feltet er bundet som almindelig tekst til `profile.organization`. De 15 faction-symbol/banner/icon-varianter findes allerede i [ikonvælgeren](../js/modules/character-paper-icons-ui.js); det manglende er forslag i selve organisationsfeltet, ikke manglende symbol-upload eller en manglende ikonsamling. Adventure Logs separate faction-dropdown må ikke forveksles med dette felt.

**Acceptpunkt:** Tilbyd forslag og behold frit navn, private symboler og organisationsnoter. Videoen demonstrerer ikke, at valg af et navn automatisk ændrer symbolet; den kobling må ikke betegnes som konstateret kildeadfærd uden yderligere kontrol.

### 5. Reset whole sheet

**Kilde:** del 1, 0:09–0:11; læsbar bekræftelse ved 0:10.

Bekræftelsen omfatter hele arket, layout og importerede billeder. Et særskilt valg omfatter også importerede scripts og source-valg. Brugeren vælger No; intet faktisk reset-resultat vises.

**Web:** Der findes afgrænsede resets og sidehåndtering. Sletning af en side beholder indholdet efter brugerens udtrykkelige valg. Det er ikke et reset af hele karakterarket, og der er ingen tilsvarende samlet handling i [Adobe-kontrollerne](../js/modules/character-adobe-stack-ui.js) eller [view-controlleren](../js/modules/character-adobe-view.js).

**Acceptpunkt:** En eventuel samlet nulstilling skal have sin egen tydelige afgrænsning, preview/bekræftelse og privat lagring. Den må ikke ændre betydningen af Delete page eller utilsigtet slette kampagnens loot, deling eller DM-noter. Kildens reset af scripts har ikke et direkte web-modstykke. Optagelsen er tilstrækkelig til at konstatere den manglende dialog, men ikke til at godkende alle dens dataeffekter.

## Genkontrollerede funktioner, der allerede findes

| Kildeobservation | Vurdering mod v162 |
| --- | --- |
| Del 1, 0:31–0:32 og ca. 2:15: vægtindstillinger | De 12 vægtsektioner og bæreregler har allerede native dialog. Billedet ved 2:15 er vægtindstillinger, ikke en ny skill-menu |
| Del 1–2: ability-komponenter, primære egenskaber, standard array, point buy | Native editor og v161-vejledning findes; redigeringsbilleder med midlertidigt forbrug over 27 er ikke bevis på et godkendt point-buy-resultat |
| Del 1–2: armor, shield, weapons, AC, skills og gear-menu | Eksisterende beregninger, træning og native katalog-/gearvalg dækker de viste typer af handlinger; det er ikke godkendelse af samtlige katalogeffekter |
| Del 2, ca. 12:45–13:45: personality/ideal/bond/flaw | Egne korte forslag og bekræftet reset findes; kildens fulde prosa kopieres ikke |
| Del 2, ca. 16:35–17:15: Healer-valg og Action-påmindelse | Rettet i v161, inklusive separat 2014/2024-beskrivelse og passende Action/Utilize-påmindelse |
| Del 3, 19:10–24:20: personfelter med enheder | Height/Weight-tekst rettet i v162; tooltip ved 19:55 er hjælp til Height, ikke et konstateret manglende Age-tooltip |
| Del 3–4: længere historier, allierede, fjender og appearance | Redigerbare felter og privat persistence findes; syntetisk v162-regression dækker lange tekster og print-overflow |
| Del 4, ca. 35:25–35:30: portrætvalg og billede på arket | Privat upload og visning findes. Ekstern Paint-konvertering er ikke en manglende sheet-funktion |
| Del 5, 39:05: companion-menu | Menuen er synlig, men ingen creature-/familiar-/mount-gren gennemføres dér. Eksisterende companion-funktioner og resterende klasseskalering skal fortsat vurderes særskilt |
| Del 5, 39:25: symbol-menu | Faction-symbol/banner/icon, class og league-season-valg har webmodstykker. PDF som billedinput og yderligere source-reset-varianter står fortsat åbne |
| Del 5, 41:10–44:20: Sorcerer-/High Elf-/Cleric-spellvalg | Separate class/race/feat-kilder og native valg findes. 2014-tal kopieres ikke over i 2024. Det er ikke fastslået, at alle dialoger tilhører samme karakter |
| Del 5, 44:25–47:50: Acrobat busy | Ingen ny sheet-funktion eller færdigt interaktivt spell-output kan udledes. Den allerede uploadede PDFs side 5 giver stadig den færdige statiske spellsheet-reference |

Henviste funktioner og tidligere testresultater er dokumenteret i [første rapport](adobe-video-review-2026-12-16.md). Denne anden gennemgang genkører ikke de 121 browserforløb og forhøjer ingen funktionsfamilie til complete.

## Åbne acceptpunkter efter denne gennemgang

De fem forskelle ovenfor skal indgå i det videre arbejde. Derudover står de tidligere identificerede globale afstands-/height-units, resterende Spell Sheet Options/glossary-, layout-, print- og reset-grene åbne. Metric weight og fri Height/Weight-tekst afslutter ikke global enhedskonvertering. Metamagic, faktisk attunement, rest/recovery og de enkelte companion-grenes slutresultater er fortsat ikke demonstreret af disse billedsekvenser; det betyder ikke, at webfunktionerne mangler.

Anbefalet rækkefølge: særskilt klassealias og organisationsforslag, derefter afgrænsede katalogfiltre, Auto/Manual med præcis tilstandshåndtering og til sidst samlet reset. De små præsentationsvalg kan færdiggøres uafhængigt af de større automatik- og databeslutninger. 2024 skal fortsat følge de pinnede 2024-regler, også når videoens gamle regler giver andre bonusser, subclass-niveauer, spell-antal eller feat-effekter.

Alle 23 funktionsfamilier bevarer deres hidtidige status: 21 partial og to needs-review. Rapporten gør de åbne punkter mere konkrete; den skjuler dem ikke bag beståede webtests.

## Kontrol af denne dokumentationsændring

De otte checks i `tests/adobe-function-parity.cjs` og `tests/adobe-parity-analysis.cjs` består: de eksisterende audits er reproducerbare, manglende evidens og falsk fuld parity afvises, og PDF-kode/kildeprosa eksporteres ikke som auditbevis. De 64 lokale links i de tre berørte dokumenter er kontrolleret uden brud, og `git diff --check` består. Ingen appkode, Firebase-regler eller produktionsdata er ændret i denne opfølgning.
