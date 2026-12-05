// Förslag 2 · butiksupplägg. Inga bibliotek. Korgen sparas lokalt i webbläsaren.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const kr = (n) => `${n.toLocaleString('sv-SE')} kr`;
  const FREE = 600, IMG = '../assets/img/';

  // Priser och lagerstatus avlästa från thepoppingcompany.se 2026-12-05. sold:null = okänd.
  const P = [
    { id: 'yellow', n: 'Big Yellow 380 g', c: 'Sorter', m: 'Gourmetkärnor', p: 89, sold: false, img: 'jar-yellow' },
    { id: 'white', n: 'White Mini 380 g', c: 'Sorter', m: 'Gourmetkärnor', p: 89, sold: false, img: 'jar-white' },
    { id: 'mix', n: 'Perfect Mix 380 g', c: 'Sorter', m: 'Gourmetkärnor', p: 89, sold: true, img: 'jar-mix' },
    { id: 'red', n: 'Red 380 g', c: 'Sorter', m: 'Gourmetkärnor', p: 89, sold: true, img: 'jar-red' },
    { id: 'blue', n: 'Blue 380 g', c: 'Sorter', m: 'Gourmetkärnor', p: 89, sold: true, img: 'jar-blue' },
    { id: 'kgyellow', n: 'Big Yellow 1 kg', c: 'Sorter', kg: 1, m: 'Storpack', p: 160, sold: null, img: 'bag-yellow' },
    { id: 'kgmix', n: 'Perfect Mix 1 kg', c: 'Sorter', kg: 1, m: 'Storpack', p: 160, sold: null },
    { id: 'kgred', n: 'Red 1 kg', c: 'Sorter', kg: 1, m: 'Storpack', p: 159, sold: null },
    { id: 'christmas', n: 'The Christmas Selection', c: 'Kits', m: 'Presentask', p: 450, sold: false, img: 'christmas', wide: 1 },
    { id: 'premium', n: 'The Premium Selection', c: 'Kits', m: 'Kit', p: 159, sold: false },
    { id: 'founders', n: 'The Founder’s Favorites', c: 'Kits', m: 'Kit', p: 600, sold: true, img: 'founders', wide: 1 },
    { id: 'tasting', n: 'The Popcorn Tasting Kit', c: 'Kits', m: 'Kit', p: 399, sold: true },
    { id: 'movie', n: 'The Movie Night Kit', c: 'Kits', m: 'Kit', p: 159, sold: true },
    { id: 'starter', n: 'Micropopcorn Starterkit', c: 'Kits', m: 'Kit med popper', p: 420, was: 440, sold: true },
    { id: 'sour', n: 'Sourcream & Chives', c: 'Kryddor', m: 'Popcornkrydda', p: 70, sold: null, img: 'spices' },
    { id: 'chili', n: 'Chili Cheese', c: 'Kryddor', m: 'Popcornkrydda', p: 70, sold: null },
    { id: 'salt', n: 'Popcornsalt', c: 'Kryddor', m: 'Popcornkrydda', p: 60, sold: null },
    { id: 'popper', n: 'Micropopper', c: 'Tillbehör', m: 'Silikon, för micro', p: 210, was: 279, sold: true, img: 'popper', wide: 1 },
    { id: 'outdoor', n: 'Outdoor Popper', c: 'Tillbehör', m: 'För öppen eld', p: null, sold: null, img: 'outdoor', wide: 1 },
    { id: 'spray', n: 'Oljespray flaska', c: 'Tillbehör', m: 'Tillbehör', p: 89, sold: true },
  ];
  const by = Object.fromEntries(P.map((x) => [x.id, x]));

  const card = (x) => `
    <article class="pc" data-c="${x.c}" data-kg="${x.kg ? 1 : 0}" data-sold="${x.sold ? 1 : 0}" data-p="${x.p ?? 99999}" data-n="${x.n}" data-id="${x.id}">
      <a class="pc-img${x.wide ? ' wide' : ''}" href="https://thepoppingcompany.se/collections/produkter">
        ${x.img ? `<img src="${IMG}${x.img}-s.webp" alt="${x.n}" loading="lazy">` : `<span class="pc-word">${x.n.replace(/^The /, '').replace('Micropopcorn', 'Micro\u00ADpopcorn').replace('Popcornsalt', 'Popcorn\u00ADsalt').replace('Oljespray', 'Olje\u00ADspray')}</span>`}
        ${x.was ? `<span class="badge">−${Math.round((1 - x.p / x.was) * 100)} %</span>` : x.sold ? '<span class="badge gray">Slutsåld</span>' : ''}
      </a>
      <div class="pc-row"><h3 class="pc-n">${x.n}</h3><span class="pc-p${x.was ? ' sale' : ''}">${x.p == null ? 'Se pris' : kr(x.p)}${x.was ? `<s>${kr(x.was)}</s>` : ''}</span></div>
      <p class="pc-m">${x.m}</p>
      ${x.p == null ? '<a class="btn btn-o btn-s" href="https://thepoppingcompany.se/collections/tillbehor">Se i butiken</a>'
        : x.sold ? '<button class="btn btn-o btn-s" type="button" data-watch aria-pressed="false">Bevaka</button>'
          : `<button class="btn btn-r btn-s" type="button" data-add="${x.id}">Köp</button>`}
    </article>`;

  $$('[data-rail]').forEach((r) => { r.innerHTML = r.dataset.rail.split(',').map((id) => card(by[id])).join(''); });
  const grid = $('[data-grid]');
  grid.innerHTML = P.map(card).join('');
  const items = $$('.pc', grid);

  // ---------- Filter ----------
  let f = 'Alla';
  function apply() {
    const s = $('[data-sort]').value, stock = $('[data-stock]').checked;
    const list = [...items].sort((a, b) => s === 'pa' ? a.dataset.p - b.dataset.p : s === 'pd' ? (b.dataset.p % 99999) - (a.dataset.p % 99999) : s === 'n' ? a.dataset.n.localeCompare(b.dataset.n, 'sv') : P.indexOf(by[a.dataset.id]) - P.indexOf(by[b.dataset.id]));
    let n = 0;
    list.forEach((el) => {
      const ok = (f === 'Alla' || (f === '1 kg' ? el.dataset.kg === '1' : el.dataset.c === f)) && !(stock && el.dataset.sold === '1');
      el.hidden = !ok; if (ok) n++; grid.append(el);
    });
    $('[data-count]').textContent = `${n} ${n === 1 ? 'produkt' : 'produkter'}`;
  }
  const setF = (v) => { f = v; $$('[data-f]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.f === v))); apply(); };
  $$('[data-f]').forEach((b) => b.addEventListener('click', () => setF(b.dataset.f)));
  $('[data-sort]').addEventListener('change', apply);
  $('[data-stock]').addEventListener('change', apply);
  $$('[data-go]').forEach((a) => a.addEventListener('click', () => setF(a.dataset.go)));
  apply();

  // ---------- Karusellpilar ----------
  $$('[data-scroll]').forEach((b) => b.addEventListener('click', () => { const r = document.getElementById(b.dataset.scroll); r.scrollBy({ left: +b.dataset.dir * r.clientWidth * 0.8, behavior: 'smooth' }); }));

  // ---------- Sök ----------
  const q = $('[data-q]'), sugg = $('[data-sugg]');
  q.addEventListener('input', () => {
    const v = q.value.trim().toLowerCase();
    if (!v) { sugg.hidden = true; return; }
    const hits = P.filter((x) => (x.n + ' ' + x.c + ' ' + x.m).toLowerCase().includes(v)).slice(0, 6);
    sugg.innerHTML = hits.length ? hits.map((x) => `<li><a href="#sortiment" data-hit="${x.id}"><span class="th">${x.img ? `<img src="${IMG}${x.img}-s.webp" alt="">` : ''}</span>${x.n}<em>${x.p == null ? 'Se pris' : kr(x.p)}</em></a></li>`).join('') : '<li class="none">Inga träffar</li>';
    sugg.hidden = false;
  });
  sugg.addEventListener('click', (e) => { const a = e.target.closest('[data-hit]'); if (!a) return; const x = by[a.dataset.hit]; setF(x.kg ? '1 kg' : x.c); sugg.hidden = true; q.value = ''; });
  $('[data-search]').addEventListener('submit', (e) => { e.preventDefault(); sugg.querySelector('a')?.click(); });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-search]')) sugg.hidden = true; });

  // ---------- Korg ----------
  const KEY = 'tpc-cart-b';
  let cart = JSON.parse(localStorage.getItem(KEY) || '{}');
  const total = () => Object.entries(cart).reduce((s, [id, n]) => s + by[id].p * n, 0);
  const drawer = $('#drawer'), scrim = $('[data-scrim]'), open = $('[data-cart-open]');
  function render() {
    const sum = total(), left = Math.max(0, FREE - sum);
    $('[data-hsum]').textContent = kr(sum);
    $('[data-sum]').textContent = kr(sum);
    $('[data-meter-t]').textContent = left ? `${kr(left)} kvar till fri frakt` : 'Du har fri frakt';
    $('[data-meter-bar]').style.width = `${Math.min(100, (sum / FREE) * 100)}%`;
    const ids = Object.keys(cart);
    $('[data-empty]').hidden = ids.length > 0;
    $('[data-lines]').innerHTML = ids.map((id) => { const x = by[id]; return `<li><span class="th">${x.img ? `<img src="${IMG}${x.img}-s.webp" alt="">` : ''}</span><div><p class="nm">${x.n}</p><div class="qty"><button type="button" data-q="${id}" data-d="-1" aria-label="Ta bort en">−</button><span>${cart[id]}</span><button type="button" data-q="${id}" data-d="1" aria-label="Lägg till en">+</button></div></div><span class="pr">${kr(x.p * cart[id])}</span></li>`; }).join('');
  }
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  const toastEl = $('[data-toast]'); let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2500); };
  let last;
  const setDrawer = (on) => {
    drawer.classList.toggle('on', on); drawer.setAttribute('aria-hidden', String(!on)); open.setAttribute('aria-expanded', String(on));
    if (on) { last = document.activeElement; scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on')); drawer.focus(); document.body.style.overflow = 'hidden'; }
    else { scrim.classList.remove('on'); setTimeout(() => { scrim.hidden = true; }, 300); document.body.style.overflow = ''; last?.focus(); }
  };
  open.addEventListener('click', () => setDrawer(true));
  $('[data-cart-close]').addEventListener('click', () => setDrawer(false));
  scrim.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (drawer.classList.contains('on')) setDrawer(false); sugg.hidden = true; } });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-add]');
    if (a) {
      const id = a.dataset.add; cart[id] = (cart[id] || 0) + 1; save(); render();
      open.classList.remove('bump'); void open.offsetWidth; open.classList.add('bump');
      const left = Math.max(0, FREE - total()); toast(`${by[id].n} lades i varukorgen. ${left ? `${kr(left)} kvar till fri frakt.` : 'Du har fri frakt.'}`); return;
    }
    const qb = e.target.closest('[data-q]');
    if (qb) { const id = qb.dataset.q; cart[id] += +qb.dataset.d; if (cart[id] <= 0) delete cart[id]; save(); render(); return; }
    const w = e.target.closest('[data-watch]');
    if (w) { const on = w.getAttribute('aria-pressed') !== 'true'; w.setAttribute('aria-pressed', String(on)); w.textContent = on ? 'Bevakas' : 'Bevaka'; toast(on ? 'Vi mejlar när varan är tillbaka.' : 'Bevakningen är borttagen.'); }
  });
  render();

  // ---------- Meny och nyhetsbrev ----------
  const burger = $('[data-burger]'), mnav = $('#mnav');
  burger.addEventListener('click', () => { const on = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', String(on)); mnav.hidden = !on; });
  $$('#mnav a').forEach((a) => a.addEventListener('click', () => { burger.setAttribute('aria-expanded', 'false'); mnav.hidden = true; }));
  $('[data-news]').addEventListener('submit', (e) => { e.preventDefault(); e.target.hidden = true; $('[data-news-ok]').hidden = false; });
})();
