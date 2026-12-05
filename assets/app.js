// Små interaktioner för paketsidorna. Inga bibliotek. Allt är lokalt: inget skickas någonstans.
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const FREE = 600;
  const kr = (n) => `${n.toLocaleString('sv-SE')} kr`;
  const data = JSON.parse($('#pdata')?.textContent || '{}');
  document.documentElement.classList.add('js');

  // ---------- Korg och fraktmätare ----------
  const KEY = 'tpc-concept-cart';
  let cart = JSON.parse(sessionStorage.getItem(KEY) || '[]');
  const total = () => cart.reduce((s, i) => s + i.p, 0);
  const toastEl = $('[data-toast]');
  let tt;
  const toast = (msg) => { if (!toastEl) return; toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toastEl.classList.remove('show'), 2400); };
  function render() {
    const sum = total();
    const left = Math.max(0, FREE - sum);
    $$('[data-cart-count]').forEach((el) => { el.textContent = cart.length || ''; });
    $$('[data-meter]').forEach((m) => {
      $('[data-meter-sum]', m).textContent = kr(sum);
      $('[data-meter-text]', m).textContent = left ? `${kr(left)} kvar till fri frakt` : 'Fri frakt är klar';
      $('[data-meter-bar]', m).style.width = `${Math.min(100, (sum / FREE) * 100)}%`;
      m.classList.toggle('done', !left);
    });
  }
  function add(id, p, name) {
    cart.push({ id, p });
    sessionStorage.setItem(KEY, JSON.stringify(cart));
    render();
    const left = Math.max(0, FREE - total());
    toast(`${name} i korgen. ${left ? `${kr(left)} kvar till fri frakt.` : 'Fri frakt är klar.'}`);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-add]');
    if (b) { add(b.dataset.add, +b.dataset.price, b.dataset.name); return; }
    const w = e.target.closest('[data-watch]');
    if (w) {
      const on = w.getAttribute('aria-pressed') !== 'true';
      w.setAttribute('aria-pressed', String(on));
      if (!w.classList.contains('quick') || w.textContent.trim().length > 1) w.textContent = on ? 'Bevakas' : 'Bevaka';
      toast(on ? 'Vi mejlar när varan är tillbaka.' : 'Bevakningen är borttagen.');
    }
  });
  render();

  // ---------- Meny ----------
  $$('[data-menu]').forEach((b) => b.addEventListener('click', () => {
    const m = document.getElementById(b.getAttribute('aria-controls'));
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); m.hidden = !open;
    if (b.closest('.n1')) b.closest('.n1').classList.toggle('is-solid', open || scrollY > 80);
  }));
  $$('[data-full]').forEach((b) => b.addEventListener('click', () => {
    const m = document.getElementById(b.getAttribute('aria-controls'));
    const open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); m.hidden = !open; b.textContent = open ? 'Stäng' : 'Meny';
    document.body.style.overflow = open ? 'hidden' : '';
  }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { const f = $('[data-full][aria-expanded="true"]'); if (f) f.click(); } });
  $$('.dd-btn').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'))));
  const solid = $('[data-solid]');
  if (solid) { const on = () => solid.classList.toggle('is-solid', scrollY > 80 || $('[data-menu]', solid)?.getAttribute('aria-expanded') === 'true'); addEventListener('scroll', on, { passive: true }); on(); }

  // ---------- Flikar (metoder och sortväljare) ----------
  $$('[data-tabs], [data-pick]').forEach((root) => {
    const tabs = $$('[role="tab"]', root);
    const sel = (t) => { tabs.forEach((x) => { const on = x === t; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !on; }); };
    tabs.forEach((t, i) => {
      t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1;
      t.addEventListener('click', () => sel(t));
      t.addEventListener('keydown', (e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); sel(n); } });
    });
  });

  // ---------- Filmkvällsbyggare ----------
  const bb = $('[data-builder]');
  if (bb) bb.addEventListener('click', () => {
    const picks = $$('.steps input:checked');
    if (!picks.length) { toast('Välj minst en sak först.'); return; }
    picks.forEach((i) => { const d = data[i.value]; if (d && d.p) add(i.value, d.p, d.n); });
  });

  // ---------- Kärna plus krydda ----------
  const pair = $('[data-pair]');
  if (pair) {
    const upd = () => {
      const k = $('input[name="k"]:checked', pair), s = $('input[name="s"]:checked', pair);
      $('[data-pair-name]', pair).textContent = `${data[k.value].n} med ${data[s.value].n}`;
      $('[data-pair-sum]', pair).textContent = kr(+k.dataset.p + +s.dataset.p);
    };
    pair.addEventListener('change', upd); upd();
    $('[data-pair-add]', pair).addEventListener('click', () => {
      ['k', 's'].forEach((n) => { const i = $(`input[name="${n}"]:checked`, pair); add(i.value, data[i.value].p, data[i.value].n); });
    });
  }

  // ---------- Presentväljare ----------
  const gift = $('[data-gift]');
  if (gift) {
    let max = 9999;
    const apply = () => {
      const only = $('[data-instock]', gift).checked; let shown = 0;
      $$('.grid > div', gift).forEach((c) => { const ok = +c.dataset.price <= max && (!only || c.dataset.sold === '0'); c.hidden = !ok; if (ok) shown++; });
      $('[data-empty]', gift).hidden = shown > 0;
    };
    $$('[data-max]', gift).forEach((b) => b.addEventListener('click', () => { max = +b.dataset.max; $$('[data-max]', gift).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); apply(); }));
    $('[data-instock]', gift).addEventListener('change', apply);
  }

  // ---------- Smakguide ----------
  const quiz = $('[data-quiz]');
  if (quiz) quiz.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = new FormData(quiz); const how = +f.get('how'), who = +f.get('who'), bud = +f.get('bud');
    let ids;
    if (who === 1) ids = bud === 0 ? ['premium'] : bud === 1 ? ['christmas'] : ['founders', 'christmas'];
    else if (how === 0) ids = bud === 0 ? ['yellow', 'salt'] : ['starter', 'popper'];
    else if (how === 2) ids = ['outdoor', 'kgyellow'];
    else ids = bud === 0 ? ['yellow', 'salt'] : bud === 1 ? ['kgyellow', 'chili', 'sour'] : ['kgyellow', 'kgmix', 'salt'];
    const out = $('[data-quiz-out]', quiz);
    out.innerHTML = `<p class="label">Vårt förslag</p>` + ids.map((id) => { const d = data[id]; const status = d.sold ? 'Slutsåld just nu' : d.p ? kr(d.p) : 'Pris i butiken'; return `<div class="rec"><strong>${d.n}</strong><span>${status}</span></div>`; }).join('') +
      (ids.some((id) => data[id].sold) ? '<p class="meta">Något i förslaget är slutsålt. Tryck Bevaka på produkten så hör vi av oss.</p>' : '');
    const buyable = ids.filter((id) => data[id].p && !data[id].sold);
    if (buyable.length) { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn'; b.textContent = 'Lägg förslaget i korgen'; b.addEventListener('click', () => buyable.forEach((id) => add(id, data[id].p, data[id].n))); out.append(b); }
  });

  // ---------- Timer ----------
  const tm = $('[data-timer]');
  if (tm) {
    const t = $('[data-timer-t]', tm), bar = $('[data-timer-bar]', tm), btn = $('[data-timer-btn]', tm);
    let iv = null, left = 180;
    const show = () => { t.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; bar.style.width = `${((180 - left) / 180) * 100}%`; };
    btn.addEventListener('click', () => {
      if (iv) { clearInterval(iv); iv = null; btn.textContent = 'Fortsätt'; return; }
      if (left === 0) left = 180;
      btn.textContent = 'Pausa';
      iv = setInterval(() => { left--; show(); if (left <= 0) { clearInterval(iv); iv = null; btn.textContent = 'Igen'; t.textContent = 'Klart'; } }, 1000);
    });
  }

  // ---------- Kategorichips (mobil) ----------
  const chips = $('[data-chips]');
  if (chips) $$('[data-cat]', chips).forEach((b) => b.addEventListener('click', () => {
    $$('[data-cat]', chips).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    $$('[data-group]').forEach((g) => { g.hidden = b.dataset.cat !== 'Alla' && g.dataset.group !== b.dataset.cat; });
  }));

  // ---------- Katalog ----------
  const cat = $('[data-catalog]');
  if (cat) {
    let c = 'Alla';
    const grid = $('[data-fgrid]', cat);
    const items = $$(':scope > div', grid);
    const apply = () => {
      const hide = $('[data-fstock]', cat).checked, s = $('[data-fsort]', cat).value;
      const sorted = [...items].sort((a, b) => s === 'pa' ? a.dataset.p - b.dataset.p : s === 'pd' ? (b.dataset.p % 99999) - (a.dataset.p % 99999) : s === 'n' ? a.dataset.n.localeCompare(b.dataset.n, 'sv') : a.dataset.i - b.dataset.i);
      let n = 0;
      sorted.forEach((el) => { const ok = (c === 'Alla' || el.dataset.cat === c) && !(hide && el.dataset.sold === '1'); el.hidden = !ok; if (ok) n++; grid.append(el); });
      $('[data-fcount]', cat).textContent = `${n} ${n === 1 ? 'produkt' : 'produkter'}`;
    };
    $$('[data-fcat]', cat).forEach((b) => b.addEventListener('click', () => { c = b.dataset.fcat; $$('[data-fcat]', cat).forEach((x) => x.setAttribute('aria-pressed', String(x === b))); apply(); }));
    $('[data-fstock]', cat).addEventListener('change', apply);
    $('[data-fsort]', cat).addEventListener('change', apply);
  }

  // ---------- Privat / Företag ----------
  const modes = $$('[data-mode]');
  if (modes.length) {
    const h1 = $('.hero .h1'); const orig = h1.textContent;
    const set = (m) => {
      document.body.dataset.view = m;
      modes.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.mode === m)));
      h1.textContent = m === 'privat' ? 'Seriously good popcorn.' : orig;
      $$('.b2bf, .b2bform, .figures').forEach((s) => { s.hidden = m === 'privat'; });
    };
    modes.forEach((b) => b.addEventListener('click', () => set(b.dataset.mode)));
  }

  // ---------- Formulär (konceptet skickar inget) ----------
  $$('[data-form]').forEach((f) => f.addEventListener('submit', (e) => { e.preventDefault(); const ok = $('[data-form-ok]', f); if (ok) ok.hidden = false; f.querySelector('button[type="submit"]').disabled = true; }));

  // ---------- Inträde: ett mönster, en gång per element ----------
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    $$('main .sec .sh, main .sec .grid > *, main .tline li, main .pr li, main .figs > div, main .rows li').forEach((el) => { el.classList.add('rv'); io.observe(el); });
  }
})();
