"""Bygger förslag 2 (forslag-butik/) från tools/butik-produkter.json.

Kör: python3 tools/bygg-butik.py
Skriver assets/tpc-data.js samt forslag-butik/{index,kategori,produkt,korg}.html.
Produktdata är en ögonblicksbild av thepoppingcompany.se/products.json (6 december 2026).
"""
import json, html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
raw = {p['h']: p for p in json.load(open(ROOT / 'tools/butik-produkter.json', encoding='utf-8'))}
REV = json.load(open(ROOT / 'tools/butik-recensioner.json', encoding='utf-8'))
SCORE = f"{REV['score']:.1f}".replace('.', ',')

# handle: (namn, kategori, kort rad, bilder som inte är reklamgrafik)
SKIP_IMG = {'micropopper-2', 'perfect-mix-380g-2'}
CONF = [
    ('big-yellow', 'Big Yellow', 'sorter', 'Burk 380 g'),
    ('white-mini-380g', 'White Mini', 'sorter', 'Burk 380 g'),
    ('perfect-mix-380g', 'Perfect Mix', 'sorter', 'Burk 380 g'),
    ('red-380-g', 'Red', 'sorter', 'Burk 380 g'),
    ('blue-mini-flaska-380-g', 'Blue', 'sorter', 'Burk 380 g'),
    ('red-popcorn-pase', 'Red', 'sorter', 'Påse 300 g'),
    ('blue-mini-pase', 'Blue Mini', 'sorter', 'Påse 300 g'),
    ('1kg-ekologiska-big-yellow', 'Big Yellow 1 kg', 'storpack', 'Påse 1 kg'),
    ('1kg-perfect-mix', 'Perfect Mix 1 kg', 'storpack', 'Påse 1 kg'),
    ('1kg-red', 'Red 1 kg', 'storpack', 'Påse 1 kg'),
    ('1kg-white-mini', 'White Mini 1 kg', 'storpack', 'Påse 1 kg'),
    ('the-christmas-selection', 'The Christmas Selection', 'kits', 'Presentask med tre sorter och två kryddor'),
    ('the-popcorn-tasting-kit', 'The Popcorn Tasting Kit', 'kits', 'Kit, 6 × 100 g och två kryddor'),
    ('founders-must-haves-kit', 'The Founder’s Favorites', 'kits', 'Kit med Micropopper och oljespray'),
    ('happy-holiday-kopia', 'The Movie Night Kit', 'kits', 'Presentask för filmkvällen'),
    ('the-premium-selection', 'The Premium Selection', 'kits', 'Presentask, 3 × 150 g'),
    ('micropopcorn-2-0', 'Micropopcorn Starterkit', 'kits', 'Micropopper och tre sorter'),
    ('sourcream-chives-popcornkrydd', 'Sourcream & Chives', 'kryddor', 'Popcornkrydda'),
    ('chili-cheese', 'Chili Cheese', 'kryddor', 'Popcornkrydda'),
    ('utan-namn-23mars_07-44', 'Popcornsalt', 'kryddor', 'Havssalt, extra finmalet'),
    ('micropopper', 'Micropopper', 'tillbehor', 'Silikonskål för micron'),
    ('outdoor-popper', 'Outdoor Popper', 'tillbehor', 'För öppen eld'),
    ('olje-spray-flaska', 'Oljesprayflaska', 'tillbehor', 'Får kryddan att fastna'),
]
# 1kg-blue saknar produktfoto i butiken och visas därför inte.
BEST = ['1kg-ekologiska-big-yellow', 'red-popcorn-pase', 'micropopper', 'micropopcorn-2-0', 'founders-must-haves-kit', 'the-popcorn-tasting-kit', 'the-christmas-selection']

CATS = {
    'sorter': ('Sorter', 'Gourmetkärnor i burk och påse, en och en.', 'singelprodukter'),
    'storpack': ('Storpack 1 kg', 'Samma kärnor i kilopåse, för er som poppar ofta.', 'singelprodukter'),
    'kits': ('Kits och presenter', 'Färdiga kit för present eller filmkväll.', 'kits'),
    'kryddor': ('Kryddor', 'Smaksätt era popcorn med våra signaturkryddor.', 'kryddor'),
    'tillbehor': ('Tillbehör', 'Micropopper, Outdoor Popper och tillbehör.', 'tillbehor'),
    'erbjudanden': ('Erbjudanden', 'Nedsatta priser just nu, så länge lagret räcker.', 'produkter'),
    'bastsaljare': ('Bästsäljare', 'Våra mest populära.', 'bastsaljare'),
}

def num(v):
    return None if v in (None, '') else round(float(v))

P = []
for h, name, cat, line in CONF:
    r = raw[h]
    imgs = [i for i in r['img'] if i not in SKIP_IMG]
    desc = r['desc'].replace('ScourCream', 'Sourcream')
    P.append({'id': h, 'n': name, 'c': cat, 'm': line, 'p': num(r['price']), 'was': num(r['was']),
              'av': bool(r['av']), 'img': imgs, 'd': desc})
by = {p['id']: p for p in P}
BEST = sorted(BEST, key=lambda i: not by[i]['av'])

js = ('// Genererad av tools/bygg-butik.py. Ögonblicksbild av thepoppingcompany.se 2026-12-06.\n'
      'window.TPC = ' + json.dumps({'P': P, 'BEST': BEST, 'REV': REV, 'CATS': {k: {'t': v[0], 'd': v[1], 'shop': v[2]} for k, v in CATS.items()}},
                                   ensure_ascii=False, separators=(',', ':')) + ';\n')
(ROOT / 'assets/tpc-data.js').write_text(js, encoding='utf-8')

e = html.escape
kr = lambda n: f"{n:,}".replace(',', ' ') + ' kr'
IMG = '../assets/shop/'

def card(p, lazy=True):
    sale = p['was'] and p['was'] > p['p']
    badge = (f'<span class="badge">−{round((1 - p["p"] / p["was"]) * 100)} %</span>' if sale else
             '<span class="badge gray">Slutsåld</span>' if not p['av'] else '')
    alt = f'<img class="alt" src="{IMG}{p["img"][1]}.webp" alt="" loading="lazy" width="900" height="900">' if len(p['img']) > 1 else ''
    btn = (f'<button class="btn btn-r btn-s" type="button" data-add="{p["id"]}">Köp</button>' if p['av'] else
           '<button class="btn btn-o btn-s" type="button" data-watch aria-pressed="false">Bevaka</button>')
    lz = 'loading="lazy" ' if lazy else ''
    price = f'{kr(p["p"])}<s>{kr(p["was"])}</s>' if sale else kr(p['p'])
    return (f'<article class="pc" data-id="{p["id"]}">'
            f'<a class="pc-img{" has-alt" if alt else ""}" href="produkt.html?p={p["id"]}" tabindex="-1" aria-hidden="true">'
            f'<img src="{IMG}{p["img"][0]}.webp" alt="" {lz}width="900" height="900">{alt}{badge}</a>'
            f'<div class="pc-row"><h3 class="pc-n"><a href="produkt.html?p={p["id"]}">{e(p["n"])}</a></h3>'
            f'<span class="pc-p{" sale" if sale else ""}">{price}</span></div>'
            f'<p class="pc-m">{e(p["m"])}</p>{btn}</article>')

# ---------- Megameny ----------
MENU = [('sorter', 'Sorter'), ('storpack', '1 kg'), ('kits', 'Kits och presenter'), ('kryddor', 'Kryddor'), ('tillbehor', 'Tillbehör')]
PROMO = {
    'sorter': ('tex-mix-s.webp', 'Alla sorter i en burk', 'produkt.html?p=perfect-mix-380g', 'Perfect Mix'),
    'storpack': ('warehouse-s.webp', 'Kärnorna kommer i 17-tonslass', 'index.html#historia', 'Vår historia'),
    'kits': ('hands-s.webp', 'Julen börjar här', 'produkt.html?p=the-christmas-selection', 'The Christmas Selection'),
    'kryddor': ('pour-s.webp', '”Sveriges bästa popcornkrydda”', 'produkt.html?p=sourcream-chives-popcornkrydd', 'Helsingborgs Dagblad om Sourcream & Chives'),
    'tillbehor': ('popper-row-s.webp', 'Poppa utan fett i micron', 'produkt.html?p=micropopper', 'Micropopper'),
}

def mega(c):
    items = [p for p in P if p['c'] == c]
    links = ''.join(f'<li><a href="produkt.html?p={p["id"]}">{e(p["n"])}</a></li>' for p in items)
    thumbs = ''.join(f'<a class="mm-p" href="produkt.html?p={p["id"]}"><span class="mm-th"><img src="{IMG}{p["img"][0]}.webp" alt="" loading="lazy" width="900" height="900"></span>{e(p["n"])}<b>{kr(p["p"])}</b></a>'
                     for p in sorted(items, key=lambda p: not p['av'])[:3])
    img, t, href, sub = PROMO[c]
    return (f'<div class="mm" id="mm-{c}"><div class="mm-in">'
            f'<div class="mm-col"><p class="mm-h">{e(CATS[c][0])}</p><ul class="mm-l">{links}</ul>'
            f'<a class="mm-all" href="kategori.html?c={c}">Visa alla</a></div>'
            f'<div class="mm-ps">{thumbs}</div>'
            f'<a class="mm-promo" href="{href}"><img src="../assets/img/{img}" alt="" loading="lazy"><span><b>{e(t)}</b>{e(sub)}</span></a>'
            f'</div></div>')

nav = ''.join(f'<li class="mm-item"><a class="mm-top" href="kategori.html?c={c}" aria-haspopup="true" aria-controls="mm-{c}">{e(t)}</a>{mega(c)}</li>' for c, t in MENU)
nav += '<li><a class="mm-top" href="produkt.html?p=outdoor-popper">Öppen eld</a></li><li><a class="mm-top sale" href="kategori.html?c=erbjudanden">Erbjudanden</a></li>'
mnav = ''.join(f'<li><a href="kategori.html?c={c}">{e(t)}</a></li>' for c, t in MENU)
mnav += '<li><a href="produkt.html?p=outdoor-popper">Öppen eld</a></li><li><a class="sale" href="kategori.html?c=erbjudanden">Erbjudanden</a></li>'

ICON = {
    'search': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2"/></svg>',
    'user': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 18.4c1.4-2 3.6-3 6-3s4.6 1 6 3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    'cart': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h2.6l2.4 11h10.6l2.2-8H6.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="19.5" r="1.4" fill="currentColor"/><circle cx="17" cy="19.5" r="1.4" fill="currentColor"/></svg>',
    'truck': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4.5L21 12.5V15h-8z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="6" cy="17" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17" cy="17" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    'back': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    'lock': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    'hand': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 3.5 6 6 6 10a6 6 0 0 1-12 0c0-4 3-6.5 6-10z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
}

def page(title, desc, body, kind):
    return f'''<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#6E1526">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..900&display=swap">
<link rel="stylesheet" href="../assets/butik.css">
</head>
<body data-page="{kind}">
<a class="skip" href="#main">Hoppa till innehållet</a>

<aside class="ann" aria-label="Kampanj"><p data-season="ann">Fri frakt över 600 kr <span>|</span> 14 dagars ångerrätt <span>|</span> Handpackat i egen fabrik</p></aside>

<header class="hd">
  <div class="hd-top">
    <button class="icon burger" type="button" aria-expanded="false" aria-controls="mnav" data-burger aria-label="Meny"><span></span><span></span><span></span></button>
    <form class="search" role="search" data-search>
      <label class="sr" for="q">Sök produkter</label>
      <input id="q" type="search" placeholder="Sök bland {len(P)} produkter" autocomplete="off" data-q>
      {ICON['search']}
      <ul class="sugg" data-sugg hidden></ul>
    </form>
    <a class="logo" href="index.html" aria-label="The Popping Company, till start"><img src="../assets/img/logo.png" width="1200" height="159" alt="The Popping Company"></a>
    <div class="hd-r">
      <a class="icon" href="https://thepoppingcompany.se/account" aria-label="Mitt konto">{ICON['user']}</a>
      <button class="cart" type="button" data-cart-open aria-controls="drawer" aria-expanded="false">{ICON['cart']}<span data-hsum>0 kr</span><i class="cart-n" data-hcount hidden>0</i></button>
    </div>
  </div>
  <nav class="hd-cat" aria-label="Kategorier"><ul>{nav}</ul></nav>
  <div class="mnav" id="mnav" hidden>
    <form class="search m-search" role="search" data-search><label class="sr" for="q2">Sök produkter</label><input id="q2" type="search" placeholder="Sök produkter" autocomplete="off" data-q>{ICON['search']}<ul class="sugg" data-sugg hidden></ul></form>
    <ul>{mnav}</ul>
    <ul class="mnav-s"><li><a href="https://thepoppingcompany.se/pages/bli-aterforsaljare">Återförsäljare</a></li><li><a href="https://thepoppingcompany.se/pages/kontakta-oss">Kundservice</a></li><li><a href="index.html#historia">Vår historia</a></li></ul>
  </div>
</header>

<main id="main">
{body}
</main>

<section class="trust" aria-label="Att handla hos oss">
  <ul>
    <li>{ICON['truck']}<div><b>Fri frakt över 600 kr</b><span>Annars 69 kr. DHL till utlämningsställe.</span></div></li>
    <li>{ICON['back']}<div><b>14 dagars ångerrätt</b><span>Oöppnade varor i originalförpackning.</span></div></li>
    <li>{ICON['lock']}<div><b>Klarna, Apple Pay, PayPal</b><span>Priser i kronor inklusive moms.</span></div></li>
    <li>{ICON['hand']}<div><b>Handpackat i egen fabrik</b><span>Varje burk fylls och etiketteras för hand.</span></div></li>
  </ul>
</section>

<footer class="ft">
  <div class="ft-cols">
    <div class="ft-news"><h2>Följ resan</h2><p>Nya sorter, recept och kits först till er.</p>
      <form class="news-f" data-news><label class="sr" for="nl">E-post</label><input id="nl" type="email" required placeholder="Din e-postadress" autocomplete="email"><button class="btn btn-y" type="submit">Prenumerera</button></form>
      <p class="news-ok" data-news-ok hidden>Tack. Ni står på listan.</p></div>
    <div><h2>Handla</h2><ul>{mnav}</ul></div>
    <div><h2>Kundservice</h2><ul><li><a href="mailto:support@thepoppingcompany.se">support@thepoppingcompany.se</a></li><li>Vardagar 9–17</li><li><a href="https://thepoppingcompany.se/policies/shipping-policy">Frakt och leverans</a></li><li><a href="https://thepoppingcompany.se/policies/refund-policy">Returer och ångerrätt</a></li><li><a href="https://thepoppingcompany.se/policies/terms-of-service">Köpvillkor</a></li></ul></div>
    <div><h2>Företaget</h2><ul><li><a href="https://thepoppingcompany.se/pages/om-oss">Om oss</a></li><li><a href="https://thepoppingcompany.se/pages/bli-aterforsaljare">Bli återförsäljare</a></li><li><a href="https://www.instagram.com/thepoppingcompany">Instagram</a></li><li><a href="https://www.youtube.com/@CliffAngland">YouTube</a></li><li><a href="https://thepoppingcompany.se/policies/privacy-policy">Integritetspolicy</a></li></ul></div>
  </div>
  <div class="ft-pay" aria-label="Betalsätt"><span>Klarna</span><span>Apple Pay</span><span>PayPal</span></div>
  <div class="ft-bot"><img src="../assets/img/logo.png" width="1200" height="159" alt="The Popping Company"><p>The Popping Company · Org.nr 556679-6065 · Säte i Åre</p></div>
</footer>

<div class="scrim" data-scrim hidden></div>
<aside class="drawer" id="drawer" aria-label="Varukorg" aria-hidden="true" tabindex="-1">
  <div class="dr-h"><h2>Varukorg</h2><button class="x" type="button" data-cart-close aria-label="Stäng">×</button></div>
  <div class="meter"><p data-meter-t>600 kr kvar till fri frakt</p><div class="bar"><span data-meter-bar></span></div></div>
  <ul class="lines" data-lines></ul>
  <p class="empty" data-empty>Varukorgen är tom.</p>
  <div class="dr-f"><div class="sum"><span>Totalt</span><strong data-sum>0 kr</strong></div><a class="btn btn-r btn-block" href="korg.html">Till varukorgen</a></div>
</aside>
<div class="toast" role="status" aria-live="polite" data-toast></div>

<script src="../assets/tpc-data.js" defer></script>
<script src="../assets/butik.js" defer></script>
</body>
</html>
'''

def rail(ids, rid=None, static=False):
    ida = ' id="%s"' % rid if rid else ''
    return f'<div class="rail{" rail-static" if static else ""}"{ida}>' + ''.join(card(by[i]) for i in ids) + '</div>'

def arrows(rid):
    return f'<div class="arrows"><button type="button" data-scroll="{rid}" data-dir="-1" aria-label="Föregående">‹</button><button type="button" data-scroll="{rid}" data-dir="1" aria-label="Nästa">›</button></div>'

# ---------- Start ----------
tiles = [('kategori.html?c=sorter', 'big-yellow-1', 'Sorter'), ('kategori.html?c=storpack', '1kg-ekologiska-big-yellow-1', '1 kg'),
         ('kategori.html?c=kits', 'the-christmas-selection-1', 'Presenter'), ('kategori.html?c=kits', 'the-popcorn-tasting-kit-1', 'Kits'),
         ('kategori.html?c=kryddor', 'sourcream-chives-popcornkrydd-1', 'Kryddor'), ('produkt.html?p=micropopper', 'micropopper-1', 'Micropopper'),
         ('produkt.html?p=outdoor-popper', 'outdoor-popper-1', 'Öppen eld'), ('kategori.html?c=erbjudanden', 'micropopcorn-2-0-1', 'Erbjudanden')]
cats = ''.join(f'<li><a href="{h}"><span class="tile"><img src="{IMG}{i}.webp" alt="" loading="lazy" width="900" height="900"></span>{t}</a></li>' for h, i, t in tiles)
offers = [p['id'] for p in P if p['was'] and p['was'] > p['p']]
spice = by['sourcream-chives-popcornkrydd']
SORTS = [
    ('big-yellow', 'Störst', 'Klassiska biopopcorn', 'Gyllengul kärna med len majssmak och en smörig ton. Poppar upp till stora, fluffiga och ljusgula popcorn.', 5),
    ('white-mini-380g', 'Hälften så stora', 'Nästan utan skal', 'Ren och intensiv smak med en smörig ton. Ett ”hulless” popcorn som nästan helt saknar skalet som fastnar i tänderna.', 1),
    ('red-380-g', 'Medelstor', 'Vitast av alla', 'Djupröd kärna, krispig med nötaktig smak. Poppad blir den vitast av alla sorter och innehåller extra mycket antioxidanter.', 3),
    ('blue-mini-flaska-380-g', 'Medium, ofta mindre', 'Extra krispig', 'Fin vit färg med en något söt underton, därav den extra krispigheten.', 2),
    ('perfect-mix-380g', 'Stora och små', 'För den som inte kan välja', 'En perfekt mix av stora och små kärnor i olika färger och texturer.', 0),
]
def guide():
    tabs, panels = '', ''
    for i, (h, size, tag, txt, sc) in enumerate(SORTS):
        x = by[h]; on = i == 0
        tabs += (f'<button type="button" role="tab" id="gt-{i}" aria-controls="gp-{i}" aria-selected="{str(on).lower()}" tabindex="{0 if on else -1}">'
                 f'<span class="gt-th"><img src="{IMG}{x["img"][0]}.webp" alt="" loading="lazy" width="900" height="900"></span><span>{e(x["n"])}<small>{e(tag)}</small></span></button>')
        dots = ''.join(f'<i class="{"on" if (sc and k < sc) or (not sc) else ""}{" mix" if not sc else ""}"></i>' for k in range(5))
        btn = (f'<button class="btn btn-r" type="button" data-add="{h}">Köp {e(x["n"])}, {kr(x["p"])}</button>' if x['av'] else
               '<button class="btn btn-o" type="button" data-watch aria-pressed="false">Bevaka</button>')
        panels += (f'<div class="gp" role="tabpanel" id="gp-{i}" aria-labelledby="gt-{i}"{"" if on else " hidden"}>'
                   f'<a class="gp-img" href="produkt.html?p={h}"><img src="{IMG}{x["img"][0]}.webp" alt="{e(x["n"])}" loading="lazy" width="900" height="900"></a>'
                   f'<div class="gp-t"><h3>{e(x["n"])}</h3><p class="gp-tag">{e(tag)}</p>'
                   f'<dl><div><dt>Storlek</dt><dd><span class="dots" aria-hidden="true">{dots}</span>{e(size)}</dd></div>'
                   f'<div><dt>Pris</dt><dd>{kr(x["p"])} · {e(x["m"])}{"" if x["av"] else " · slutsåld just nu"}</dd></div></dl>'
                   f'<p>{e(txt)}</p><div class="gp-b">{btn}<a class="gp-more" href="produkt.html?p={h}">Läs mer</a></div></div></div>')
    return f'<div class="guide-tabs" role="tablist" aria-label="Sorter">{tabs}</div><div class="guide-panels">{panels}</div>'
GUIDE = guide()
HOME_REV = [('Carl M.', 'Cinema-grade'), ('Annica R.', 'Dom är'), ('Ingrid E.', 'Äntligen'), ('Özcan I.', 'Bra investering'), ('Susanne L.', 'Riktigt nöjd'), ('Agneta', 'Små goda'), ('Marita B.', 'Bästa bästa'), ('Anna G.', 'Jättebra')]
def revcard(r):
    prod = f'<a href="produkt.html?p={r["p"]}">{e(by[r["p"]]["n"])}</a>' if r['p'] in by else ''
    return (f'<figure class="rc"><span class="stars" aria-label="5 av 5">★★★★★</span><blockquote>{e(r["t"])}</blockquote>'
            f'<figcaption><b>{e(r["who"])}</b> · Verifierat köp{"<br>" + prod if prod else ""}</figcaption></figure>')
revs_home = ''.join(revcard(next(r for r in REV['reviews'] if r['who'] == w and r['t'].startswith(t))) for w, t in HOME_REV)

home = f'''<section class="hero">
  <video class="hero-v" autoplay muted loop playsinline preload="auto" poster="../assets/img/hero-poster.webp" aria-hidden="true"><source src="../assets/img/hero.mp4" type="video/mp4"></video>
  <div class="hero-in">
    <p class="hero-k" data-season="kick">Gourmetpopcorn sedan Shark Tank</p>
    <h1>Seriously good popcorn</h1>
    <p>Familjeodlade kärnor, handpackade i vår egen fabrik.</p>
    <div class="hero-btns"><a class="btn btn-w" href="kategori.html?c=sorter">Handla sorter</a><a class="btn btn-ghost" href="kategori.html?c=kits">Se kits</a></div>
    <a class="hero-proof" href="#omdomen"><span class="stars" aria-hidden="true">★★★★★</span>{SCORE} av 5 från {REV["count"]} recensioner · 20 000+ kunder</a>
  </div>
  <button class="hero-pause" type="button" data-pause aria-label="Pausa filmen" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M7 5h3v14H7zM14 5h3v14h-3z"/><path class="i-play" d="M8 5v14l11-7z"/></svg></button>
</section>

<section class="fam rv" aria-labelledby="fam-h">
  <div class="fam-img"><img src="../assets/img/familj-s.webp" srcset="../assets/img/familj-s.webp 800w, ../assets/img/familj.webp 1200w" sizes="(min-width: 900px) 45vw, 100vw" width="800" height="720" alt="Familjen bakom The Popping Company vinkar framför fabriken" loading="lazy"></div>
  <div class="fam-t">
    <p class="kick">Familjeföretag</p>
    <h2 id="fam-h">Vi står själva i fabriken</h2>
    <p>Allt började vid köksbordet efter ett avsnitt av Shark Tank. I dag fyller och etiketterar vi varje burk för hand, och äldste sonen Cliff driver bolaget vidare som vd.</p>
    <ul class="fam-f"><li><b>{SCORE}</b><span>av 5 i betyg</span></li><li><b>{REV["count"]}</b><span>recensioner</span></li><li><b>20 000+</b><span>kunder</span></li></ul>
    <a class="btn btn-r" href="#historia">Se resan från fält till burk</a>
  </div>
</section>

<section class="sec rv" aria-labelledby="kat-h">
  <h2 class="sec-h" id="kat-h">Populära kategorier</h2>
  <ul class="cats">{cats}</ul>
</section>

<section class="sec rv" aria-labelledby="best-h">
  <div class="sec-row"><h2 class="sec-h" id="best-h">Bästsäljare just nu</h2><a class="see-all" href="kategori.html?c=bastsaljare">Se alla</a>{arrows('best')}</div>
  {rail(BEST, 'best')}
</section>

<section class="guide rv" id="guide" aria-labelledby="guide-h">
  <div class="guide-in">
    <header class="guide-head"><p class="kick">Ny hos oss? Börja här</p><h2 id="guide-h">Hitta er sort</h2><p>Fem sorter med olika storlek, smak och krispighet. Klicka er igenom.</p></header>
    {GUIDE}
  </div>
</section>

<section class="camp rv" id="kampanj">
  <a class="camp-photo" href="kategori.html?c=kits" data-season-href="camp">
    <img src="../assets/img/hands-s.webp" srcset="../assets/img/hands-s.webp 800w, ../assets/img/hands.webp 1600w" sizes="(min-width: 900px) 50vw, 100vw" width="800" height="1000" alt="Händer som håller tre burkar popcornkärnor" loading="lazy">
    <span class="camp-in"><b data-season="camp">Julen börjar här</b><span class="btn btn-w" data-season="campbtn">Se presenttips</span></span>
  </a>
  <div class="camp-block" id="oppen-eld">
    <img src="../assets/img/outdoor-s.webp" width="500" height="392" alt="Outdoor Popper med långt trähandtag" loading="lazy">
    <b>Öppen eld</b>
    <p>Poppa direkt på grillen, över lägerelden eller på stranden.</p>
    <span class="camp-price">Outdoor Popper {kr(by["outdoor-popper"]["p"])} <s>{kr(by["outdoor-popper"]["was"])}</s></span>
    <span class="camp-btns"><a class="btn btn-y" href="produkt.html?p=outdoor-popper">Till Outdoor Popper</a><a class="btn btn-line" href="kategori.html?c=kryddor">Kryddor</a></span>
  </div>
</section>

<section class="sec rv" id="omdomen" aria-labelledby="rev-h">
  <div class="rev-head">
    <div class="rev-score"><b>{SCORE}</b><span class="stars" aria-hidden="true">★★★★★</span><span>{REV["count"]} recensioner</span></div>
    <div><h2 class="sec-h" id="rev-h">Vad kunderna säger</h2><p class="rev-sub">Ett urval av recensioner från verifierade köp i butiken.</p></div>
    {arrows('revs')}
  </div>
  <div class="rail rev-rail" id="revs">{revs_home}</div>
</section>

<section class="sec rv" id="erbjudanden" aria-labelledby="erb-h">
  <div class="sec-row"><h2 class="sec-h" id="erb-h">Erbjudanden</h2><a class="see-all" href="kategori.html?c=erbjudanden">Se alla</a></div>
  <div class="offer">
    <a class="offer-hero" href="produkt.html?p=outdoor-popper"><span class="oh-img"><img src="{IMG}outdoor-popper-1.webp" alt="" loading="lazy" width="900" height="900"></span><span class="oh-t"><em>−{round((1 - by["outdoor-popper"]["p"] / by["outdoor-popper"]["was"]) * 100)} %</em><b>Outdoor Popper</b>{kr(by["outdoor-popper"]["p"])} <s>{kr(by["outdoor-popper"]["was"])}</s></span></a>
    {rail([i for i in offers if i != 'outdoor-popper'], static=True)}
  </div>
</section>

<section class="quote rv" aria-label="Omdöme">
  <a href="produkt.html?p={spice["id"]}">
    <img src="{IMG}{spice["img"][0]}.webp" alt="" loading="lazy" width="900" height="900">
    <figure><blockquote>Sveriges bästa popcornkrydda.</blockquote><figcaption>Helsingborgs Dagblad om Sourcream &amp; Chives</figcaption></figure>
    <span class="btn btn-r">Köp kryddan, {kr(spice["p"])}</span>
  </a>
</section>

<section class="route" id="historia" aria-labelledby="route-h">
  <header class="route-head rv">
    <p class="kick">Från fält till burk</p>
    <h2 id="route-h">Varje kärna har en lång väg hem</h2>
    <p>Allt började med ett avsnitt av Shark Tank och en familjefarm i USA. Här är resan från fältet till ert skafferi.</p>
  </header>
  <article class="ch rv">
    <div class="ch-media"><video muted loop playsinline preload="none" poster="../assets/img/falt-poster.webp" data-lazyv aria-hidden="true"><source src="../assets/img/falt.mp4" type="video/mp4"></video></div>
    <div class="ch-text"><span class="ch-n">01</span><h3>Fältet</h3><p>Kärnorna odlas av en familjefarm i USA. Icke-GMO och inga tillsatser, bara majs som får mogna på stjälken.</p></div>
  </article>
  <article class="ch ch-flip rv">
    <div class="ch-media"><img src="../assets/img/warehouse-s.webp" srcset="../assets/img/warehouse-s.webp 800w, ../assets/img/warehouse.webp 1600w" sizes="(min-width: 900px) 55vw, 100vw" width="800" height="959" alt="Lagret med pallar av popcornkärnor" loading="lazy"></div>
    <div class="ch-text"><span class="ch-n">02</span><h3>17 ton på en gång</h3><p>Farmen krävde en hel container som minsta order: 17 ton kärnor. Vi tog risken och fyllde lagret.</p></div>
  </article>
  <article class="ch rv">
    <div class="ch-media"><video muted loop playsinline preload="none" poster="../assets/img/fabrik-poster.webp" data-lazyv aria-hidden="true"><source src="../assets/img/fabrik.mp4" type="video/mp4"></video></div>
    <div class="ch-text"><span class="ch-n">03</span><h3>Fabriken</h3><p>Burkarna fylls och etiketteras för hand i vår egen fabrik, en sort i taget.</p></div>
  </article>
  <article class="ch ch-flip rv">
    <div class="ch-media"><img src="../assets/img/pour-s.webp" srcset="../assets/img/pour-s.webp 800w, ../assets/img/pour.webp 1600w" sizes="(min-width: 900px) 55vw, 100vw" width="800" height="533" alt="Krydda strös över en skål popcorn" loading="lazy"></div>
    <div class="ch-text"><span class="ch-n">04</span><h3>Hemma hos er</h3><p>I kastrullen, i micron eller över öppen eld. Gourmetkärnor, kryddor och tillbehören som gör kvällen.</p><a class="btn btn-r" href="kategori.html?c=sorter">Välj er sort</a></div>
  </article>
  <ul class="figs rv">
    <li><b>20 000+</b><span>kunder</span></li>
    <li><b>200+</b><span>återförsäljare</span></li>
    <li><b>17 ton</b><span>första ordern</span></li>
    <li><b>{len([p for p in P if p["c"] in ("sorter", "storpack")])}</b><span>sorter och storlekar</span></li>
  </ul>
</section>

<section class="b2b rv">
  <div><h2>Sälj våra popcorn i er butik</h2><p>Över 200 butiker, kaféer och biografer säljer redan våra kärnor. Fyra arbetsdagar från order till hylla.</p></div>
  <a class="btn btn-y" href="https://thepoppingcompany.se/pages/bli-aterforsaljare">Ansök som återförsäljare</a>
</section>'''

(ROOT / 'forslag-butik/index.html').write_text(page('The Popping Company · Gourmetpopcorn, kryddor och tillbehör',
    'Gourmetpopcorn från familjefarm, handpackat i egen fabrik. Sorter, kits, kryddor och tillbehör. Fri frakt över 600 kr.', home, 'home'), encoding='utf-8')

# ---------- Kategori (fylls av JS utifrån ?c=) ----------
chips = ''.join(f'<a class="chip" href="kategori.html?c={c}" data-cat="{c}">{e(CATS[c][0])}</a>' for c in ['sorter', 'storpack', 'kits', 'kryddor', 'tillbehor', 'erbjudanden'])
cat = f'''<nav class="crumbs" aria-label="Brödsmulor"><a href="index.html">Start</a><span>/</span><span data-cat-crumb>Sortiment</span></nav>
<header class="cat-head">
  <h1 data-cat-title>Sortiment</h1>
  <p data-cat-desc></p>
  <div class="chips-row">{chips}</div>
</header>
<section class="sec cat-sec" aria-label="Produkter">
  <div class="toolbar"><p data-count aria-live="polite"></p>
    <div class="tools"><label class="chk"><input type="checkbox" data-stock> Bara i lager</label>
    <label class="sort-sel">Sortera <select data-sort><option value="">Utvalt</option><option value="pa">Lägst pris</option><option value="pd">Högst pris</option><option value="n">Namn A–Ö</option></select></label></div></div>
  <h2 class="sr">Produkter</h2>
  <div class="pgrid" data-grid></div>
</section>'''
(ROOT / 'forslag-butik/kategori.html').write_text(page('Sortiment · The Popping Company', 'Gourmetpopcorn, kits, kryddor och tillbehör från The Popping Company.', cat, 'cat'), encoding='utf-8')

# ---------- Produkt (fylls av JS utifrån ?p=) ----------
prod = '''<nav class="crumbs" aria-label="Brödsmulor"><a href="index.html">Start</a><span>/</span><a data-pd-catlink href="kategori.html">Sortiment</a><span>/</span><span data-pd-crumb></span></nav>
<article class="pd" data-pd>
  <div class="pd-gal"><div class="pd-main" data-pd-main></div><div class="pd-thumbs" data-pd-thumbs></div></div>
  <div class="pd-info">
    <p class="pd-cat" data-pd-cat></p>
    <h1 data-pd-name></h1>
    <p class="pd-m" data-pd-m></p>
    <a class="pd-rate" href="#pd-rev" data-pd-rate><span class="stars" aria-hidden="true">★★★★★</span><span data-pd-rate-t></span></a>
    <p class="pd-price" data-pd-price></p>
    <p class="pd-stock" data-pd-stock></p>
    <div class="pd-buy" data-pd-buy></div>
    <ul class="pd-usp">
      <li>Fri frakt över 600 kr, annars 69 kr</li>
      <li>Skickas tisdagar och torsdagar, framme inom 3–5 arbetsdagar</li>
      <li>DHL till närmaste utlämningsställe</li>
      <li>Betala med Klarna, Apple Pay eller PayPal</li>
    </ul>
    <details class="pd-acc" open><summary>Beskrivning</summary><div data-pd-desc></div></details>
    <details class="pd-acc"><summary>Frakt och retur</summary><div><p>Vi levererar inom Sverige. Fri frakt på beställningar över 600 kr, annars 69 kr per order. 14 dagars ångerrätt på oöppnade varor i originalförpackning.</p></div></details>
  </div>
</article>
<section class="sec pd-rev" id="pd-rev" aria-labelledby="pdr-h" data-pd-rev hidden>
  <div class="sec-row"><h2 class="sec-h" id="pdr-h">Recensioner</h2></div>
  <div class="rail rail-static rail-4" data-pd-rev-list></div>
</section>
<section class="sec" aria-labelledby="rel-h"><div class="sec-row"><h2 class="sec-h" id="rel-h">Passar bra med</h2></div><div class="rail rail-static rail-4" data-related></div></section>
<div class="sticky-buy" data-sticky hidden><span data-sticky-n></span><button class="btn btn-r btn-s" type="button" data-sticky-btn>Köp</button></div>'''
(ROOT / 'forslag-butik/produkt.html').write_text(page('Produkt · The Popping Company', 'Produkt från The Popping Company.', prod, 'product'), encoding='utf-8')

# ---------- Varukorg ----------
korg = '''<nav class="crumbs" aria-label="Brödsmulor"><a href="index.html">Start</a><span>/</span><span>Varukorg</span></nav>
<section class="cartpg">
  <div class="cp-main"><h1>Varukorg</h1>
    <div class="meter cp-meter"><p data-meter-t2>600 kr kvar till fri frakt</p><div class="bar"><span data-meter-bar2></span></div></div>
    <ul class="cp-lines" data-cp-lines></ul>
    <div class="cp-empty" data-cp-empty hidden><p>Varukorgen är tom.</p><a class="btn btn-r" href="kategori.html?c=bastsaljare">Se bästsäljarna</a></div>
  </div>
  <aside class="cp-sum" aria-label="Summering">
    <h2>Summering</h2>
    <dl><div><dt>Varor</dt><dd data-cp-sub>0 kr</dd></div><div><dt>Frakt</dt><dd data-cp-ship>69 kr</dd></div><div class="tot"><dt>Totalt inkl. moms</dt><dd data-cp-tot>0 kr</dd></div></dl>
    <a class="btn btn-r btn-block" href="https://thepoppingcompany.se/collections/produkter">Gå till kassan</a>
    <p class="fine">Konceptsida. Kassan finns i The Popping Companys butik, där varorna läggs i korgen på nytt.</p>
    <div class="ft-pay cp-pay"><span>Klarna</span><span>Apple Pay</span><span>PayPal</span></div>
  </aside>
</section>
<section class="sec" aria-labelledby="up-h"><div class="sec-row"><h2 class="sec-h" id="up-h">Glöm inte kryddan</h2></div>''' + rail(['sourcream-chives-popcornkrydd', 'chili-cheese', 'utan-namn-23mars_07-44', 'olje-spray-flaska'], static=True).replace('rail-static', 'rail-static rail-4') + '</section>'
(ROOT / 'forslag-butik/korg.html').write_text(page('Varukorg · The Popping Company', 'Varukorg.', korg, 'cart'), encoding='utf-8')
print('ok', len(P), 'produkter')
