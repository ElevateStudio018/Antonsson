// Bygger översikten och de 20 paketsidorna till statisk HTML.
// Kör: node build/build.mjs
import { mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CDN, IMG, PRODUCTS, FACTS, STORY, METHODS, JOURNAL, FAQ, SHOP } from './data.mjs';
import { PACKAGES } from './packages.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const P = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const kr = (n) => `${n.toLocaleString('sv-SE')} kr`;

// ---------- Bild ----------
function img(key, { sizes = '100vw', w = 800, cls = '', eager = false } = {}) {
  const m = IMG[key];
  const src = (x) => `${CDN}${m.f}.jpg?width=${x}`;
  const set = [400, 800, 1200, 1600].map((x) => `${src(x)} ${x}w`).join(', ');
  const h = Math.round(w / m.r);
  return `<img class="${cls}" src="${src(w)}" srcset="${set}" sizes="${sizes}" width="${w}" height="${h}" alt="${esc(m.alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}>`;
}

// ---------- Små byggstenar ----------
let SEC = 0; // sektionsräknare per sida (för numrerade riktningar)
let T = {};
function head(label, title, { tag = 'h2', cls = '' } = {}) {
  SEC += 1;
  const num = T.numbered ? `<span class="num">${String(SEC).padStart(2, '0')} /</span> ` : '';
  return `<header class="sh ${cls}"><p class="label">${num}${label}</p><${tag} class="h2">${title}</${tag}></header>`;
}
function stock(p) {
  if (p.sold === true) return `<span class="stock out">Slutsåld</span>`;
  if (p.sold === false) return `<span class="stock in">I lager</span>`;
  return '';
}
function priceTag(p) {
  if (p.p == null) return `<span class="price">Pris i butiken</span>`;
  return `<span class="price">${kr(p.p)}${p.was ? ` <s>${kr(p.was)}</s>` : ''}</span>`;
}
function buy(p, { small = false } = {}) {
  const c = small ? 'btn btn-s' : 'btn';
  if (p.p == null) return `<a class="${c} btn-line" href="${p.url}">Se Outdoor Popper</a>`;
  if (p.sold === true) return `<button class="${c} btn-line" type="button" data-watch aria-pressed="false">Bevaka</button>`;
  return `<button class="${c}" type="button" data-add="${p.id}" data-price="${p.p}" data-name="${esc(p.n)}">Lägg i korgen</button>`;
}
function card(p, { sizes = '(min-width: 1024px) 25vw, 50vw' } = {}) {
  return `<article class="card">
    <a class="card-img tile" href="${p.url}">${p.img ? img(p.img, { sizes, w: 600 }) : `<span class="noimg">${esc(p.n)}</span>`}${stock(p)}</a>
    <div class="card-body"><h3 class="h4"><a href="${p.url}">${esc(p.n)}</a></h3><p class="meta">${p.cat}${p.w ? ` · ${p.w >= 1000 ? '1 kg' : p.w + ' g'}` : ''}</p>${priceTag(p)}</div>
    ${buy(p, { small: true })}
  </article>`;
}
const meter = (cls = '') => `<div class="meter ${cls}" data-meter><div class="meter-row"><span data-meter-text>${kr(FACTS.freeShip)} kvar till fri frakt</span><span class="meter-sum" data-meter-sum>0 kr</span></div><div class="meter-bar"><span data-meter-bar></span></div></div>`;
const cartIcon = `<a class="cart" href="${SHOP}/cart" aria-label="Varukorg"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M3 4h2l2.4 11h10.2L20 7H6.3" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="9" cy="19.5" r="1.3" fill="currentColor"/><circle cx="17" cy="19.5" r="1.3" fill="currentColor"/></svg><span class="cart-n" data-cart-count>0</span></a>`;
const logo = (cls = '') => `<a class="logo ${cls}" href="./" aria-label="The Popping Company, till start"><img src="${CDN}ThePopping_Company_svart.png?width=400" width="200" height="27" alt="The Popping Company"></a>`;
const navLinks = [
  ['Produkter', `${SHOP}/collections/produkter`], ['Om oss', `${SHOP}/pages/om-oss`], ['Återförsäljare', `${SHOP}/pages/bli-aterforsaljare`], ['Kontakt', `${SHOP}/pages/kontakta-oss`],
];
const prodMenu = `<li class="dd"><button type="button" class="dd-btn" aria-expanded="false">Produkter</button><ul class="dd-list">${['Kits', 'Singelprodukter', 'Kryddor', 'Tillbehör'].map((c) => `<li><a href="${SHOP}/collections/${c.toLowerCase().replace('ö', 'o')}">${c}</a></li>`).join('')}<li><a href="${SHOP}/collections/bastsaljare">Bästsäljare</a></li></ul></li>`;
const linksHtml = prodMenu + navLinks.slice(1).map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('');
const burger = `<button class="burger" type="button" aria-expanded="false" aria-controls="mnav" data-menu><span></span><span></span><span class="sr">Meny</span></button>`;
const mobileNav = `<div class="mnav" id="mnav" hidden><ul>${['Kits', 'Singelprodukter', 'Kryddor', 'Tillbehör'].map((c) => `<li><a href="${SHOP}/collections/${c.toLowerCase().replace('ö', 'o')}">${c}</a></li>`).join('')}${navLinks.slice(1).map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul><p class="mnav-contact"><a href="mailto:${FACTS.email}">${FACTS.email}</a><br>${FACTS.hours}</p></div>`;

// ---------- Navigation ----------
const NAV = {
  n0: () => `<header class="nav n0"><div class="wrap nav-in">${logo()}<nav aria-label="Huvudmeny"><ul class="links">${linksHtml}</ul></nav><div class="nav-r">${cartIcon}${burger}</div></div>${mobileNav}</header>`,
  n1: () => `<header class="nav n1" data-solid><div class="wrap nav-in">${logo('logo-inv')}<nav aria-label="Huvudmeny"><ul class="links">${linksHtml}</ul></nav><div class="nav-r">${cartIcon}${burger}</div></div>${mobileNav}</header>`,
  n2: () => `<header class="nav n2"><div class="wrap nav-in">${logo()}<div class="nav-r">${cartIcon}<button class="menu-word" type="button" aria-expanded="false" aria-controls="full" data-full>Meny</button></div></div>
    <div class="full" id="full" hidden><div class="wrap full-in"><ul>${[['Kits', 'kits'], ['Sorter', 'singelprodukter'], ['Kryddor', 'kryddor'], ['Tillbehör', 'tillbehor']].map(([t, s]) => `<li><a href="${SHOP}/collections/${s}">${t}</a></li>`).join('')}${navLinks.slice(1).map(([t, u]) => `<li><a href="${u}">${t}</a></li>`).join('')}</ul><div class="full-c"><p class="label">Kontakt</p><p><a href="mailto:${FACTS.email}">${FACTS.email}</a></p><p>${FACTS.hours}</p><p><a href="${FACTS.instagram}">Instagram</a> · <a href="${FACTS.youtube}">YouTube</a></p></div></div></div></header>`,
  n3: () => `<header class="nav n3"><div class="topbar"><div class="wrap topbar-in"><span>Fri frakt över ${kr(FACTS.freeShip)}</span><span class="hide-s">${FACTS.hours} · <a href="mailto:${FACTS.email}">${FACTS.email}</a></span></div></div><div class="wrap nav-in">${logo()}<nav aria-label="Huvudmeny"><ul class="links">${linksHtml}</ul></nav><div class="nav-r">${T.navMeter ? '' : ''}${cartIcon}${burger}</div></div>${mobileNav}${meter('meter-nav')}</header>`,
  n4: () => `<header class="nav n4"><div class="wrap nav-in">${logo()}<div class="mode" role="group" aria-label="Välj ingång"><button type="button" data-mode="privat" aria-pressed="false">Privat</button><button type="button" data-mode="foretag" aria-pressed="true">Företag</button></div><nav aria-label="Huvudmeny"><ul class="links">${linksHtml}</ul></nav><div class="nav-r">${cartIcon}${burger}</div></div>${mobileNav}</header>`,
};

// ---------- Hero ----------
const cta = (t = 'Se hela sortimentet', u = `${SHOP}/collections/produkter`) => `<a class="btn" href="${u}">${t}</a>`;
const tl = (t = 'Vår historia', u = '#story') => `<a class="tlink" href="${u}">${t}</a>`;
const HERO = {
  h0: (k) => `<section class="hero h0">${img(k.heroImg, { eager: true, w: 1600, cls: 'cover' })}<div class="h0-shade"></div><div class="wrap h0-in"><span class="rule"></span><h1 class="h1">${k.h1}</h1><div class="actions">${cta()}${tl()}</div></div></section>`,
  h1: (k) => `<section class="hero h1s" style="--hbg:${k.heroBg};--hink:${k.heroInk}"><div class="h1s-text"><p class="label">${FACTS.slogan}</p><h1 class="h1">${k.h1}</h1><div class="actions">${cta()}${tl()}</div></div><div class="h1s-img${k.heroTile ? ' tile' : ''}">${img(k.heroImg, { eager: true, w: 1200, sizes: '(min-width: 900px) 45vw, 100vw', cls: k.heroTile ? 'contain' : 'cover' })}</div></section>`,
  h2: (k) => `<section class="hero h2s"><div class="wrap"><div class="h2s-text"><h1 class="h1">${k.h1}</h1><div class="actions">${cta()}${tl()}</div></div></div><div class="wrap h2s-img">${img(k.heroImg, { eager: true, w: 1600, sizes: '(min-width: 1440px) 1340px, 100vw', cls: 'cover' })}</div></section>`,
  h3: (k) => `<section class="hero h3s"><div class="wrap h3s-in"><div class="h3s-main"><h1 class="h1">${k.h1}</h1><p class="lead">${FACTS.sub}</p><div class="actions">${cta()}${tl()}</div></div><div class="h3s-img">${img(k.heroImg, { eager: true, w: 900, sizes: '(min-width: 900px) 33vw, 100vw', cls: 'cover' })}</div><aside class="h3s-list" aria-label="Omskrivet i"><p class="label">Omskrivet i</p><ul>${FACTS.press.map((x) => `<li>${x}</li>`).join('')}</ul></aside></div></section>`,
  h4: (k) => `<section class="hero h4s"><div class="wrap"><p class="label">${FACTS.slogan}</p><h1 class="h1">${k.h1}</h1><div class="h4s-foot"><p class="lead">Ett avsnitt av Shark Tank, en familjefarm i USA och en container med 17 ton kärnor. Nu poppas de i Sverige.</p><div class="actions">${tl('Läs historien', '#story')}${cta('Handla', `${SHOP}/collections/produkter`)}</div></div></div></section>`,
  h4quiz: (k) => `<section class="hero h4q"><div class="wrap h4q-in"><div><p class="label">Smakguiden · tre frågor</p><h1 class="h1">${k.h1}</h1><p class="lead">Svara på tre frågor så föreslår vi en start. Det tar under en minut.</p></div>${quiz()}</div></section>`,
  h4board: (k) => `<section class="hero h4b"><div class="wrap"><p class="label">${FACTS.slogan}</p><h1 class="h1">${k.h1}</h1><p class="lead">Kärnor, kryddor och tillbehör. Allt på en tavla.</p></div></section>`,
  h4cat: (k) => `<section class="hero h4c"><div class="wrap h4c-in"><div><h1 class="h1">${k.h1}</h1><p class="lead">${PRODUCTS.length} produkter. Filtrera på kategori och lager, eller sortera på pris.</p></div>${meter()}</div></section>`,
  h5: (k) => `<section class="hero h5s"><div class="h5s-strips">${k.heroImgs.map((x, i) => `<div class="strip">${img(x, { eager: i === 1, w: 800, sizes: '(min-width: 900px) 33vw, 33vw', cls: 'cover' })}</div>`).join('')}</div><div class="wrap h5s-text"><h1 class="h1">${k.h1}</h1><div class="actions">${cta('Välj din färg', '#sorter')}</div></div></section>`,
  h6: (k) => `<section class="hero h6s"><div class="wrap h6s-top"><p class="label">The Popping Company</p><p class="h6s-num">${FACTS.customers}</p><h1 class="h1">${k.h1}</h1><p class="lead">nöjda kunder har poppat våra kärnor. Handla direkt i rutnätet.</p></div><div class="h6s-row" tabindex="0" aria-label="Produkter i sidled">${['yellow', 'mix', 'red', 'blue', 'white', 'christmas', 'popper'].map((id) => `<a class="h6s-item tile" href="${P[id].url}">${img(P[id].img, { w: 400, sizes: '240px' })}<span>${esc(P[id].n)}</span></a>`).join('')}</div></section>`,
  h7: (k) => `<section class="hero h7s"><div class="h7s-img${k.heroTile ? ' tile' : ''}">${img(k.heroImg, { eager: true, w: 1600, cls: k.heroTile ? 'contain' : 'cover' })}</div><div class="wrap"><div class="h7s-panel"><h1 class="h1">${k.h1}</h1><dl class="facts"><div><dt>Kunder</dt><dd>${FACTS.customers}</dd></div><div><dt>Fri frakt från</dt><dd>${kr(FACTS.freeShip)}</dd></div><div><dt>Återförsäljare</dt><dd>${FACTS.resellers}</dd></div></dl><div class="actions">${cta(k.slug === 'gavobordet' ? 'Hitta en present' : 'Bygg filmkvällen', k.slug === 'gavobordet' ? '#gava' : '#bygg')}</div></div></div></section>`,
  h8app: (k) => `<section class="hero h8s"><div class="wrap"><h1 class="h1">${k.h1}</h1>${meter()}</div></section>`,
};

// ---------- Interaktiva moduler ----------
function quiz() {
  return `<form class="quiz" data-quiz>
    <fieldset><legend>1. Hur poppar ni?</legend>${['Micro', 'Kastrull', 'Öppen eld'].map((x, i) => `<label><input type="radio" name="how" value="${i}" required> ${x}</label>`).join('')}</fieldset>
    <fieldset><legend>2. För vem?</legend>${['Oss själva', 'En present'].map((x, i) => `<label><input type="radio" name="who" value="${i}" required> ${x}</label>`).join('')}</fieldset>
    <fieldset><legend>3. Budget</legend>${['Under 200 kr', '200–500 kr', 'Över 500 kr'].map((x, i) => `<label><input type="radio" name="bud" value="${i}" required> ${x}</label>`).join('')}</fieldset>
    <button class="btn" type="submit">Visa förslag</button>
    <div class="quiz-out" data-quiz-out aria-live="polite"></div>
  </form>`;
}

// ---------- Sektioner ----------
const S = {
  methods: () => `<section class="sec sp-m methods" id="metod"><div class="wrap">${head('Tillagning', 'Tre sätt att poppa')}<ol class="mlist">${METHODS.map((m, i) => `<li><span class="mi">0${i + 1}</span><div><h3 class="h3">${m.t}</h3><p>${m.d}</p></div><a class="tlink" href="${P[m.prod].url}">${P[m.prod].n}</a></li>`).join('')}</ol></div></section>`,

  methodsTabs: () => {
    const order = [2, 0, 1];
    return `<section class="sec sp-l mtabs" id="metod"><div class="wrap">${head('Tillagning', 'Välj eld, micro eller kastrull')}<div class="tabs" data-tabs><div class="tab-list" role="tablist">${order.map((i, n) => `<button role="tab" type="button" id="t${i}" aria-controls="p${i}" aria-selected="${n === 0}">${METHODS[i].k}</button>`).join('')}</div>${order.map((i, n) => { const m = METHODS[i]; const pr = P[m.prod]; return `<div class="tab-panel" role="tabpanel" id="p${i}" aria-labelledby="t${i}"${n ? ' hidden' : ''}><div class="tp-img tile">${img(m.img, { w: 900, sizes: '(min-width: 900px) 50vw, 100vw', cls: 'contain' })}</div><div class="tp-text"><h3 class="h3">${m.t}</h3><p>${m.d}</p><p class="label">Ni behöver</p><ul class="need"><li><span>${pr.n}</span>${priceTag(pr)}</li><li><span>${P.yellow.n} 380 g</span>${priceTag(P.yellow)}</li></ul>${buy(pr)}</div></div>`; }).join('')}</div></div></section>`;
  },

  grid: () => { const ids = ['yellow', 'white', 'christmas', 'kgyellow', 'mix', 'red', 'tasting', 'popper']; return `<section class="sec sp-m grid-sec" id="sortiment"><div class="wrap">${head('Bästsäljare', 'Kärnor, kits och tillbehör')}<div class="grid">${ids.map((id) => card(P[id])).join('')}</div><p class="more">${tl('Visa alla produkter', `${SHOP}/collections/produkter`)}</p></div></section>`; },

  claims: () => `<section class="sec sp-s claims"><div class="wrap claims-in"><p class="claims-h">${FACTS.diff}</p><ul>${FACTS.claims.map((c) => `<li>${c}</li>`).join('')}</ul></div></section>`,

  story: () => `<section class="sec sp-l story" id="story"><div class="wrap">${head('Vår historia', 'Från köksbordet i Åre')}<ol class="tline">${STORY.map((s) => `<li><p class="label">${s.k}</p><h3 class="h3">${s.t}</h3><p>${s.d}</p></li>`).join('')}</ol><p>${tl('Läs hela historien', `${SHOP}/pages/om-oss`)}</p></div></section>`,

  storyLong: () => `<section class="sec sp-l storyL" id="story"><div class="wrap storyL-in"><div class="storyL-img">${img('family', { w: 900, sizes: '(min-width: 900px) 40vw, 100vw', cls: 'cover' })}<p class="caption">Familjen bakom The Popping Company.</p></div><div class="storyL-text">${head('Vår historia', 'Fortfarande vid köksbordet')}${STORY.map((s) => `<div class="storyL-row"><p class="label">${s.k}</p><div><h3 class="h3">${s.t}</h3><p>${s.d}</p></div></div>`).join('')}<p>${tl('Läs hela historien', `${SHOP}/pages/om-oss`)}</p></div></div></section>`,

  feature: () => `<section class="sec sp-m feature"><div class="wrap feature-in"><div class="feature-img tile">${img('founders', { w: 1200, sizes: '(min-width: 900px) 60vw, 100vw', cls: 'contain' })}</div><div class="feature-text"><p class="label">Founder’s Favorites</p><h2 class="h2">Grundarens egna favoriter</h2><p>Ett handplockat urval av bästsäljarna, samlat i ett kit.</p>${priceTag(P.founders)} ${stock(P.founders)}<div class="actions">${buy(P.founders)}</div></div></div></section>`,

  list: () => { const ids = ['yellow', 'mix', 'red', 'blue', 'white', 'salt', 'chili', 'sour']; return `<section class="sec sp-m plist" id="sortiment"><div class="wrap">${head('Sortiment', 'Sorter och kryddor')}<ul class="rows">${ids.map((id) => { const p = P[id]; return `<li><a class="row-name" href="${p.url}">${esc(p.n)}</a><span class="row-meta">${p.cat}${p.w ? ` · ${p.w} g` : ''}</span>${stock(p)}${priceTag(p)}${buy(p, { small: true })}</li>`; }).join('')}</ul></div></section>`; },

  press: () => `<section class="sec sp-s press"><div class="wrap press-in"><p class="label">Omskrivet i</p><ul>${FACTS.press.map((x) => `<li>${x}</li>`).join('')}</ul></div></section>`,

  sortpicker: () => { const ids = ['yellow', 'mix', 'red', 'blue', 'white']; return `<section class="sec sp-l picker" id="sorter"><div class="wrap">${head('Sortväljaren', 'Välj en färg')}<div class="pick" data-pick><div class="pick-list" role="tablist">${ids.map((id, i) => `<button role="tab" type="button" aria-selected="${i === 0}" aria-controls="pk-${id}" style="--hue:${P[id].hue}"><span class="dot"></span>${P[id].n}</button>`).join('')}</div>${ids.map((id, i) => { const p = P[id]; return `<div class="pick-panel" role="tabpanel" id="pk-${id}"${i ? ' hidden' : ''} style="--hue:${p.hue}"><div class="pick-img tile">${img(p.img, { w: 800, sizes: '(min-width: 900px) 40vw, 100vw', cls: 'contain' })}</div><div class="pick-text"><h3 class="h3">${p.n}</h3><p class="meta">380 g gourmetkärnor</p>${priceTag(p)} ${stock(p)}<div class="actions">${buy(p)}</div></div></div>`; }).join('')}</div></div></section>`; },

  ticker: () => { const words = ['Big Yellow', 'Perfect Mix', 'Red', 'Blue', 'White Mini', 'Popcornsalt', 'Chili Cheese', 'Sourcream & Chives']; const run = words.map((w) => `<span>${w}</span>`).join(''); return `<div class="ticker" aria-hidden="true"><div class="ticker-run">${run}${run}</div></div>`; },

  swatch: () => { const ids = ['yellow', 'mix', 'red', 'blue', 'white']; return `<section class="sec sp-m swatch"><div class="wrap">${head('Sorterna', 'Kärnornas egna färger')}<ul class="sw">${ids.map((id) => { const p = P[id]; return `<li style="--hue:${p.hue}"><span class="sw-c"></span><a href="${p.url}" class="sw-n">${p.n}</a>${priceTag(p)}${stock(p)}</li>`; }).join('')}</ul></div></section>`; },

  builder: () => { const steps = [['Sort', ['yellow', 'white', 'kgyellow']], ['Krydda', ['salt', 'chili', 'sour']], ['Popper', ['popper', 'outdoor']]]; return `<section class="sec sp-l builder" id="bygg"><div class="wrap builder-in"><div>${head('Bygg filmkvällen', 'Sort, krydda, popper')}<p class="lead">Välj en sak i varje steg. Mätaren visar hur långt det är kvar till fri frakt.</p>${meter()}</div><div class="steps">${steps.map(([t, ids], i) => `<fieldset class="step"><legend><span class="mi">0${i + 1}</span> ${t}</legend>${ids.map((id) => { const p = P[id]; const dis = p.sold === true || p.p == null; return `<label class="opt${dis ? ' dis' : ''}"><input type="radio" name="b${i}" value="${id}" data-bprice="${p.p ?? 0}"${dis ? ' disabled' : ''}><span>${esc(p.n)}</span>${p.p == null ? '<em>Se pris i butiken</em>' : p.sold ? '<em>Slutsåld</em>' : `<em>${kr(p.p)}</em>`}</label>`; }).join('')}</fieldset>`).join('')}<button class="btn" type="button" data-builder>Lägg valen i korgen</button></div></div></section>`; },

  scroll: () => { const ids = ['christmas', 'founders', 'tasting', 'starter', 'yellow', 'white', 'popper', 'kgyellow']; return `<section class="sec sp-m hscroll"><div class="wrap">${head('Kits och sorter', 'Kvällens meny')}</div><div class="hs-row" tabindex="0" aria-label="Produkter i sidled">${ids.map((id) => card(P[id], { sizes: '280px' })).join('')}</div></section>`; },

  table: () => { const ids = PRODUCTS.filter((p) => p.cat !== 'Kits' || p.p).map((p) => p.id); return `<section class="sec sp-m ptable" id="sortiment"><div class="wrap">${head('Sortiment', 'Allt i en tabell, med kilopris')}<div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Produkt</th><th scope="col">Kategori</th><th scope="col">Vikt</th><th scope="col" class="r">Pris</th><th scope="col" class="r">Kilopris</th><th scope="col">Status</th><th scope="col"><span class="sr">Köp</span></th></tr></thead><tbody>${ids.map((id) => { const p = P[id]; const kg = p.w && p.p ? kr(Math.round(p.p / (p.w / 1000))) : '–'; return `<tr><th scope="row"><a href="${p.url}">${esc(p.n)}</a></th><td>${p.cat}</td><td>${p.w ? (p.w >= 1000 ? '1 kg' : p.w + ' g') : '–'}</td><td class="r">${p.p ? kr(p.p) : '–'}</td><td class="r">${kg}</td><td>${stock(p) || '<span class="stock">–</span>'}</td><td>${buy(p, { small: true })}</td></tr>`; }).join('')}</tbody></table></div><p class="note">Kilopriset räknas på listpris. 380 g ger ${kr(Math.round(89 / 0.38))}/kg, 1 kg-påsen ${kr(160)}/kg.</p></div></section>`; },

  meterInfo: () => `<section class="sec sp-s minfo"><div class="wrap minfo-in"><div><p class="label">Fraktmätaren</p><p class="h3">Mätaren i menyraden följer med hela besöket och visar exakt vad som saknas till ${kr(FACTS.freeShip)}.</p></div>${meter()}</div></section>`,

  faq: () => `<section class="sec sp-m faq" id="fragor"><div class="wrap faq-in">${head('Frågor och svar', 'Innan ni handlar')}<div class="acc">${FAQ.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')}</div></div></section>`,

  faqContact: () => `<section class="sec sp-m faqc" id="fragor"><div class="wrap faqc-in"><div>${head('Vi svarar direkt', 'Frågor vi får varje vecka')}<div class="acc">${FAQ.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('')}</div></div><aside class="contact-card"><p class="label">Kundtjänst</p><p class="big"><a href="mailto:${FACTS.email}">${FACTS.email}</a></p><p>${FACTS.hours}</p><p class="label">Återförsäljare</p><p><a href="mailto:${FACTS.b2bEmail}">${FACTS.b2bEmail}</a></p><a class="btn" href="${SHOP}/pages/kontakta-oss">Skriv till oss</a></aside></div></section>`,

  journal: () => `<section class="sec sp-l journal"><div class="wrap">${head('Journalen', 'Recept och tillagning')}<div class="jr">${JOURNAL.map((j, i) => `<article class="jr-a${i ? ' jr-small' : ''}"><a href="${j.url}" class="jr-img">${img(i ? 'texMix' : 'pour', { w: 1000, sizes: '(min-width: 900px) 50vw, 100vw', cls: 'cover' })}</a><p class="label">${j.k}</p><h3 class="h3"><a href="${j.url}">${j.t}</a></h3><p class="meta">Ingredienser: ${i ? `${P.mix.n}, ${P.salt.n}` : `${P.yellow.n}, ${P.salt.n}`}</p></article>`).join('')}</div><p>${tl('Till journalen', `${SHOP}/blogs/popcorn-bloggen`)}</p></div></section>`,

  quote: () => `<section class="sec sp-l quote" id="story"><div class="wrap quote-in"><blockquote><p>Ett av världens äldsta snacks, gjort som om det vore nytt.</p></blockquote><div class="cols2"><p>${STORY[0].d}</p><p>${STORY[1].d} ${STORY[2].d}</p></div></div></section>`,

  suite: () => `<section class="sec sp-0 suite"><div class="suite-wide">${img('texMix', { w: 1600, cls: 'cover' })}</div><div class="suite-two"><div class="tile">${img('red', { w: 800, sizes: '50vw', cls: 'contain' })}</div><div class="tile">${img('white', { w: 800, sizes: '50vw', cls: 'contain' })}</div></div></section>`,

  figures: () => `<section class="sec sp-s figures"><div class="wrap"><dl class="figs"><div><dt>Nöjda kunder</dt><dd>${FACTS.customers}</dd></div><div><dt>Återförsäljare</dt><dd>${FACTS.resellers}</dd></div><div><dt>Arbetsdagar från order till hylla</dt><dd>${FACTS.leadDays}</dd></div><div><dt>Första ordern, kärnor</dt><dd>${FACTS.tons}</dd></div></dl></div></section>`,

  gift: () => { const items = ['premium', 'tasting', 'christmas', 'founders', 'starter', 'movie']; return `<section class="sec sp-l gift" id="gava"><div class="wrap">${head('Presentväljaren', 'Vad vill ni lägga?')}<div class="gf" data-gift><div class="chips" role="group" aria-label="Budget">${[['Alla', 9999], ['Upp till 200 kr', 200], ['Upp till 450 kr', 450], ['Upp till 600 kr', 600]].map(([t, v], i) => `<button type="button" class="chip" data-max="${v}" aria-pressed="${i === 0}">${t}</button>`).join('')}<label class="chk"><input type="checkbox" data-instock> Bara i lager</label></div><div class="grid">${items.map((id) => `<div data-price="${P[id].p}" data-sold="${P[id].sold ? 1 : 0}">${card(P[id])}</div>`).join('')}</div><p class="empty" data-empty hidden>Inget i lager i den prisklassen just nu. Bevaka en slutsåld ask så hör vi av oss.</p></div></div></section>`; },

  cells: () => { const ids = ['yellow', 'mix', 'red', 'blue', 'white', 'kgyellow', 'christmas', 'founders', 'tasting', 'starter', 'sour', 'popper']; return `<section class="sec sp-0 cells" id="sortiment"><div class="wrap">${head('Rutnätet', 'Allt. Köpbart härifrån.')}</div><div class="cellgrid">${ids.map((id, i) => { const p = P[id]; return `<article class="cell${i === 0 || i === 6 ? ' cell-big' : ''}"><a class="tile" href="${p.url}">${img(p.img, { w: 700, sizes: '(min-width: 900px) 25vw, 50vw', cls: 'contain' })}</a><div class="cell-b"><h3 class="h4">${esc(p.n)}</h3>${priceTag(p)}${stock(p)}</div>${buy(p, { small: true })}</article>`; }).join('')}</div></section>`; },

  pairing: () => { const k = ['yellow', 'white', 'mix', 'red']; const s = ['salt', 'chili', 'sour']; return `<section class="sec sp-l pairing" id="matcha"><div class="wrap">${head('Matcha', 'Kärna plus krydda')}<form class="pair" data-pair><fieldset><legend>Kärna</legend>${k.map((id, i) => `<label class="opt${P[id].sold ? ' dis' : ''}"><input type="radio" name="k" value="${id}" data-p="${P[id].p}"${i === 0 ? ' checked' : ''}${P[id].sold ? ' disabled' : ''}><span>${P[id].n}</span><em>${P[id].sold ? 'Slutsåld' : kr(P[id].p)}</em></label>`).join('')}</fieldset><fieldset><legend>Krydda</legend>${s.map((id, i) => `<label class="opt"><input type="radio" name="s" value="${id}" data-p="${P[id].p}"${i === 0 ? ' checked' : ''}><span>${P[id].n}</span><em>${kr(P[id].p)}</em></label>`).join('')}</fieldset><div class="pair-out"><div class="tile pair-img">${img('spices', { w: 700, sizes: '(min-width: 900px) 30vw, 100vw', cls: 'contain' })}</div><p class="h3" data-pair-name>Big Yellow med Popcornsalt</p><p class="price" data-pair-sum>149 kr</p><button class="btn" type="button" data-pair-add>Lägg paret i korgen</button></div></form></div></section>`; },

  timer: () => `<section class="sec sp-l timer" id="timer"><div class="wrap timer-in"><div>${head('Mikrolabbet', 'Tre minuter. Testa.')}<p class="lead">Tryck på start. Så lång tid tar en skål i Micropoppern.</p><div class="actions">${buy(P.popper)}<a class="tlink" href="${P.starter.url}">Starterkit, ${kr(P.starter.p)}</a></div></div><div class="clock" data-timer><p class="clock-t" data-timer-t aria-live="polite">3:00</p><div class="clock-bar"><span data-timer-bar></span></div><button class="btn" type="button" data-timer-btn>Starta</button></div></div><div class="wrap timer-strip tile">${img('popperRow', { w: 1600, sizes: '(min-width: 1440px) 1340px, 100vw', cls: 'contain' })}</div></section>`,

  gallery: () => { const ids = ['yellow', 'christmas', 'popper', 'white']; return `<section class="sec sp-0 gallery" id="sortiment">${ids.map((id, i) => { const p = P[id]; return `<article class="gal${i % 2 ? ' gal-r' : ''}"><a class="tile gal-img" href="${p.url}">${img(p.img, { w: 1200, sizes: '(min-width: 900px) 60vw, 100vw', cls: 'contain' })}</a><div class="gal-t"><p class="label">${p.cat}</p><h3 class="h2">${esc(p.n)}</h3><div class="gal-buy">${priceTag(p)}${stock(p)}${buy(p, { small: true })}</div></div></article>`; }).join('')}</section>`; },

  board: () => { const cats = ['Sorter', 'Kryddor', 'Kits', 'Tillbehör']; return `<section class="sec sp-m board" id="sortiment"><div class="wrap board-in">${cats.map((c) => `<div class="board-col"><h2 class="h3">${c}</h2><ul>${PRODUCTS.filter((p) => p.cat === c).map((p) => `<li><span class="bn">${esc(p.n)}${p.sold ? ' <em>slut</em>' : ''}</span><span class="dots"></span><span class="bp">${p.p ? kr(p.p) : '–'}</span>${p.p && !p.sold ? `<button class="add" type="button" data-add="${p.id}" data-price="${p.p}" data-name="${esc(p.n)}" aria-label="Lägg ${esc(p.n)} i korgen">+</button>` : '<span class="add-x"></span>'}</li>`).join('')}</ul></div>`).join('')}</div><div class="wrap">${meter()}</div></section>`; },

  chips: () => { const cats = ['Alla', 'Sorter', 'Kits', 'Kryddor', 'Tillbehör']; return `<section class="sec sp-s chipsec" id="sortiment"><div class="wrap"><div class="chips" role="group" aria-label="Kategori" data-chips>${cats.map((c, i) => `<button type="button" class="chip" data-cat="${c}" aria-pressed="${i === 0}">${c}</button>`).join('')}</div></div>${['Sorter', 'Kits', 'Kryddor', 'Tillbehör'].map((c) => `<div class="swipe" data-group="${c}"><div class="wrap"><h2 class="h3">${c}</h2></div><div class="hs-row" tabindex="0" aria-label="${c} i sidled">${PRODUCTS.filter((p) => p.cat === c).map((p) => `<article class="mini">${p.img ? `<a class="tile" href="${p.url}">${img(p.img, { w: 400, sizes: '180px', cls: 'contain' })}</a>` : `<a class="tile noimg" href="${p.url}">${esc(p.n)}</a>`}<h3 class="h4">${esc(p.n)}</h3>${priceTag(p)}${p.p && !p.sold ? `<button class="quick" type="button" data-add="${p.id}" data-price="${p.p}" data-name="${esc(p.n)}" aria-label="Snabbköp ${esc(p.n)}">+</button>` : p.sold ? `<button class="quick q-watch" type="button" data-watch aria-pressed="false" aria-label="Bevaka ${esc(p.n)}">Bevaka</button>` : ''}</article>`).join('')}</div></div>`).join('')}</section>`; },

  process: () => { const st = [['Gården', 'Kärnorna odlas på familjegårdar i USA och Europa, utan GMO.'], ['Containern', 'Första ordern var en hel container: 17 ton kärnor till Sverige.'], ['Fabriken', 'Sorteras och handpackas i små batcher i vår egen fabrik. Kryddorna görs i Sverige.'], ['Hyllan', 'Till butik på fyra arbetsdagar från order. Hem till er med fri frakt över 600 kr.']]; return `<section class="sec sp-l process"><div class="wrap">${head('Från gård till skål', 'Fyra steg, inga mellanhänder')}<ol class="pr">${st.map(([t, d], i) => `<li><span class="pr-n">0${i + 1}</span><h3 class="h3">${t}</h3><p>${d}</p></li>`).join('')}</ol></div><div class="wrap pr-img">${img('texFlat', { w: 1600, sizes: '(min-width: 1440px) 1340px, 100vw', cls: 'cover' })}</div></section>`; },

  catalog: () => { const cats = ['Alla', 'Kits', 'Sorter', 'Kryddor', 'Tillbehör']; return `<section class="sec sp-m catalog" id="sortiment"><div class="wrap cat-in" data-catalog><aside class="filters" aria-label="Filter"><p class="label">Kategori</p><div class="fl" role="group">${cats.map((c, i) => `<button type="button" data-fcat="${c}" aria-pressed="${i === 0}">${c} <span>${c === 'Alla' ? PRODUCTS.length : PRODUCTS.filter((p) => p.cat === c).length}</span></button>`).join('')}</div><label class="chk"><input type="checkbox" data-fstock> Dölj slutsålt</label><label class="sel">Sortera<select data-fsort><option value="f">Utvalda</option><option value="pa">Pris, lägst först</option><option value="pd">Pris, högst först</option><option value="n">Namn A–Ö</option></select></label></aside><div><p class="count" data-fcount aria-live="polite">${PRODUCTS.length} produkter</p><div class="grid g3" data-fgrid>${PRODUCTS.map((p, i) => `<div data-cat="${p.cat}" data-p="${p.p ?? 99999}" data-n="${esc(p.n)}" data-i="${i}" data-sold="${p.sold ? 1 : 0}">${card(p, { sizes: '(min-width: 1024px) 22vw, 50vw' })}</div>`).join('')}</div></div></div></section>`; },

  b2bSplit: () => `<section class="sec sp-l b2bs" id="foretag"><div class="wrap b2bs-in"><div class="b2bs-img">${img('warehouse', { w: 900, sizes: '(min-width: 900px) 40vw, 100vw', cls: 'cover' })}</div><div>${head('Återförsäljare', 'Sälj våra popcorn i er butik')}<p>Över ${FACTS.resellers} butiker, kaféer och biografer säljer redan våra kärnor. ${FACTS.leadDays} arbetsdagar från order till hylla, och direktkontakt med oss utan mellanhänder.</p><ul class="tags">${FACTS.b2bTypes.map((x) => `<li>${x}</li>`).join('')}</ul><div class="actions"><a class="btn" href="${SHOP}/pages/bli-aterforsaljare">Ansök som återförsäljare</a></div></div></div></section>`,

  b2bBanner: () => `<section class="sec sp-m b2bb" id="foretag"><div class="wrap b2bb-in"><p class="label">För butiker, kaféer och biografer</p><h2 class="h2">${FACTS.resellers} återförsäljare. ${FACTS.leadDays} arbetsdagar till hyllan.</h2><a class="btn" href="${SHOP}/pages/bli-aterforsaljare">Bli återförsäljare</a></div></section>`,

  b2bFlow: () => `<section class="sec sp-l b2bf" id="foretag"><div class="wrap">${head('Så blir ni återförsäljare', 'Tre steg till första leveransen')}<ol class="pr pr3">${[['Ansök', 'Fyll i formuläret med företag, ort och verksamhet.'], ['Vi hörs', 'Ni får sortiment, priser och villkor anpassade efter volym.'], ['Första leveransen', `Fyra arbetsdagar från order till hylla.`]].map(([t, d], i) => `<li><span class="pr-n">0${i + 1}</span><h3 class="h3">${t}</h3><p>${d}</p></li>`).join('')}</ol><ul class="tags">${FACTS.b2bTypes.map((x) => `<li>${x}</li>`).join('')}</ul></div></section>`,

  b2bForm: () => `<section class="sec sp-m b2bform" id="ansok"><div class="wrap b2bform-in"><div>${head('Ansökan', 'Ansök som återförsäljare')}<p>Vi delar aldrig era uppgifter. Frågor om grossistorder: <a href="mailto:${FACTS.b2bEmail}">${FACTS.b2bEmail}</a>.</p></div><form class="form" data-form><div class="f2"><label>Företagsnamn<input name="company" required autocomplete="organization"></label><label>Org.nummer<input name="org" required inputmode="numeric"></label></div><div class="f2"><label>Kontaktperson<input name="name" required autocomplete="name"></label><label>Ort<input name="city" required autocomplete="address-level2"></label></div><div class="f2"><label>E-post<input type="email" name="email" required autocomplete="email"></label><label>Telefon<input type="tel" name="tel" autocomplete="tel"></label></div><label>Verksamhet<select name="type">${['Butik', 'Café', 'Biograf', 'Delikatess', 'Annat'].map((x) => `<option>${x}</option>`).join('')}</select></label><label>Meddelande<textarea name="msg" rows="3"></textarea></label><label class="chk"><input type="checkbox" required> Jag godkänner att uppgifterna används för att behandla ansökan.</label><button class="btn" type="submit">Skicka ansökan</button><p class="form-ok" data-form-ok hidden>Tack. Konceptet skickar inget på riktigt, men så här ser kvittensen ut.</p></form></div></section>`,

  news: () => `<section class="sec sp-m news"><div class="wrap news-in"><div><p class="label">Följ resan</p><h2 class="h3">Nya sorter, recept och kits först till er.</h2></div><form class="news-f" data-form><label class="sr" for="nl">E-post</label><input id="nl" type="email" required placeholder="din@epost.se" autocomplete="email"><button class="btn" type="submit">Prenumerera</button><p class="form-ok" data-form-ok hidden>Tack, ni står på listan.</p></form></div></section>`,
};

// ---------- Sidfot ----------
const footer = () => `<footer class="foot"><div class="wrap foot-in">
  <div class="foot-brand">${logo()}<p>${FACTS.slogan}</p></div>
  <div><p class="label">Handla</p><ul><li><a href="${SHOP}/collections/kits">Kits</a></li><li><a href="${SHOP}/collections/singelprodukter">Sorter</a></li><li><a href="${SHOP}/collections/kryddor">Kryddor</a></li><li><a href="${SHOP}/collections/tillbehor">Tillbehör</a></li></ul></div>
  <div><p class="label">Företaget</p><ul><li><a href="${SHOP}/pages/om-oss">Om oss</a></li><li><a href="${SHOP}/pages/bli-aterforsaljare">Bli återförsäljare</a></li><li><a href="${SHOP}/blogs/popcorn-bloggen">Journal</a></li><li><a href="${SHOP}/pages/fragor-svar">Frågor och svar</a></li></ul></div>
  <div><p class="label">Kontakt</p><ul><li><a href="mailto:${FACTS.email}">${FACTS.email}</a></li><li><a href="mailto:${FACTS.b2bEmail}">${FACTS.b2bEmail}</a></li><li>${FACTS.hours}</li><li><a href="${FACTS.instagram}">Instagram</a> · <a href="${FACTS.youtube}">YouTube</a></li></ul></div>
  <div><p class="label">Köpvillkor</p><ul><li>Fri frakt över ${kr(FACTS.freeShip)}</li><li>14 dagars ångerrätt</li><li>Leverans inom Sverige</li><li><a href="${SHOP}/policies/privacy-policy">Integritetspolicy</a></li></ul></div>
</div></footer>`;

// ---------- Tokens ----------
function tokens(t) {
  return `:root{--bg:${t.bg};--surface:${t.surface};--ink:${t.ink};--muted:${t.muted};--line:${t.line};--accent:${t.accent};--on-accent:${t.onAccent};--hf:${t.hf};--bf:${t.bf};--lf:${t.lf};--hw:${t.hw};--ht:${t.ht};--lt:${t.lt};--ls:${t.ls};--r:${t.r};--h1:${t.h1};--lead-f:${t.lead || t.bf};--label-style:${t.labelItalic ? 'italic' : 'normal'};--hcase:${t.upperH ? 'uppercase' : 'none'};--hstretch:${t.stretch ? '125%' : '100%'}}`;
}
const fontLink = (gf) => `https://fonts.googleapis.com/css2?${gf.map((f) => `family=${f}`).join('&')}&display=swap`;

// ---------- Sidor ----------
function page(k, i) {
  SEC = 0; T = k.t;
  const n = String(i + 1).padStart(2, '0');
  const prev = PACKAGES[(i + 19) % 20], next = PACKAGES[(i + 1) % 20];
  const pp = (x) => `../${String(PACKAGES.indexOf(x) + 1).padStart(2, '0')}-${x.slug}/`;
  const body = k.order.map((s) => { if (!S[s]) throw new Error(`Saknar sektion ${s}`); return S[s](k); }).join('\n');
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Paket ${n}: ${k.name} · The Popping Company · designkoncept</title>
<meta name="description" content="Designpaket ${n} av 20 för The Popping Company: ${esc(k.dir)}">
<meta name="robots" content="noindex, nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://thepoppingcompany.se">
<link rel="stylesheet" href="${fontLink(k.gf)}">
<link rel="stylesheet" href="../../assets/base.css">
<style>${tokens(k.t)}</style>
</head>
<body class="pk pk-${k.slug}${k.t.dark ? ' dark' : ''}${k.t.grid ? ' gridbg' : ''}">
<a class="skip" href="#main">Hoppa till innehållet</a>
<div class="meta-strip"><div class="wrap ms-in"><a href="../../">Alla paket</a><span>Paket ${n} / 20 · <strong>${k.name}</strong></span><span class="ms-nav"><a href="${pp(prev)}" aria-label="Föregående paket: ${prev.name}">Föregående</a><a href="${pp(next)}" aria-label="Nästa paket: ${next.name}">Nästa</a></span></div></div>
${NAV[k.nav]()}
<main id="main">
${HERO[k.hero](k)}
${body}
</main>
${footer()}
<div class="toast" data-toast role="status" aria-live="polite"></div>
<script type="application/json" id="pdata">${JSON.stringify(Object.fromEntries(PRODUCTS.map((p) => [p.id, { n: p.n, p: p.p, sold: p.sold }])))}</script>
<script src="../../assets/app.js" defer></script>
</body>
</html>`;
}

// ---------- Översikt ----------
function overview() {
  const sw = (t) => [t.bg, t.ink, t.accent, t.surface].map((c) => `<span style="background:${c}" title="${c}"></span>`).join('');
  const allFonts = [...new Set(PACKAGES.flatMap((k) => k.gf))];
  return `<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The Popping Company · grov analys och 20 UX-designpaket</title>
<meta name="description" content="Grov analys av thepoppingcompany.se och 20 färdiga UX-designpaket för en ny sajt.">
<meta name="robots" content="noindex, nofollow">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${fontLink(allFonts)}">
<link rel="stylesheet" href="assets/overview.css">
</head>
<body>
<a class="skip" href="#main">Hoppa till innehållet</a>
<header class="o-head"><div class="o-wrap"><p class="o-label">Elevate Studio · designunderlag · december 2026</p><h1>The Popping Company<br><em>20 UX-designpaket</em></h1><p class="o-lead">Grov analys av thepoppingcompany.se och tjugo genomarbetade riktningar för nästa sajt. Varje paket är en klickbar startsida byggd med företagets egna produktbilder, riktiga priser och riktiga fakta.</p></div></header>
<main id="main">
<section class="o-sec"><div class="o-wrap o-grid">
  <h2 class="o-h2"><span>01</span> Nuläge</h2>
  <div class="o-cols">
    <div><h3>Det som fungerar</h3><ul>
      <li>Starka egna produktfoton: enhetlig ljusgrå studiobakgrund, burkarna känns igen direkt.</li>
      <li>En tydlig berättelse med riktig dramatik: Shark Tank, 17 ton kärnor, köksbordet i Åre.</li>
      <li>Bra bevis: ${FACTS.customers} kunder, ${FACTS.resellers} återförsäljare och fem pressnamn.</li>
      <li>Sorter med färgnamn (Big Yellow, Red, Blue, White Mini, Perfect Mix) är ett färdigt designsystem som inte används.</li>
      <li>Återförsäljarsidan har ett tydligt formulär och en konkret leveranslöfte på fyra arbetsdagar.</li>
    </ul></div>
    <div><h3>Det som skaver</h3><ul>
      <li>Startsidan visar mest slutsålda produkter: tre av fyra bästsäljare och tre av fem sorter är märkta Slutsåld.</li>
      <li>Generiskt Shopify-tema i svart och vitt med Figtree. Inget i formspråket säger popcorn, Åre eller gourmet.</li>
      <li>Fri frakt över 600 kr syns inte förrän i kassan eller i FAQ, trots att snittpriset på en sort är 89 kr.</li>
      <li>Motstridiga uppgifter: två olika telefonnummer, och sidfotens länkar till Produkter och Återförsäljare går till andra sidor än menyn.</li>
      <li>Sorterna saknar beskrivning av smak och användning. Kunden kan inte välja mellan Red och Blue.</li>
      <li>Synliga språkfel ("vår varumärke", "goutmetresa") och flera AI-genererade bilder bland de riktiga fotona.</li>
      <li>Kontaktformuläret har bara två ämnen. Företag och presentkort hamnar fel.</li>
    </ul></div>
    <div><h3>Möjligheter</h3><ul>
      <li>Ärlig lagerhantering med Bevaka-knapp i stället för döda kort.</li>
      <li>Fraktmätare och kilopris som höjer snittordern mot 600 kr.</li>
      <li>Hjälp att välja: metod, smakguide, presentväljare efter budget.</li>
      <li>Tillagningen som ingång: micro, kastrull och öppen eld säljer tillbehören.</li>
      <li>Två ingångar, privat och företag, för att växa återförsäljarnätet.</li>
    </ul></div>
  </div>
</div></section>

<section class="o-sec"><div class="o-wrap">
  <h2 class="o-h2"><span>02</span> De 20 paketen</h2>
  <p class="o-note">Varje paket låser typsnitt, palett, navigation, hero, sektionsordning och en egen UX-mekanik. Öppna ett paket för att se och klicka i det. Fraktmätare, filter, guider och formulär fungerar på riktigt i webbläsaren men skickar ingenting.</p>
  <ol class="pkgs">${PACKAGES.map((k, i) => { const n = String(i + 1).padStart(2, '0'); return `<li class="pkg"><a href="paket/${n}-${k.slug}/" style="--pbg:${k.t.bg};--pink:${k.t.ink};--pacc:${k.t.accent};--phf:${k.t.hf}">
    <span class="pkg-prev"><span class="pkg-n">${n}</span><span class="pkg-word">${k.name}</span><span class="pkg-sw">${sw(k.t)}</span></span>
    <span class="pkg-body"><span class="pkg-dir">${k.dir}</span><span class="pkg-ux"><strong>UX:</strong> ${k.ux}</span><span class="pkg-fit"><strong>Passar:</strong> ${k.fit}</span><span class="pkg-fonts">${k.gf.map((f) => f.split(':')[0].replace(/\+/g, ' ')).join(' + ')}</span></span>
  </a></li>`; }).join('')}</ol>
</div></section>

<section class="o-sec"><div class="o-wrap o-grid">
  <h2 class="o-h2"><span>03</span> Gemensamt för alla paket</h2>
  <div class="o-cols">
    <div><h3>Innehåll</h3><ul><li>Bara riktiga uppgifter från dagens sajt. Det som saknas är utelämnat.</li><li>Egna produktfoton från företagets CDN. AI-bilderna från dagens sajt används inte.</li><li>Lagerstatus som den såg ut vid avläsningen den 5 december 2026.</li></ul></div>
    <div><h3>Teknik</h3><ul><li>Statisk HTML, en gemensam CSS och ett litet skript utan bibliotek.</li><li>Mobil först, testad i 390, 768 och 1440 px.</li><li>Tangentbordsnavigering, synlig fokusring och stillastående sida vid reducerad rörelse.</li></ul></div>
    <div><h3>Saknas från kunden</h3><ul><li>Bolagsform och org.nr.</li><li>Postadress.</li><li>Vilket telefonnummer som gäller (070-538 01 59 eller 070-685 59 59).</li><li>Smakbeskrivningar per sort.</li><li>Pris på Outdoor Popper och lagerstatus för 1 kg-påsar och kryddor.</li><li>Logga som vektorfil.</li></ul></div>
  </div>
</div></section>
</main>
<footer class="o-foot"><div class="o-wrap">Designkoncept framtaget av Elevate Studio. Varumärke, bilder och produktnamn tillhör The Popping Company.</div></footer>
</body>
</html>`;
}

// ---------- Skriv ----------
rmSync(join(ROOT, 'paket'), { recursive: true, force: true });
PACKAGES.forEach((k, i) => {
  const dir = join(ROOT, 'paket', `${String(i + 1).padStart(2, '0')}-${k.slug}`);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(k, i));
});
writeFileSync(join(ROOT, 'index.html'), overview());
console.log(`Byggde översikt + ${PACKAGES.length} paket`);
