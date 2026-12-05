// The Popping Company · konceptsajt. Inga bibliotek. Korgen sparas lokalt i webbläsaren.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const kr = (n) => `${n.toLocaleString('sv-SE')} kr`;
  const FREE = 600;
  const IMG = 'assets/img/';
  document.documentElement.classList.add('js');

  // Priser och lagerstatus avlästa från thepoppingcompany.se 2026-12-05. sold:null = okänd.
  const P = [
    { id: 'yellow', n: 'Big Yellow', c: 'Sorter', m: '380 g', p: 89, sold: false, img: 'jar-yellow', tile: '#F2B21B' },
    { id: 'mix', n: 'Perfect Mix', c: 'Sorter', m: '380 g', p: 89, sold: true, img: 'jar-mix', tile: '#E0672E' },
    { id: 'red', n: 'Red', c: 'Sorter', m: '380 g', p: 89, sold: true, img: 'jar-red', tile: '#7E1A2B' },
    { id: 'blue', n: 'Blue', c: 'Sorter', m: '380 g', p: 89, sold: true, img: 'jar-blue', tile: '#23314C' },
    { id: 'white', n: 'White Mini', c: 'Sorter', m: '380 g', p: 89, sold: false, img: 'jar-white', tile: '#EFE4C8' },
    { id: 'christmas', n: 'The Christmas Selection', c: 'Kits', m: 'Presentask', p: 450, sold: false, img: 'christmas', tile: '#F6D9A0', wide: 1 },
    { id: 'kgyellow', n: '1 kg Big Yellow', c: 'Sorter', m: '1 kg', p: 160, sold: null, img: 'bag-yellow', tile: '#F6D9A0' },
    { id: 'founders', n: 'The Founder’s Favorites', c: 'Kits', m: 'Kit', p: 600, sold: true, img: 'founders', tile: '#F2C2A6', wide: 1 },
    { id: 'premium', n: 'The Premium Selection', c: 'Kits', m: 'Kit', p: 159, sold: false, tile: '#C9D0DC' },
    { id: 'tasting', n: 'The Popcorn Tasting Kit', c: 'Kits', m: 'Kit', p: 399, sold: true, tile: '#E7C9CC' },
    { id: 'movie', n: 'The Movie Night Kit', c: 'Kits', m: 'Kit', p: 159, sold: true, tile: '#1A140F', tt: '#FBF5E9' },
    { id: 'starter', n: 'Micropopcorn Starterkit', c: 'Kits', m: 'Kit', p: 420, was: 440, sold: true, tile: '#E0672E' },
    { id: 'kgmix', n: '1 kg Perfect Mix', c: 'Sorter', m: '1 kg', p: 160, sold: null, tile: '#F2C2A6' },
    { id: 'kgred', n: '1 kg Red', c: 'Sorter', m: '1 kg', p: 159, sold: null, tile: '#7E1A2B', tt: '#FBF5E9' },
    { id: 'sour', n: 'Sourcream & Chives', c: 'Kryddor', m: 'Krydda', p: 70, sold: null, img: 'spices', tile: '#EFE4C8' },
    { id: 'chili', n: 'Chili Cheese', c: 'Kryddor', m: 'Krydda', p: 70, sold: null, tile: '#F2C2A6' },
    { id: 'salt', n: 'Popcornsalt', c: 'Kryddor', m: 'Krydda', p: 60, sold: null, tile: '#EFE4C8' },
    { id: 'popper', n: 'Micropopper', c: 'Tillbehör', m: 'Silikon', p: 210, was: 279, sold: true, img: 'popper', tile: '#EFE4C8', wide: 1 },
    { id: 'outdoor', n: 'Outdoor Popper', c: 'Tillbehör', m: 'För öppen eld', p: null, sold: null, img: 'outdoor', tile: '#23314C', wide: 1 },
    { id: 'spray', n: 'Oljespray flaska', c: 'Tillbehör', m: 'Tillbehör', p: 89, sold: true, tile: '#1A140F', tt: '#FBF5E9' },
  ];
  const byId = Object.fromEntries(P.map((x) => [x.id, x]));

  // ---------- Butiksrutnät ----------
  const grid = $('[data-grid]');
  const price = (x) => x.p == null ? 'Se pris' : `${x.was ? `<s>${kr(x.was)}</s>` : ''}${kr(x.p)}`;
  const action = (x) => x.p == null
    ? `<a class="btn btn-sm btn-ghost" href="https://thepoppingcompany.se/collections/tillbehor">Se i butiken</a>`
    : x.sold ? `<button class="btn btn-sm btn-ghost" type="button" data-watch aria-pressed="false">Bevaka</button>`
      : `<button class="btn btn-sm btn-ink" type="button" data-add="${x.id}">Lägg i korgen</button>`;
  grid.innerHTML = P.map((x) => `
    <article class="p" data-c="${x.c}" data-sold="${x.sold ? 1 : 0}">
      <div class="p-tile${x.wide ? ' wide' : ''}" style="--tile:${x.tile};${x.tt ? `--tt:${x.tt}` : ''}">
        ${x.img ? `<img src="${IMG}${x.img}-s.webp" alt="${x.n}" loading="lazy">` : `<p class="p-word">${x.n.replace(/^The /, '')}<small>${x.m}</small></p>`}
        ${x.sold ? '<span class="p-badge">Slutsåld</span>' : ''}
      </div>
      <div class="p-row"><h3 class="p-name">${x.n}</h3><span class="p-price">${price(x)}</span></div>
      <p class="p-cat">${x.c} · ${x.m}</p>
      ${action(x)}
    </article>`).join('');

  let filter = 'alla';
  const applyFilter = () => {
    const only = $('[data-instock]').checked;
    $$('.p', grid).forEach((el) => { el.hidden = (filter !== 'alla' && el.dataset.c !== filter) || (only && el.dataset.sold === '1'); });
  };
  $$('[data-f]').forEach((b) => b.addEventListener('click', () => { filter = b.dataset.f; $$('[data-f]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); applyFilter(); }));
  $('[data-instock]').addEventListener('change', applyFilter);

  // ---------- Korg ----------
  const KEY = 'tpc-cart';
  let cart = JSON.parse(localStorage.getItem(KEY) || '{}');
  const drawer = $('#drawer'), scrim = $('[data-scrim]'), openBtn = $('[data-cart-open]');
  const total = () => Object.entries(cart).reduce((s, [id, q]) => s + byId[id].p * q, 0);
  const count = () => Object.values(cart).reduce((s, q) => s + q, 0);
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  function render() {
    const sum = total(), left = Math.max(0, FREE - sum);
    $('[data-count]').textContent = count();
    $('[data-sum]').textContent = kr(sum);
    $('[data-meter-t]').textContent = left ? `${kr(left)} kvar till fri frakt` : 'Ni har fri frakt';
    $('[data-meter-bar]').style.width = `${Math.min(100, (sum / FREE) * 100)}%`;
    const ids = Object.keys(cart);
    $('[data-empty]').hidden = ids.length > 0;
    $('[data-lines]').innerHTML = ids.map((id) => { const x = byId[id]; return `<li>
      <span class="th" style="--tile:${x.tile}">${x.img ? `<img src="${IMG}${x.img}-s.webp" alt="">` : ''}</span>
      <div><p class="nm">${x.n}</p><div class="qty"><button type="button" data-q="${id}" data-d="-1" aria-label="Ta bort en ${x.n}">−</button><span>${cart[id]}</span><button type="button" data-q="${id}" data-d="1" aria-label="Lägg till en ${x.n}">+</button></div></div>
      <span class="pr">${kr(x.p * cart[id])}</span></li>`; }).join('');
  }
  const toastEl = $('[data-toast]'); let tt;
  const toast = (m) => { toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); };
  function add(id) {
    cart[id] = (cart[id] || 0) + 1; save(); render();
    const n = $('[data-count]'); n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump');
    const left = Math.max(0, FREE - total());
    toast(`${byId[id].n} i korgen. ${left ? `${kr(left)} kvar till fri frakt.` : 'Ni har fri frakt.'}`);
  }
  let lastFocus;
  const setDrawer = (on) => {
    drawer.classList.toggle('on', on); drawer.setAttribute('aria-hidden', String(!on)); openBtn.setAttribute('aria-expanded', String(on));
    if (on) { lastFocus = document.activeElement; scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on')); drawer.focus(); document.body.style.overflow = 'hidden'; }
    else { scrim.classList.remove('on'); setTimeout(() => { scrim.hidden = true; }, 300); document.body.style.overflow = ''; lastFocus?.focus(); }
  };
  openBtn.addEventListener('click', () => setDrawer(true));
  $('[data-cart-close]').addEventListener('click', () => setDrawer(false));
  scrim.addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.classList.contains('on')) setDrawer(false); });

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-add]'); if (a) { add(a.dataset.add); return; }
    const q = e.target.closest('[data-q]');
    if (q) { const id = q.dataset.q; cart[id] += +q.dataset.d; if (cart[id] <= 0) delete cart[id]; save(); render(); return; }
    const w = e.target.closest('[data-watch]');
    if (w) { const on = w.getAttribute('aria-pressed') !== 'true'; w.setAttribute('aria-pressed', String(on)); w.textContent = on ? 'Bevakas' : 'Bevaka'; toast(on ? 'Vi mejlar när den är tillbaka.' : 'Bevakningen är borttagen.'); }
  });
  render();

  // ---------- Sortväljaren ----------
  const S = {
    yellow: { name: 'Big Yellow', ghost: 'Yellow', c: '#F2B21B', t: '#2A1A05', kg: 'Finns även i 1 kg för 160 kr' },
    mix: { name: 'Perfect Mix', ghost: 'Mix', c: '#E0672E', t: '#1E0F06', kg: 'Finns även i 1 kg för 160 kr' },
    red: { name: 'Red', ghost: 'Red', c: '#7E1A2B', t: '#FBF0E4', kg: 'Finns även i 1 kg för 159 kr' },
    blue: { name: 'Blue', ghost: 'Blue', c: '#23314C', t: '#F1ECE2', kg: '' },
    white: { name: 'White Mini', ghost: 'White', c: '#EFE4C8', t: '#1A140F', kg: '' },
  };
  const sorts = $('[data-sorts]'), tabs = $$('[data-sort]'), jar = $('[data-sort-img]'), addBtn = $('[data-sort-add]');
  let cur = 'yellow';
  function setSort(id, focus) {
    if (id === cur) return; cur = id;
    const s = S[id], x = byId[id];
    tabs.forEach((t, i) => { const on = t.dataset.sort === id; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; if (on) { $('[data-sort-i]').textContent = String(i + 1).padStart(2, '0'); if (focus) t.focus(); } });
    sorts.style.setProperty('--c', s.c); sorts.style.setProperty('--t', s.t);
    $('[data-sort-name]').textContent = s.name; $('[data-sort-ghost]').textContent = s.ghost;
    $('[data-sort-stock]').textContent = x.sold ? 'Slutsåld' : 'I lager';
    $('[data-sort-kg]').textContent = s.kg;
    addBtn.textContent = x.sold ? 'Bevaka' : 'Lägg i korgen';
    addBtn.setAttribute('aria-pressed', 'false');
    jar.classList.add('out');
    setTimeout(() => { jar.src = `${IMG}jar-${id}.webp`; jar.alt = `Burk med ${s.name} popcornkärnor`; jar.onload = () => jar.classList.remove('out'); if (jar.complete) jar.classList.remove('out'); }, 220);
  }
  tabs.forEach((t, i) => {
    t.tabIndex = i ? -1 : 0;
    t.addEventListener('click', () => setSort(t.dataset.sort));
    t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); setSort(tabs[(i + d + tabs.length) % tabs.length].dataset.sort, true); } });
  });
  addBtn.addEventListener('click', () => {
    if (byId[cur].sold) { const on = addBtn.getAttribute('aria-pressed') !== 'true'; addBtn.setAttribute('aria-pressed', String(on)); addBtn.textContent = on ? 'Bevakas' : 'Bevaka'; toast(on ? `Vi mejlar när ${byId[cur].n} är tillbaka.` : 'Bevakningen är borttagen.'); }
    else add(cur);
  });
  Object.keys(S).forEach((id) => { const i = new Image(); i.src = `${IMG}jar-${id}.webp`; });

  // ---------- Meny och sidhuvud ----------
  const burger = $('[data-burger]'), menu = $('#menu');
  burger.addEventListener('click', () => { const on = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', String(on)); menu.hidden = !on; });
  $$('#menu a').forEach((a) => a.addEventListener('click', () => { burger.setAttribute('aria-expanded', 'false'); menu.hidden = true; }));
  const head = $('[data-head]');
  const onScroll = () => head.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // ---------- Nyhetsbrev (skickar inget) ----------
  $('[data-news]').addEventListener('submit', (e) => { e.preventDefault(); e.target.hidden = true; $('[data-news-ok]').hidden = false; });

  // ---------- Inträde ----------
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -10% 0px' });
    $$('.sec-head, .pop-card, .p, .diff-list li, .chapters li, .ph, .stats div, .gift-img, .gift-text, .story-head, .b2b-text, .b2b-img').forEach((el) => { el.classList.add('rv'); io.observe(el); });
  }
})();
