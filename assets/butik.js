// Förslag 2 · butik. Gemensam logik för start, kategori, produkt och varukorg. Inga bibliotek.
(() => {
  const { P, BEST, CATS, REV } = window.TPC;
  const SCORE = REV.score.toFixed(1).replace('.', ',');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const kr = (n) => `${n.toLocaleString('sv-SE')} kr`;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FREE = 600, SHIP = 69, IMG = '../assets/shop/';
  const by = Object.fromEntries(P.map((x) => [x.id, x]));
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page;
  const params = new URLSearchParams(location.search);
  const onSale = (x) => x.was && x.was > x.p;

  // ---------- Säsong: byts automatiskt efter månad ----------
  const m = new Date().getMonth() + 1;
  const SEASON = m >= 11 ? { ann: 'Beställ julklapparna i tid: vi skickar tisdagar och torsdagar <span>|</span> Fri frakt över 600 kr', kick: 'Julens godaste present', camp: 'Julen börjar här', campbtn: 'Se presenttips', href: 'kategori.html?c=kits' }
    : m >= 5 && m <= 8 ? { kick: 'Säsong för öppen eld', camp: 'Sommarkväll vid elden', campbtn: 'Till Outdoor Popper', href: 'produkt.html?p=outdoor-popper' }
      : { kick: 'Gourmetpopcorn sedan Shark Tank', camp: 'Popcornkväll hemma', campbtn: 'Se kits', href: 'kategori.html?c=kits' };
  $$('[data-season]').forEach((el) => { const v = SEASON[el.dataset.season]; if (v) el.innerHTML = v; });
  $$('[data-season-href]').forEach((el) => { el.href = SEASON.href; });

  // ---------- Produktkort ----------
  const card = (x) => {
    const sale = onSale(x);
    const badge = sale ? `<span class="badge">−${Math.round((1 - x.p / x.was) * 100)} %</span>` : !x.av ? '<span class="badge gray">Slutsåld</span>' : '';
    const alt = x.img[1] ? `<img class="alt" src="${IMG}${x.img[1]}.webp" alt="" loading="lazy" width="900" height="900">` : '';
    return `<article class="pc" data-id="${x.id}">
      <a class="pc-img${alt ? ' has-alt' : ''}" href="produkt.html?p=${x.id}" tabindex="-1" aria-hidden="true"><img src="${IMG}${x.img[0]}.webp" alt="" loading="lazy" width="900" height="900">${alt}${badge}</a>
      <div class="pc-row"><h3 class="pc-n"><a href="produkt.html?p=${x.id}">${esc(x.n)}</a></h3><span class="pc-p${sale ? ' sale' : ''}">${kr(x.p)}${sale ? `<s>${kr(x.was)}</s>` : ''}</span></div>
      <p class="pc-m">${esc(x.m)}</p>
      ${x.av ? `<button class="btn btn-r btn-s" type="button" data-add="${x.id}">Köp</button>` : '<button class="btn btn-o btn-s" type="button" data-watch aria-pressed="false">Bevaka</button>'}
    </article>`;
  };

  // ---------- Korg ----------
  const KEY = 'tpc-cart-b';
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { cart = {}; }
  Object.keys(cart).forEach((id) => { if (!by[id] || !by[id].av) delete cart[id]; });
  const total = () => Object.entries(cart).reduce((s, [id, n]) => s + by[id].p * n, 0);
  const count = () => Object.values(cart).reduce((s, n) => s + n, 0);
  const save = () => localStorage.setItem(KEY, JSON.stringify(cart));
  const meterText = (sum) => { const left = Math.max(0, FREE - sum); return left ? `${kr(left)} kvar till fri frakt` : 'Ni har fri frakt'; };
  const th = (x) => `<span class="th"><img src="${IMG}${x.img[0]}.webp" alt=""></span>`;
  const qty = (id) => `<div class="qty"><button type="button" data-qty="${id}" data-d="-1" aria-label="Ta bort en ${esc(by[id].n)}">−</button><span>${cart[id]}</span><button type="button" data-qty="${id}" data-d="1" aria-label="Lägg till en ${esc(by[id].n)}">+</button></div>`;

  function render() {
    const sum = total(), n = count(), ids = Object.keys(cart);
    $('[data-hsum]').textContent = kr(sum);
    const hc = $('[data-hcount]'); hc.textContent = n; hc.hidden = !n;
    $('[data-sum]').textContent = kr(sum);
    $('[data-meter-t]').textContent = meterText(sum);
    $('[data-meter-bar]').style.width = `${Math.min(100, (sum / FREE) * 100)}%`;
    $('[data-empty]').hidden = ids.length > 0;
    $('[data-lines]').innerHTML = ids.map((id) => { const x = by[id]; return `<li>${th(x)}<div><p class="nm">${esc(x.n)}</p>${qty(id)}</div><span class="pr">${kr(x.p * cart[id])}</span></li>`; }).join('');
    if (page === 'cart') renderCartPage();
  }

  const drawer = $('#drawer'), scrim = $('[data-scrim]'), openBtn = $('[data-cart-open]');
  let last;
  const setDrawer = (on) => {
    drawer.classList.toggle('on', on); drawer.setAttribute('aria-hidden', String(!on)); openBtn.setAttribute('aria-expanded', String(on));
    if (on) { last = document.activeElement; scrim.hidden = false; requestAnimationFrame(() => scrim.classList.add('on')); drawer.focus(); document.body.style.overflow = 'hidden'; }
    else { scrim.classList.remove('on'); setTimeout(() => { scrim.hidden = true; }, 300); document.body.style.overflow = ''; last?.focus(); }
  };
  openBtn.addEventListener('click', () => (page === 'cart' ? $('.cp-main h1').scrollIntoView() : setDrawer(true)));
  $('[data-cart-close]').addEventListener('click', () => setDrawer(false));
  scrim.addEventListener('click', () => setDrawer(false));

  const toastEl = $('[data-toast]'); let tt;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); };

  // Varan flyger till korgen
  const fly = (from) => {
    if (still || !from) return;
    const img = from.closest('.pc, .pd')?.querySelector('.pc-img img, .pd-main img');
    if (!img) return;
    const a = img.getBoundingClientRect(), b = openBtn.getBoundingClientRect();
    const c = img.cloneNode(); c.className = 'flyer';
    Object.assign(c.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: .6 }],
      { duration: 650, easing: 'cubic-bezier(.5,0,.75,.4)' }).onfinish = () => c.remove();
  };

  const add = (id, n = 1, btn) => {
    cart[id] = (cart[id] || 0) + n; save(); render(); fly(btn);
    setTimeout(() => { openBtn.classList.remove('bump'); void openBtn.offsetWidth; openBtn.classList.add('bump'); }, still ? 0 : 600);
    toast(`${by[id].n} ligger i varukorgen. ${meterText(total())}.`);
  };

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-add]');
    if (a) { add(a.dataset.add, +(a.dataset.n || 1), a); return; }
    const q = e.target.closest('[data-qty]');
    if (q) { const id = q.dataset.qty; cart[id] += +q.dataset.d; if (cart[id] <= 0) delete cart[id]; save(); render(); return; }
    const rm = e.target.closest('[data-rm]');
    if (rm) { delete cart[rm.dataset.rm]; save(); render(); return; }
    const w = e.target.closest('[data-watch]');
    if (w) { const on = w.getAttribute('aria-pressed') !== 'true'; w.setAttribute('aria-pressed', String(on)); w.textContent = on ? 'Bevakas' : 'Bevaka'; toast(on ? 'Vi mejlar när varan är tillbaka.' : 'Bevakningen är borttagen.'); }
  });

  // ---------- Megameny ----------
  const items = $$('.mm-item');
  let closeT;
  const closeAll = () => items.forEach((i) => { i.classList.remove('open'); i.querySelector('.mm-top').setAttribute('aria-expanded', 'false'); });
  items.forEach((it) => {
    const top = it.querySelector('.mm-top');
    top.setAttribute('aria-expanded', 'false');
    it.addEventListener('mouseenter', () => { clearTimeout(closeT); closeAll(); it.classList.add('open'); top.setAttribute('aria-expanded', 'true'); });
    it.addEventListener('mouseleave', () => { closeT = setTimeout(closeAll, 160); });
    it.addEventListener('focusin', () => { if (!it.classList.contains('open')) { closeAll(); it.classList.add('open'); top.setAttribute('aria-expanded', 'true'); } });
    it.addEventListener('focusout', (e) => { if (!it.contains(e.relatedTarget)) { it.classList.remove('open'); top.setAttribute('aria-expanded', 'false'); } });
  });

  // ---------- Sök ----------
  $$('[data-search]').forEach((form) => {
    const q = $('[data-q]', form), sugg = $('[data-sugg]', form);
    q.addEventListener('input', () => {
      const v = q.value.trim().toLowerCase();
      if (!v) { sugg.hidden = true; return; }
      const hits = P.filter((x) => `${x.n} ${x.m} ${CATS[x.c].t}`.toLowerCase().includes(v)).slice(0, 6);
      sugg.innerHTML = hits.length ? hits.map((x) => `<li><a href="produkt.html?p=${x.id}">${th(x)}<span>${esc(x.n)}<small>${esc(x.m)}</small></span><em>${kr(x.p)}</em></a></li>`).join('') : '<li class="none">Inga träffar</li>';
      sugg.hidden = false;
    });
    form.addEventListener('submit', (e) => { e.preventDefault(); const a = $('a', sugg); if (a) location.href = a.href; });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-search]')) $$('[data-sugg]').forEach((s) => { s.hidden = true; }); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (drawer.classList.contains('on')) setDrawer(false);
    $$('[data-sugg]').forEach((s) => { s.hidden = true; });
    closeAll();
  });

  // ---------- Sortguide (flikar med piltangenter) ----------
  const tabs = $$('.guide-tabs [role=tab]');
  const pick = (t, focus) => {
    tabs.forEach((b) => { const on = b === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; document.getElementById(b.getAttribute('aria-controls')).hidden = !on; });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', (e) => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (k) { e.preventDefault(); pick(tabs[(i + k + tabs.length) % tabs.length], true); }
      if (e.key === 'Home') { e.preventDefault(); pick(tabs[0], true); }
      if (e.key === 'End') { e.preventDefault(); pick(tabs[tabs.length - 1], true); }
    });
  });

  // ---------- Karuseller ----------
  $$('[data-scroll]').forEach((b) => b.addEventListener('click', () => { const r = document.getElementById(b.dataset.scroll); r.scrollBy({ left: +b.dataset.dir * r.clientWidth * 0.8, behavior: still ? 'auto' : 'smooth' }); }));
  $$('.rail[id]').forEach((r) => {
    const btns = $$(`[data-scroll="${r.id}"]`);
    const upd = () => btns.forEach((b) => { b.disabled = +b.dataset.dir < 0 ? r.scrollLeft < 4 : r.scrollLeft + r.clientWidth >= r.scrollWidth - 4; });
    r.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });

  // ---------- Kategorisida ----------
  if (page === 'cat') {
    const c = CATS[params.get('c')] ? params.get('c') : 'sorter';
    const C = CATS[c];
    document.title = `${C.t} · The Popping Company`;
    $('[data-cat-title]').textContent = C.t; $('[data-cat-crumb]').textContent = C.t; $('[data-cat-desc]').textContent = C.d;
    $$('[data-cat]').forEach((a) => { if (a.dataset.cat === c) a.setAttribute('aria-current', 'page'); });
    $$('.mm-top').forEach((a) => { if (a.getAttribute('href') === `kategori.html?c=${c}`) a.setAttribute('aria-current', 'page'); });
    const list = c === 'bastsaljare' ? BEST.map((id) => by[id]) : c === 'erbjudanden' ? P.filter(onSale) : P.filter((x) => x.c === c);
    const grid = $('[data-grid]');
    const draw = () => {
      const s = $('[data-sort]').value, stock = $('[data-stock]').checked;
      let l = list.filter((x) => !stock || x.av);
      if (!s) l = [...l].sort((a, b) => b.av - a.av);
      if (s === 'pa') l = [...l].sort((a, b) => a.p - b.p);
      if (s === 'pd') l = [...l].sort((a, b) => b.p - a.p);
      if (s === 'n') l = [...l].sort((a, b) => a.n.localeCompare(b.n, 'sv'));
      grid.innerHTML = l.map(card).join('');
      $('[data-count]').textContent = `${l.length} ${l.length === 1 ? 'produkt' : 'produkter'}`;
    };
    $('[data-sort]').addEventListener('change', draw);
    $('[data-stock]').addEventListener('change', draw);
    draw();
  }

  // ---------- Produktsida ----------
  if (page === 'product') {
    const x = by[params.get('p')] || by['big-yellow'];
    const C = CATS[x.c], sale = onSale(x);
    document.title = `${x.n} · The Popping Company`;
    $('meta[name="description"]').content = x.d.slice(0, 155);
    $('[data-pd-catlink]').href = `kategori.html?c=${x.c}`; $('[data-pd-catlink]').textContent = C.t;
    $('[data-pd-crumb]').textContent = x.n;
    $('[data-pd-cat]').textContent = C.t;
    $('[data-pd-name]').textContent = x.n;
    $('[data-pd-m]').textContent = x.m;
    $('[data-pd-price]').innerHTML = sale ? `<b class="sale">${kr(x.p)}</b> <s>${kr(x.was)}</s> <em>Spara ${kr(x.was - x.p)}</em>` : `<b>${kr(x.p)}</b>`;
    $('[data-pd-stock]').innerHTML = x.av ? '<i class="dot ok"></i>I lager, skickas nästa tisdag eller torsdag' : '<i class="dot"></i>Slutsåld just nu';
    const main = $('[data-pd-main]'), thumbs = $('[data-pd-thumbs]');
    const show = (i) => {
      main.innerHTML = `<img src="${IMG}${x.img[i]}.webp" alt="${esc(x.n)}" width="900" height="900">${sale ? `<span class="badge">−${Math.round((1 - x.p / x.was) * 100)} %</span>` : ''}`;
      $$('button', thumbs).forEach((b, j) => b.setAttribute('aria-current', String(i === j)));
    };
    thumbs.innerHTML = x.img.length > 1 ? x.img.map((im, i) => `<button type="button" aria-label="Bild ${i + 1} av ${x.img.length}"><img src="${IMG}${im}.webp" alt=""></button>`).join('') : '';
    $$('button', thumbs).forEach((b, i) => b.addEventListener('click', () => show(i)));
    show(0);
    let n = 1;
    const buy = $('[data-pd-buy]');
    buy.innerHTML = x.av
      ? `<div class="pd-qty"><button type="button" data-pq="-1" aria-label="Minska antal">−</button><output aria-live="polite">1</output><button type="button" data-pq="1" aria-label="Öka antal">+</button></div><button class="btn btn-r pd-add" type="button" data-add="${x.id}" data-n="1">Lägg i varukorgen</button>`
      : '<button class="btn btn-o pd-add" type="button" data-watch aria-pressed="false">Bevaka</button><p class="pd-note">Vi mejlar när den är tillbaka.</p>';
    $$('[data-pq]', buy).forEach((b) => b.addEventListener('click', () => { n = Math.max(1, Math.min(20, n + +b.dataset.pq)); $('output', buy).textContent = n; $('.pd-add', buy).dataset.n = n; }));
    // Beskrivning: bocklistor blir punktlistor
    const parts = x.d.split('✓').map((s) => s.trim()).filter(Boolean);
    $('[data-pd-desc]').innerHTML = `<p>${esc(parts[0] || '')}</p>${parts.length > 1 ? `<ul class="ticks">${parts.slice(1).map((s) => `<li>${esc(s)}</li>`).join('')}</ul>` : ''}`;
    // Passar bra med: kryddor till kärnor, kärnor till tillbehör
    const pair = { sorter: ['sourcream-chives-popcornkrydd', 'chili-cheese', 'micropopper', 'utan-namn-23mars_07-44'], storpack: ['sourcream-chives-popcornkrydd', 'chili-cheese', 'olje-spray-flaska', 'micropopper'], kryddor: ['olje-spray-flaska', 'big-yellow', 'white-mini-380g', 'micropopper'], tillbehor: ['big-yellow', 'white-mini-380g', 'sourcream-chives-popcornkrydd', 'olje-spray-flaska'], kits: ['sourcream-chives-popcornkrydd', 'big-yellow', 'the-christmas-selection', 'the-premium-selection'] }[x.c];
    $('[data-related]').innerHTML = pair.filter((id) => id !== x.id).slice(0, 4).map((id) => card(by[id])).join('');
    // Recensioner för just den här produkten, annars butikens snitt
    const mine = REV.reviews.filter((r) => r.p === x.id);
    $('[data-pd-rate-t]').textContent = mine.length ? `${SCORE} i butikens snitt · ${mine.length} ${mine.length === 1 ? 'recension' : 'recensioner'} nedan` : `${SCORE} av 5 i butikens snitt (${REV.count} recensioner)`;
    if (!mine.length) $('[data-pd-rate]').href = 'index.html#omdomen';
    if (mine.length) {
      $('[data-pd-rev]').hidden = false;
      $('[data-pd-rev-list]').innerHTML = mine.map((r) => `<figure class="rc"><span class="stars" aria-label="5 av 5">★★★★★</span><blockquote>${esc(r.t)}</blockquote><figcaption><b>${esc(r.who)}</b> · Verifierat köp</figcaption></figure>`).join('');
    }
    // Fast köpknapp på mobil när huvudknappen har scrollat ur bild
    if (x.av) {
      const bar = $('[data-sticky]'); $('[data-sticky-n]').innerHTML = `${esc(x.n)} <b>${kr(x.p)}</b>`;
      $('[data-sticky-btn]').addEventListener('click', () => add(x.id, n, $('.pd-add')));
      new IntersectionObserver(([en]) => { bar.hidden = en.isIntersecting || en.boundingClientRect.top > 0; }).observe($('.pd-add'));
    }
  }

  // ---------- Varukorgssida ----------
  function renderCartPage() {
    const ids = Object.keys(cart), sum = total(), ship = sum >= FREE || !sum ? 0 : SHIP;
    $('[data-cp-empty]').hidden = ids.length > 0;
    $('[data-cp-lines]').innerHTML = ids.map((id) => { const x = by[id]; return `<li><a href="produkt.html?p=${id}" tabindex="-1" aria-hidden="true">${th(x)}</a><div><a class="nm" href="produkt.html?p=${id}">${esc(x.n)}</a><p class="pc-m">${esc(x.m)} · ${kr(x.p)}</p>${qty(id)}</div><div class="cp-r"><b>${kr(x.p * cart[id])}</b><button type="button" class="link" data-rm="${id}">Ta bort</button></div></li>`; }).join('');
    $('[data-cp-sub]').textContent = kr(sum);
    $('[data-cp-ship]').textContent = !sum ? '–' : ship ? kr(ship) : 'Fri frakt';
    $('[data-cp-tot]').textContent = kr(sum + ship);
    $('[data-meter-t2]').textContent = meterText(sum);
    $('[data-meter-bar2]').style.width = `${Math.min(100, (sum / FREE) * 100)}%`;
  }
  render();

  // ---------- Film ----------
  const hv = $('.hero-v'), pb = $('[data-pause]');
  if (hv) {
    const setPaused = (on) => { if (on) hv.pause(); else hv.play().catch(() => {}); pb.setAttribute('aria-pressed', String(on)); pb.setAttribute('aria-label', on ? 'Spela filmen' : 'Pausa filmen'); };
    if (still) setPaused(true);
    pb.addEventListener('click', () => setPaused(pb.getAttribute('aria-pressed') !== 'true'));
  }
  if (!still && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) e.target.play().catch(() => {}); else e.target.pause(); }), { threshold: 0.25 });
    $$('[data-lazyv]').forEach((v) => io.observe(v));
    // Mjuk entré för sektioner
    const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('.rv').forEach((el) => { el.classList.add('pre'); ro.observe(el); });
  }

  // ---------- Header, meny, nyhetsbrev ----------
  const hd = $('.hd');
  addEventListener('scroll', () => hd.classList.toggle('stuck', scrollY > 120), { passive: true });
  const burger = $('[data-burger]'), mnav = $('#mnav');
  burger.addEventListener('click', () => { const on = burger.getAttribute('aria-expanded') !== 'true'; burger.setAttribute('aria-expanded', String(on)); mnav.hidden = !on; });
  $('[data-news]').addEventListener('submit', (e) => { e.preventDefault(); e.target.hidden = true; $('[data-news-ok]').hidden = false; });
})();
