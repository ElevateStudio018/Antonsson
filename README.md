# The Popping Company: 20 UX-designpaket

Grov analys av thepoppingcompany.se och 20 klickbara startsidor, en per designriktning.

- `index.html` – översikt: nuläge, styrkor, problem, möjligheter och alla 20 paket.
- `paket/NN-namn/` – varje paket som en fungerande startsida (mobil först, 390/768/1440 px).
- `assets/base.css` – gemensam bas. Varje paket styrs av tokens i sin egen `:root` plus en signaturdel längst ner.
- `assets/app.js` – korg och fraktmätare, flikar, smakguide, presentväljare, katalogfilter, timer, privat/företag. Inget skickas någonstans.
- `build/` – källan. `data.mjs` är underlaget från dagens sajt, `packages.mjs` de 20 paketen, `build.mjs` mallarna.

## Bygga

```
node build/build.mjs
```

Öppna sedan `index.html` direkt i webbläsaren eller servera mappen statiskt.

## Underlag

Priser, lagerstatus, fakta och bilder är avlästa från thepoppingcompany.se den 5 december 2026. Bilderna laddas från företagets egen CDN. AI-genererade bilder från dagens sajt används inte. Saknade uppgifter (bolagsform, org.nr, adress, gällande telefonnummer, smakbeskrivningar) är utelämnade, inte påhittade.

Sidorna har `noindex` eftersom de är koncept.
