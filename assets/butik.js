// Förslag 2 · butik. Sidorna är färdigbyggda i HTML; skriptet lägger bara till korg, sök, meny och rörelse. Inga bibliotek.
(() => {
  const { P } = window.TPC;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const kr = (n) => `${n.toLocaleString('sv-SE')} kr`;
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const FREE = 600, SHIP = 69, IMG = '../assets/shop/';
  const by = Object.fromEntries(P.map((x) => [x.id, x]));
  const url = (id) => `produkt-${id}.html`;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const page = document.body.dataset.page;

  // ---------- Säsong: byts automatiskt efter månad ----------
  const m = new Date().getMonth() + 1;
  const SEASON = m >= 11 ? { ann: 'Julklappar? Vi skickar tisdagar och torsdagar <span>|</span><b>Fri frakt över 600 kr</b>', camp: 'Julen börjar här', campbtn: 'Se kits och presenter', href: 'kategori-kits.html' }
    : m >= 5 && m <= 8 ? { camp: 'Sommarkväll vid elden', campbtn: 'Till Outdoor Popper', href: url('outdoor-popper') }
      : { camp: 'Popcornkväll hemma', campbtn: 'Se kits', href: 'kategori-kits.html' };
  $$('[data-season]').forEach((el) => { const v = SEASON[el.dataset.season]; if (v) el.innerHTML = v; });
  $$('[data-season-href]').forEach((el) => { el.href = SEASON.href; });

  // ---------- Korg ----------
  const KEY = 'tpc-cart-b';
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { cart = {}; }
  Object.keys(cart).forEach((id) => { if (!by[id] || !by[id].av) delete cart[id]; });
  const total = () => Object.entries(cart).reduce((s, [id, n]) => s + by[id].p * n, 0);
  const count = () => Object.values(cart).reduce((s, n) => s + n, 0);
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* privat läge */ } };
  const meterText = (sum) => { const left = Math.max(0, FREE - sum); return left ? `${kr(left)} kvar till fri frakt` : 'Ni har fri frakt'; };
  const th = (x) => `<span class="th"><img src="${IMG}${x.img}.webp" alt=""></span>`;
  const qty = (id) => `<div class="qty"><button type="button" data-qty="${id}" data-d="-1" aria-label="Ta bort en ${esc(by[id].n)}">−</button><span>${cart[id]}</span><button type="button" data-qty="${id}" data-d="1" aria-label="Lägg till en ${esc(by[id].n)}">+</button></div>`;

  function render() {
    const sum = total(), n = count(), ids = Object.keys(cart);
    $('[data-hsum]').textContent = kr(sum);
    const hc = $('[data-hcount]'); hc.textContent = n; hc.hidden = !n;
    $('[data-sum]').textContent = kr(sum);
    $('[data-meter-t]').textContent = meterText(sum);
    $('[data-meter-bar]').style.width = `${Math.min(100, (sum / FREE) * 100)}%`;
    $('[data-empty]').hidden = ids.length > 0;
    $('[data-lines]').innerHTML = ids.map((id) => { const x = by[id]; return `<li>${th(x)}<div><a class="nm" href="${url(id)}">${esc(x.n)}</a>${qty(id)}</div><span class="pr">${kr(x.p * cart[id])}</span></li>`; }).join('');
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
  $$('[data-cart-close]').forEach((b) => b.addEventListener('click', () => setDrawer(false)));
  scrim.addEventListener('click', () => setDrawer(false));

  const toastEl = $('[data-toast]'); let tt;
  const toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('on'), 2600); };

  // Varan flyger till korgen
  const fly = (from) => {
    if (still || !from) return;
    const img = from.closest('.pc, .gp')?.querySelector('.pc-img img, .gp-img img') || (page === 'product' ? $('.pd-main img') : null);
    if (!img) return;
    const a = img.getBoundingClientRect(), b = openBtn.getBoundingClientRect();
    if (!a.width) return;
    const c = img.cloneNode(); c.className = 'flyer'; c.removeAttribute('data-main');
    Object.assign(c.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
    document.body.append(c);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    c.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: .6 }],
      { duration: 650, easing: 'cubic-bezier(.5,0,.75,.4)' }).onfinish = () => c.remove();
  };

  const add = (id, n = 1, btn) => {
    if (!by[id]) return;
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
    if (w) {
      const on = w.getAttribute('aria-pressed') !== 'true'; w.setAttribute('aria-pressed', String(on));
      const sr = w.querySelector('.sr'); w.textContent = on ? 'Bevakas' : 'Bevaka'; if (sr) w.append(sr);
      toast(on ? 'Bevakad i den här webbläsaren.' : 'Bevakningen är borttagen.');
    }
  });

  // ---------- Megameny: öppnas efter en kort paus så att den inte fladdrar förbi ----------
  const items = $$('.mm-item');
  let closeT, openT;
  const closeAll = () => items.forEach((i) => { i.classList.remove('open'); i.querySelector('.mm-top').setAttribute('aria-expanded', 'false'); });
  const open = (it) => { closeAll(); it.classList.add('open'); it.querySelector('.mm-top').setAttribute('aria-expanded', 'true'); };
  items.forEach((it) => {
    it.querySelector('.mm-top').setAttribute('aria-expanded', 'false');
    it.addEventListener('mouseenter', () => {
      clearTimeout(closeT); clearTimeout(openT);
      if (items.some((i) => i.classList.contains('open'))) open(it); else openT = setTimeout(() => open(it), 140);
    });
    it.addEventListener('mouseleave', () => { clearTimeout(openT); closeT = setTimeout(closeAll, 180); });
    it.addEventListener('focusin', () => { if (!it.classList.contains('open')) open(it); });
    it.addEventListener('focusout', (e) => { if (!it.contains(e.relatedTarget)) { it.classList.remove('open'); it.querySelector('.mm-top').setAttribute('aria-expanded', 'false'); } });
  });

  // ---------- Sök ----------
  $$('[data-search]').forEach((form) => {
    const q = $('[data-q]', form), sugg = $('[data-sugg]', form);
    q.addEventListener('input', () => {
      const v = q.value.trim().toLowerCase();
      if (!v) { sugg.hidden = true; return; }
      const hits = P.filter((x) => `${x.n} ${x.m} ${x.c}`.toLowerCase().includes(v)).sort((a, b) => (b.n.toLowerCase().includes(v) - a.n.toLowerCase().includes(v)) || (b.av - a.av)).slice(0, 6);
      sugg.innerHTML = hits.length ? hits.map((x) => `<li><a href="${url(x.id)}">${th(x)}<span>${esc(x.n)}<small>${esc(x.m)}${x.av ? '' : ' · slutsåld'}</small></span><em>${kr(x.p)}</em></a></li>`).join('') : '<li class="none">Inga träffar</li>';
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
    t.closest('.guide').style.setProperty('--sc', t.dataset.sc);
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

  // ---------- Kategorisida: sortera och filtrera korten som redan finns ----------
  if (page === 'cat') {
    const grid = $('[data-grid]'), cards = $$('.pc', grid);
    cards.forEach((c, i) => { c.dataset.i = i; });
    const draw = () => {
      const s = $('[data-sort]').value, stock = $('[data-stock]').checked;
      const l = [...cards];
      if (s === 'pa') l.sort((a, b) => a.dataset.p - b.dataset.p);
      else if (s === 'pd') l.sort((a, b) => b.dataset.p - a.dataset.p);
      else if (s === 'n') l.sort((a, b) => a.dataset.n.localeCompare(b.dataset.n, 'sv'));
      else l.sort((a, b) => a.dataset.i - b.dataset.i);
      l.forEach((c) => { c.hidden = stock && c.dataset.av === '0'; grid.append(c); });
      const n = l.filter((c) => !c.hidden).length;
      $('[data-count]').textContent = `${n} ${n === 1 ? 'produkt' : 'produkter'}${stock ? ' i lager' : ''}`;
    };
    $('[data-sort]').addEventListener('change', draw);
    $('[data-stock]').addEventListener('change', draw);
  }

  // ---------- Produktsida ----------
  if (page === 'product') {
    const main = $('[data-main]');
    $$('[data-thumb]').forEach((b) => b.addEventListener('click', () => {
      main.src = b.dataset.thumb;
      $$('[data-thumb]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    }));
    const addBtn = $('.pd-add[data-add]');
    let n = 1;
    $$('[data-pq]').forEach((b) => b.addEventListener('click', () => { n = Math.max(1, Math.min(20, n + +b.dataset.pq)); $('[data-pq-out]').textContent = n; addBtn.dataset.n = n; }));
    const bar = $('[data-sticky]');
    if (bar && addBtn) {
      $('[data-sticky-btn]').addEventListener('click', () => add(addBtn.dataset.add, n, addBtn));
      new IntersectionObserver(([en]) => { bar.hidden = en.isIntersecting || en.boundingClientRect.top > 0; }).observe(addBtn);
    }
  }

  // ---------- Varukorgssida ----------
  function renderCartPage() {
    const ids = Object.keys(cart), sum = total(), ship = sum >= FREE || !sum ? 0 : SHIP;
    $('[data-cp-empty]').hidden = ids.length > 0;
    $('[data-cp-lines]').innerHTML = ids.map((id) => { const x = by[id]; return `<li><a href="${url(id)}" tabindex="-1" aria-hidden="true">${th(x)}</a><div><a class="nm" href="${url(id)}">${esc(x.n)}</a><p class="pc-m">${esc(x.m)} · ${kr(x.p)}</p>${qty(id)}</div><div class="cp-r"><b>${kr(x.p * cart[id])}</b><button type="button" class="link" data-rm="${id}">Ta bort<span class="sr"> ${esc(x.n)}</span></button></div></li>`; }).join('');
    $('[data-cp-sub]').textContent = kr(sum);
    $('[data-cp-ship]').textContent = !sum ? '–' : ship ? kr(ship) : 'Fri frakt';
    $('[data-cp-tot]').textContent = kr(sum + ship);
    $('[data-meter-t2]').textContent = meterText(sum);
    $('[data-meter-bar2]').style.width = `${Math.min(100, (sum / FREE) * 100)}%`;
  }
  render();

  // ---------- Film: mindre fil på mobil, ingen autostart vid reducerad rörelse eller sparläge ----------
  const hv = $('.hero-v'), pb = $('[data-pause]');
  if (hv) {
    const setPaused = (on) => { if (on) hv.pause(); else { if (!hv.getAttribute('src')) hv.src = innerWidth < 768 ? hv.dataset.srcM : hv.dataset.srcD; hv.play().catch(() => {}); } pb.setAttribute('aria-pressed', String(on)); pb.setAttribute('aria-label', on ? 'Spela filmen' : 'Pausa filmen'); };
    const c = navigator.connection, slow = c && (c.saveData || /2g/.test(c.effectiveType || ''));
    const start = () => { hv.src = innerWidth < 768 ? hv.dataset.srcM : hv.dataset.srcD; if (!still && !slow) hv.play().catch(() => {}); };
    if (still || slow) { hv.removeAttribute('autoplay'); setPaused(true); }
    else if (document.readyState === 'complete') setTimeout(start, 300); else addEventListener('load', () => setTimeout(start, 300), { once: true });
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
