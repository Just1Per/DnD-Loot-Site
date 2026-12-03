# Stabil browserinstallation i GitHub Actions

3. december 2026. Browserjobs bruger nu den fælles handling
[setup-browser](../.github/actions/setup-browser/action.yml). Den gælder engine/DOM,
de tre Adobe-shards, de tre site-browser-shards, palette-jobbet og katalogets
visual review. Playwright-version, testmanifester og krævede regressioner bevares.

## Konkrete fejl

- [Adobe-job 140391303888](https://github.com/Just1Per/DnD-Loot-Site/actions/runs/45964949105/job/140391303888)
  stoppede før teststart: Microsofts Ubuntu-repository returnerede HTTP 403 under
  Playwrights generelle `apt-get update`. Browseren bruger ingen Microsoft-pakker.
- [Engine-job 139813312761](https://github.com/Just1Per/DnD-Loot-Site/actions/runs/45792006429/job/139813312761)
  stoppede under opdatering af Ubuntu-indekser med `File has unexpected size` og
  `Mirror sync in progress?`. Genkørsel hjalp, men krævede en manuel handling.

## Pakkekilder og integritet

[prepare-browser-apt.sh](../.github/scripts/prepare-browser-apt.sh) kræver den
fastlåste Ubuntu 24.04/noble-runner. Den vælger HTTPS-kilderne `main` og `universe`
fra det officielle Ubuntu-arkiv, inklusive updates, backports og security.
Ubuntu-arkivets eksisterende keyring bruges med `Signed-By`; `By-Hash: force`
henter indhold efter hash fra de signerede metadata under spejlsynkronisering.

Jobbets APT-konfiguration peger kun på den nye Ubuntu-kildefil. Runnerens
oprindelige kildefiler og keyrings omskrives ikke. De eksisterende Ubuntu-indekser
kan genbruges; oversættelsesindekser hentes ikke. `APT::Update::Error-Mode "any"`
kræver, at opdateringen lykkes, så fejl ikke skjules bag en gammel pakkeliste.
Netværkskald har 20 sekunders timeout og højst to interne APT-genforsøg.
Konfigurationen gælder kun den midlertidige CI-runner og bruges ikke på udviklerens
maskine, Hosting eller i Firebase.

## Begrænsede genforsøg

[install-browser.cjs](../.github/scripts/install-browser.cjs) kører to faser:

1. Systembiblioteker og fonte vælges af projektets installerede, fastlåste
   Playwright. Derefter installeres `poppler-utils` fra de samme signerede
   Ubuntu-indekser. Fasen kører med sudo, højst 150 sekunder pr. forsøg.
2. Chromium hentes af samme Playwright-version som den almindelige runnerbruger.
   Fasen har højst 60 sekunder pr. forsøg og installerer ikke OS-pakker igen.

Hver fase har højst **to forsøg** med fem sekunders pause. Kun genkendte
netværks-, download-, timeout- og spejlsynkroniseringsfejl udløser et nyt forsøg.
Signatur-, certifikat-, rettigheds-, konfigurations- og pakkevalgsfejl stopper
med en fejlstatus. Et udtømt genforsøg stopper jobbet; senere faser starter ikke.
GNU timeout stopper hele installationsprocesgruppen, med SIGKILL efter fem
sekunder ved behov. Den samlede installergrænse er under otte minutter.

**Testfejl genkøres ikke automatisk.** Testkommandoerne ligger efter installationen
og er uændrede. Begge browsermatricer har fortsat `fail-fast: false`, og alle
engine-, browser-, Adobe-, adgangs-, Hosting- og palettegrupper skal bestå.

## Diagnose og vedligeholdelse

Installationsrapporterne ligger sammen med de eksisterende UI-artefakter:

- `browser-install.log`: output og tydelige fase-/forsøgsmarkører.
- `browser-install.json`: commit/run-ID, fase, forsøg, varighed, exitkode,
  timeout/signal, vurderet mulighed for genforsøg og samlet successtatus.

Et grønt resultat kræver, at begge faser lykkes. En rapport med `success: false`
eller en fase, der ikke er startet, må ikke behandles som en gennemført installation.
Katalogets visual review uploader også rapporterne ved installationsfejl.

Lokale kontroller uden pakkeinstallation eller produktionskald:

```sh
node --test tests/ci-apt-setup.cjs tests/ci-browser-install.cjs
```

De omfatter APTs rigtige URI-opløsning i en midlertidig mappe, bevarede originale
repositories, gyldige/ugyldige runner-versioner, midlertidige og permanente fejl,
begrænsede genforsøg, procesgruppe-timeout, system/PDF-rækkefølge og fælles
workflow-dækning. Den faktiske Ubuntu-installation valideres i GitHub Actions.
Ved en fremtidig opdatering af Playwright eller Ubuntu-image skal understøttet OS,
pakkekilder og disse kontroller afstemmes sammen.
