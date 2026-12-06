# The Popping Company · Seriously good popcorn

Konceptsajt för The Popping Company. En sida, ett formspråk: krämvitt papper, svart bläck och kärnornas egna färger (Big Yellow, Perfect Mix, Red, Blue, White Mini).

- `index.html` – hela sajten: hero, sortväljare, skillnaden, tre sätt att poppa, butik med filter, present, historia, siffror, återförsäljare, frågor och nyhetsbrev.
- `assets/site.css` – allt formspråk. Fraunces (display) och Instrument Sans (text).
- `assets/site.js` – korg med fraktmätare (sparas i webbläsaren), sortväljare, filter, bevakning av slutsålda varor. Inga bibliotek.
- `assets/img/` – företagets egna produktfoton, frilagda och konverterade till WebP.

## Förslag 2 · butik

`forslag-butik/` är en butik i nordisk storbutiksstil med fyra sidor som delar header, megameny, korg och sidfot:

- `index.html` – film överst, familjen, kategorier, bästsäljare, sortguiden "Hitta er sort", kampanjblock, recensioner, erbjudanden, citat, "Från fält till burk" och återförsäljare.
- `kategori-<id>.html` (sorter, storpack, kits, kryddor, tillbehor, erbjudanden, bastsaljare) – färdigbyggd kategorisida med sortering och lagerfilter.
- `produkt-<handle>.html` – färdigbyggd produktsida med bildgalleri, antal, leveransinfo, beskrivning, recensioner, "Passar bra med", OG-taggar och strukturerad produktdata (JSON-LD).
- `varfor-byta.html` – beslutsunderlag: mätningar av dagens sajt (6 december 2026), vad som går att laga utan byte, vad ett nytt Shopify-tema ger, plan och förbehåll.
- `produkt.html` och `kategori.html` skickar bara gamla länkar (`?p=` / `?c=`) vidare.

Allt innehåll finns i HTML:en. JavaScript lägger bara till korg, sök, megameny, sortering och rörelse, så sidorna fungerar och kan delas och indexeras även utan skript.
- `korg.html` – varukorg med frakt och summering. Kassan länkar vidare till den riktiga butiken.

Säsongen (jul, sommar, övrigt) styr toppraden och kampanjblocket automatiskt efter månad.

Sidorna byggs av `tools/bygg-butik.py` från `tools/butik-produkter.json`, en ögonblicksbild av butikens produktdata (priser, lager, texter) från den 6 december 2026. Kör `python3 tools/bygg-butik.py` efter ändringar. Produktfotona i `assets/shop/` är butikens egna. 1 kg Blue saknar produktfoto i butiken och visas inte. Recensionerna i `tools/butik-recensioner.json` är butikens egna (snitt 4,54 av 5 från 284 recensioner, med ett urval verifierade köp). Produktsidorna hos butiken visar samma "4.8 · 21 recensioner" på alla produkter, så den siffran används inte. Formspråket finns i `assets/butik.css` och logiken i `assets/butik.js`.

Öppna `index.html` direkt i webbläsaren. Inget byggsteg.

## Underlag

Priser, lagerstatus, fakta och bilder är hämtade från thepoppingcompany.se den 5 december 2026. Bilder, produktnamn och varumärke tillhör The Popping Company. Saknade uppgifter (bolagsform, org.nr, adress, smakbeskrivningar, pris på Outdoor Popper) är utelämnade, inte påhittade. Sidan har `noindex` eftersom den är ett koncept.

De tidigare 20 designpaketen finns kvar i git-historiken (commit de4b2bb).
