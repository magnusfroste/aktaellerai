# Äkta eller AI? – avslöja det falska (åk 7–9)

En skolapp för Skolappar.org om källkritik när bild, röst och video kan göras med AI. Eleven läser i sidled
(SIFT), letar AI-tecken i bilder – och lär sig att tecknen inte räcker –, genomskådar diagram som lurar,
bestämmer vad man gör vid falska röster och klipp, och ser i en modell vart det man delar tar vägen.
Alla konton, sajter, orter, företag och personer är påhittade.

Ren HTML, CSS och JavaScript utan byggsteg. `core.js` är Skolappars motor från startmallen "stationer"
(oförändrad), `content.js` är innehållet, `app.js` stationerna och `app.css` utseendet.

## Stationer
1. **Läs i sidled** – fyra inlägg ur 12. Magkänsla först, sen fyra flikar (sajtens Om oss, sök på avsändaren,
   sök på påståendet, hitta ursprunget) och ett beslut: går att lita på / lita inte på det / delvis – vinklat.
2. **AI-tecken** – fem genererade bilder (sex ställen som kan vara fel: klocka, skylt, örhängen, hand, staket,
   skuggor; 0–3 fel per bild, en bild utan fel). Tryck för att förstora och markera. Bilden utan fel lär ut att
   "inga tecken" inte betyder äkta.
3. **Grafen som lurar** – först en gissning och ett reglage (y-axelns start), sen fem uppgifter ur sex typer:
   avhuggen axel, utvald tidsperiod, litet urval (simulering med 500 slumpvis valda), samband och orsak,
   procent av små tal, bilddiagram där ytan växer i kvadrat. Siffrorna slumpas varje gång.
4. **Deepfake-larmet** – fyra situationer ur 12 (röstmeddelanden, samtal, klipp, bilder); sortera fyra kort
   i Gör / Gör inte, med förklaring vid varje kort. Säger tydligt att AI-detektorer inte är pålitliga.
5. **Dela eller inte?** – fem inlägg ur 15: Dela, Dela inte eller Kolla först; en nätverksmodell visar spridningen.
   Slutar med en spridningsprofil.
6. **Din källkoll** – åtta blandade frågor ur 27, ett försök, förklaring efter varje svar; profil per station.

Uppgifter som besvarats fel kommer tillbaka en gång i slutet av omgången (räknas inte i poängen).
Varje station slutar med "Det här kan du nu".

## Lgr22
- **SV.7-9.5.3** Hur man sovrar i en stor informationsmängd och prövar källors tillförlitlighet med ett källkritiskt förhållningssätt.
- **SV.7-9.3.6** Texter i digitala miljöer samt andra texter som kombinerar ord, bild och ljud. Språkliga och dramaturgiska komponenter samt hur uttrycken kan samspela med varandra, till exempel i filmiskt berättande, teaterföreställningar och webbtexter.
- **SH.7-9.6.2** Kritisk granskning av information, ståndpunkter och argument som rör samhällsfrågor i såväl digitala medier som i andra typer av källor.
- **SH.7-9.5.1** Hur media produceras, distribueras och konsumeras samt vilka möjligheter och svårigheter det kan innebära för mediernas roll i ett demokratiskt samhälle.

Även `curriculum.json`.

## Speldata
`window.skolappar?.event(...)`: `round_start` och `level` (stationens nummer 1–6) när en station startar,
`round_done` med procent när den är klar, `hint` vid fel svar, `sound_off` när ljudet stängs av.
