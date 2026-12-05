// Underlag från thepoppingcompany.se (avläst 2026-12-05). Inget här är påhittat:
// saknas ett faktum ska det utelämnas, inte fyllas i.

export const CDN = 'https://thepoppingcompany.se/cdn/shop/files/';

// Bildernas proportioner (b/h) mätta på originalen.
export const IMG = {
  bag1kg:     { f: '20200408_gostafries', r: 1, alt: 'Påse med ett kilo Big Yellow popcornkärnor' },
  red:        { f: '20200408_gostafries_0030', r: 1, alt: 'Burk med Red popcornkärnor' },
  white:      { f: '20200408_gostafries_0031', r: 1, alt: 'Burk med White Mini popcornkärnor' },
  blue:       { f: '20200408_gostafries_0032', r: 1, alt: 'Burk med Blue popcornkärnor' },
  mix:        { f: '20200408_gostafries_0033', r: 1, alt: 'Burk med Perfect Mix popcornkärnor' },
  yellow:     { f: '20200408_gostafries_0034', r: 1, alt: 'Burk med Big Yellow popcornkärnor' },
  popper:     { f: '20261013_gostafries_09179', r: 1, alt: 'Svart Micropopper i silikon' },
  starter:    { f: '20261013_gostafries_09187', r: 1, alt: 'Micropopcorn Starterkit med Premium Selection och Micropopper' },
  founders:   { f: '20261013_gostafries_09197_smalare', r: 1, alt: 'The Founder’s Favorites med burkar, krydda, oljespray och popper' },
  outdoor:    { f: '20261013_gostafries_09201', r: 1, alt: 'Outdoor Popper med långt trähandtag och kartong' },
  texRed:     { f: '20261013_gostafries_09212', r: 0.8, alt: 'Burk med Red liggande i röda popcornkärnor' },
  texYellow:  { f: '20261013_gostafries_09219', r: 0.8, alt: 'Burk med Big Yellow liggande i gula popcornkärnor' },
  texMix:     { f: '20261013_gostafries_09224', r: 0.8, alt: 'Burk med Perfect Mix liggande i blandade kärnor' },
  texFlat:    { f: '20261013_shopify', r: 0.8, alt: 'Burk med Perfect Mix på en bädd av blandade kärnor' },
  hands:      { f: '20261013_gostafries_09259', r: 0.8, alt: 'Två händer håller tre burkar popcornkärnor' },
  pour:       { f: '20261013_gostafries_09267', r: 1.5, alt: 'Popcornkrydda strös över en skål popcorn' },
  family:     { f: 'IMG_6374', r: 0.75, alt: 'Två personer i The Popping Company-tröja framför popcornmaskinen' },
  christmas:  { f: 'Inrede_Orginal_RGB245_1800x1800kopiera', r: 1, alt: 'Presentask med tre burkar och två kryddor' },
  tasting:    { f: 'Tasting_Inrede_RGB245_1800x1800_9512b9d2-c88a-485f-978d-66779563425d', r: 1, alt: 'Provsmakningskit med sex kärnsorter och två kryddor' },
  spices:     { f: 'Kryddor', r: 1, alt: 'Tre kryddburkar: Sourcream & Chives, Chili Cheese och Popcornsalt' },
  warehouse:  { f: 'Lager_Photoshoppad', r: 0.836, alt: 'Lagret med pallar av säckar med popcornkärnor' },
  popperRow:  { f: 'MikroPopper_tillbehor', r: 1.887, alt: 'Micropoppern i fyra lägen från hopfälld till fylld' },
};

export const SHOP = 'https://thepoppingcompany.se';
const C = (s) => `${SHOP}/collections/${s}`;

// Lagerstatus som den visades vid avläsningen. stock:null = okänd, visas som köpbar.
export const PRODUCTS = [
  { id: 'christmas', n: 'The Christmas Selection', cat: 'Kits', p: 450, img: 'christmas', url: C('kits'), sold: false },
  { id: 'founders', n: 'The Founder’s Favorites', cat: 'Kits', p: 600, img: 'founders', url: C('kits'), sold: true },
  { id: 'tasting', n: 'The Popcorn Tasting Kit', cat: 'Kits', p: 399, img: 'tasting', url: C('kits'), sold: true },
  { id: 'premium', n: 'The Premium Selection', cat: 'Kits', p: 159, img: null, url: C('kits'), sold: false },
  { id: 'movie', n: 'The Movie Night Kit', cat: 'Kits', p: 159, img: null, url: C('kits'), sold: true },
  { id: 'starter', n: 'Micropopcorn Starterkit', cat: 'Kits', p: 420, was: 440, img: 'starter', url: C('kits'), sold: true },
  { id: 'yellow', n: 'Big Yellow', cat: 'Sorter', w: 380, p: 89, img: 'yellow', url: C('singelprodukter'), sold: false, hue: '#E3A93B' },
  { id: 'mix', n: 'Perfect Mix', cat: 'Sorter', w: 380, p: 89, img: 'mix', url: C('singelprodukter'), sold: true, hue: '#B9793A' },
  { id: 'red', n: 'Red', cat: 'Sorter', w: 380, p: 89, img: 'red', url: C('singelprodukter'), sold: true, hue: '#6B1E22' },
  { id: 'blue', n: 'Blue', cat: 'Sorter', w: 380, p: 89, img: 'blue', url: C('singelprodukter'), sold: true, hue: '#2E3441' },
  { id: 'white', n: 'White Mini', cat: 'Sorter', w: 380, p: 89, img: 'white', url: C('singelprodukter'), sold: false, hue: '#E6DCC4' },
  { id: 'kgmix', n: '1 kg Perfect Mix', cat: 'Sorter', w: 1000, p: 160, img: null, url: C('singelprodukter'), sold: null },
  { id: 'kgred', n: '1 kg Red', cat: 'Sorter', w: 1000, p: 159, img: null, url: C('singelprodukter'), sold: null },
  { id: 'kgyellow', n: '1 kg Big Yellow', cat: 'Sorter', w: 1000, p: 160, img: 'bag1kg', url: C('singelprodukter'), sold: null },
  { id: 'salt', n: 'Popcornsalt', cat: 'Kryddor', p: 60, img: null, url: C('kryddor'), sold: null },
  { id: 'chili', n: 'Chili Cheese', cat: 'Kryddor', p: 70, img: null, url: C('kryddor'), sold: null },
  { id: 'sour', n: 'Sourcream & Chives', cat: 'Kryddor', p: 70, img: 'spices', url: C('kryddor'), sold: null },
  { id: 'popper', n: 'Micropopper', cat: 'Tillbehör', p: 210, was: 279, img: 'popper', url: C('tillbehor'), sold: true },
  { id: 'spray', n: 'Oljespray flaska', cat: 'Tillbehör', p: 89, img: null, url: C('tillbehor'), sold: true },
  { id: 'outdoor', n: 'Outdoor Popper', cat: 'Tillbehör', p: null, img: 'outdoor', url: C('tillbehor'), sold: null },
];

export const FACTS = {
  slogan: 'Seriously good popcorn.',
  sub: 'Ett av världens äldsta snacks, gjort som om det vore nytt.',
  diff: 'Det är skillnad på popcorn och popcorn.',
  customers: '20 000+',
  resellers: '200+',
  leadDays: '4',
  freeShip: 600,
  tons: '17 ton',
  email: 'support@thepoppingcompany.se',
  b2bEmail: 'order@thepoppingcompany.se',
  hours: 'Vardagar 9–17',
  instagram: 'https://www.instagram.com/thepoppingcompany',
  youtube: 'https://www.youtube.com/@CliffAngland',
  press: ['Breakit', 'Ehandel.se', 'Dagens Industri', 'Svenskt Näringsliv', 'EU-Startups'],
  claims: ['Icke-GMO', 'Inga tillsatser', 'Mestadels ekologiskt', 'Rikt på fiber', 'Små batcher', 'Handpackat i egen fabrik', 'Kryddor gjorda i Sverige'],
  b2bTypes: ['Butiker', 'Gårdsbutiker', 'Blomsterbutiker', 'Inredningsbutiker', 'Kaféer', 'Biografer', 'Delikatessbutiker'],
};

export const STORY = [
  { k: 'Frågan', t: 'Ett avsnitt av Shark Tank', d: 'En kväll dök mini-popcorn upp i ett avsnitt. Nyfikenheten väcktes och en värld av popcorn vi inte visste fanns öppnade sig.' },
  { k: 'Risken', t: '17 ton kärnor', d: 'En familjefarm i USA hade odlat gourmetpopcorn i fyra generationer. Minsta order var en hel container. Vi tog risken.' },
  { k: 'Idag', t: 'Fortfarande vid köksbordet', d: 'Allt byggdes hemma i Åre med hela familjen inblandad. Idag driver äldste sonen Cliff bolaget vidare som vd.' },
];

export const METHODS = [
  { k: 'Micro', t: 'Poppa i micron på tre minuter', d: 'Häll kärnor i Micropoppern, lock på och in i micron. Inga påsar, ingen palmolja, bara kärnor.', img: 'popperRow', prod: 'popper' },
  { k: 'Kastrull', t: 'Klassiskt i kastrull', d: 'Lite olja, ett lager kärnor och lock på. Skaka när det börjar poppa och ta av när det tystnar.', img: 'pour', prod: 'salt' },
  { k: 'Öppen eld', t: 'Poppa över öppen eld', d: 'Outdoor Poppern har långt handtag och tål glöd. Byggd för eldstaden, grillen och fjällstugan.', img: 'outdoor', prod: 'outdoor' },
];

export const JOURNAL = [
  { k: 'Kastrullpopcorn', t: 'Så poppar du perfekta kastrullpopcorn', url: `${SHOP}/blogs/popcorn-bloggen` },
  { k: 'Chokladpopcorn', t: 'Chokladpopcorn med en twist av havssalt', url: `${SHOP}/blogs/popcorn-bloggen` },
];

export const FAQ = [
  { q: 'När får jag fri frakt?', a: 'Vid beställningar över 600 kr. Mindre ordrar har en fraktavgift som visas i kassan.' },
  { q: 'Skickar ni utanför Sverige?', a: 'Nej, just nu levererar vi bara inom Sverige.' },
  { q: 'Kan jag ångra mitt köp?', a: 'Ja, ni har 14 dagars ångerrätt.' },
  { q: 'Måste jag skapa ett konto?', a: 'Nej, det går att handla som gäst.' },
  { q: 'Har ni en fysisk butik?', a: 'Nej, vi säljer online och via våra återförsäljare.' },
  { q: 'Säljer ni presentkort?', a: 'Ja, mejla oss så ordnar vi ett presentkort.' },
];
