"""Bygger förslag 2 (forslag-butik/) från tools/butik-produkter.json och tools/butik-recensioner.json.

Kör: python3 tools/bygg-butik.py
Skriver assets/tpc-data.js och färdiga HTML-sidor i forslag-butik/:
  index.html, kategori-<id>.html, produkt-<handle>.html, korg.html
samt produkt.html och kategori.html som skickar gamla länkar (?p= / ?c=) vidare.
Produktdata är en ögonblicksbild av thepoppingcompany.se/products.json (6 december 2026).
"""
import json, html, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'forslag-butik'
raw = {p['h']: p for p in json.load(open(ROOT / 'tools/butik-produkter.json', encoding='utf-8'))}
REV = json.load(open(ROOT / 'tools/butik-recensioner.json', encoding='utf-8'))
SCORE = f"{REV['score']:.1f}".replace('.', ',')

# handle, namn, kategori, kort rad. Bilder som är reklamgrafik hoppas över.
SKIP_IMG = {'micropopper-2', 'perfect-mix-380g-2'}
CONF = [
    ('big-yellow', 'Big Yellow 380 g', 'sorter', 'Burk'),
    ('white-mini-380g', 'White Mini 380 g', 'sorter', 'Burk'),
    ('perfect-mix-380g', 'Perfect Mix 380 g', 'sorter', 'Burk'),
    ('red-380-g', 'Red 380 g', 'sorter', 'Burk'),
    ('blue-mini-flaska-380-g', 'Blue 380 g', 'sorter', 'Burk'),
    ('red-popcorn-pase', 'Red 300 g', 'sorter', 'Påse'),
    ('blue-mini-pase', 'Blue Mini 300 g', 'sorter', 'Påse'),
    ('1kg-ekologiska-big-yellow', 'Big Yellow 1 kg', 'storpack', 'Kilopåse'),
    ('1kg-perfect-mix', 'Perfect Mix 1 kg', 'storpack', 'Kilopåse'),
    ('1kg-red', 'Red 1 kg', 'storpack', 'Kilopåse'),
    ('1kg-white-mini', 'White Mini 1 kg', 'storpack', 'Kilopåse'),
    ('the-christmas-selection', 'The Christmas Selection', 'kits', 'Presentask, tre sorter och två kryddor'),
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
    'sorter': ('Sorter', 'Gourmetkärnor i burk och påse, en och en.'),
    'storpack': ('1 kg', 'Samma kärnor i kilopåse, för er som poppar ofta.'),
    'kits': ('Kits och presenter', 'Färdiga kit för present eller filmkväll.'),
    'kryddor': ('Kryddor', 'Smaksätt era popcorn med våra signaturkryddor.'),
    'tillbehor': ('Tillbehör', 'Micropopper, Outdoor Popper och tillbehör.'),
    'erbjudanden': ('Erbjudanden', 'Nedsatta priser just nu, så länge lagret räcker.'),
    'bastsaljare': ('Bästsäljare', 'Våra mest populära produkter.'),
}
PAIR = {
    'sorter': ['sourcream-chives-popcornkrydd', 'chili-cheese', 'micropopper', 'utan-namn-23mars_07-44', 'olje-spray-flaska'],
    'storpack': ['sourcream-chives-popcornkrydd', 'chili-cheese', 'olje-spray-flaska', 'micropopper', 'utan-namn-23mars_07-44'],
    'kryddor': ['olje-spray-flaska', 'big-yellow', 'white-mini-380g', 'micropopper', 'chili-cheese'],
    'tillbehor': ['big-yellow', 'white-mini-380g', 'sourcream-chives-popcornkrydd', 'olje-spray-flaska', 'chili-cheese'],
    'kits': ['sourcream-chives-popcornkrydd', 'big-yellow', 'the-christmas-selection', 'the-premium-selection', 'chili-cheese'],
}

def num(v):
    return None if v in (None, '') else round(float(v))

P = []
for h, name, cat, line in CONF:
    r = raw[h]
    P.append({'id': h, 'n': name, 'c': cat, 'm': line, 'p': num(r['price']), 'was': num(r['was']), 'av': bool(r['av']),
              'img': [i for i in r['img'] if i not in SKIP_IMG], 'd': r['desc'].replace('ScourCream', 'Sourcream')})
by = {p['id']: p for p in P}
onsale = lambda p: bool(p['was'] and p['was'] > p['p'])
url = lambda p: f'produkt-{p["id"]}.html'
curl = lambda c: f'kategori-{c}.html'
def members(c):
    if c == 'bastsaljare': return [by[i] for i in BEST]
    if c == 'erbjudanden': return [p for p in P if onsale(p)]
    return [p for p in P if p['c'] == c]

def write_data():
  # Data till webbläsaren: det korgen, sökningen och sorttestet behöver
  lite = [{'id': p['id'], 'n': p['n'], 'm': p['m'], 'c': CATS[p['c']][0], 'cid': p['c'], 'k': sortkey(p), 'p': p['p'], 'av': p['av'], 'img': p['img'][0]} for p in P]
  (ROOT / 'assets/tpc-data.js').write_text('// Genererad av tools/bygg-butik.py. Ögonblicksbild av thepoppingcompany.se 2026-12-06.\nwindow.TPC = '
    + json.dumps({'P': lite, 'COL': {k: v[1] for k, v in SORTCOL.items()}}, ensure_ascii=False, separators=(',', ':')) + ';\n', encoding='utf-8')

e = html.escape
kr = lambda n: f"{n:,}".replace(',', ' ') + ' kr'
IMG = '../assets/shop/'
pct = lambda p: round((1 - p['p'] / p['was']) * 100)

# Varje sort har en egen färg som följer den överallt: kort, guide, produktsida.
SORTCOL = {'yellow': ('Big Yellow', '#F2B21B'), 'white': ('White Mini', '#E9E0CB'), 'red': ('Red', '#B3263A'), 'blue': ('Blue', '#3D5DAE'), 'mix': ('Perfect Mix', '#D9822B')}
def sortkey(p):
    if p['c'] not in ('sorter', 'storpack'): return None
    for k, (n, _) in SORTCOL.items():
        if p['n'].startswith(n): return k
# Ungefärlig poppad storlek i förhållande till varandra, enligt butikens egna sorttexter
SIZE = [('yellow', 1.0, 'störst'), ('red', .8, 'medelstor'), ('blue', .7, 'medium, ofta mindre'), ('white', .52, 'hälften så stora'), ('mix', None, 'stora och små')]
PUFF = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 31a7 7 0 0 1-3-12a8 8 0 0 1 9-10a8 8 0 0 1 12 0a8 8 0 0 1 6 12a7 7 0 0 1-5 10a7 7 0 0 1-10 2a7 7 0 0 1-9-2z"/><path class="pf-l" d="M15 20q3 3 6 0M22 26q3 2 5-1"/></svg>'
def sizes(active):
    lis = ''
    for k, s, word in SIZE:
        n, col = SORTCOL[k]
        puffs = (f'<span class="pf" style="--s:1">{PUFF}</span><span class="pf" style="--s:.52">{PUFF}</span>' if s is None else f'<span class="pf" style="--s:{s}">{PUFF}</span>')
        lis += f'<li class="{"on" if k == active else ""}" style="--sc:{col}"><span class="pfs">{puffs}</span><span class="sz-n">{e(n)}</span></li>'
    alt = ', '.join(f'{SORTCOL[k][0]} {w}' for k, _, w in SIZE)
    return f'<figure class="sz"><figcaption>Poppad storlek, ungefär</figcaption><ul aria-hidden="true">{lis}</ul><p class="sr">Storlek poppad: {e(alt)}.</p></figure>'

def card(p):
    sale = onsale(p)
    badge = f'<span class="badge">−{pct(p)} %</span>' if sale else '' if p['av'] else '<span class="badge gray">Slutsåld</span>'
    alt = f'<img class="alt" src="{IMG}{p["img"][1]}.webp" alt="" loading="lazy" width="900" height="900">' if len(p['img']) > 1 else ''
    btn = (f'<button class="btn btn-r btn-s" type="button" data-add="{p["id"]}">Köp<span class="sr"> {e(p["n"])}</span></button>' if p['av'] else
           f'<button class="btn btn-o btn-s" type="button" data-watch aria-pressed="false">Bevaka<span class="sr"> {e(p["n"])}</span></button>')
    price = f'{kr(p["p"])}<s><span class="sr">Ordinarie pris </span>{kr(p["was"])}</s>' if sale else kr(p['p'])
    return (f'<article class="pc" data-id="{p["id"]}" data-p="{p["p"]}" data-n="{e(p["n"])}" data-av="{int(p["av"])}">'
            f'<a class="pc-img{" has-alt" if alt else ""}" href="{url(p)}" tabindex="-1" aria-hidden="true">'
            f'<img src="{IMG}{p["img"][0]}.webp" alt="" loading="lazy" width="900" height="900">{alt}{badge}</a>'
            f'<div class="pc-row"><h3 class="pc-n"><a href="{url(p)}">{e(p["n"])}</a></h3>'
            f'<span class="pc-p{" sale" if sale else ""}">{price}</span></div>'
            f'<p class="pc-m">{dot(p)}{e(p["m"])}</p>{btn}</article>')

write_data()

# Slutsåld vara: visa samma sort i annan storlek, annars något liknande i lager
def alt_for(p):
    k = sortkey(p)
    same = [x for x in P if k and sortkey(x) == k and x['av'] and x['id'] != p['id']]
    if same: return same[0], f'{SORTCOL[k][0]} finns i lager i en annan storlek'
    near = [x for x in P if x['c'] == p['c'] and x['av'] and x['id'] != p['id']]
    if near: return near[0], 'I lager just nu, i samma kategori'
    return None, None

def dot(p):
    k = sortkey(p)
    return f'<i class="sd" style="--sc:{SORTCOL[k][1]}" aria-hidden="true"></i>' if k else ''

def rail(items, rid=None, static=False, cols4=False):
    cls = 'rail' + (' rail-static' if static else '') + (' rail-4' if cols4 else '')
    ida = f' id="{rid}"' if rid else ''
    return f'<div class="{cls}"{ida}>' + ''.join(card(p) for p in items) + '</div>'

def arrows(rid):
    return (f'<div class="arrows"><button type="button" data-scroll="{rid}" data-dir="-1" aria-label="Föregående">‹</button>'
            f'<button type="button" data-scroll="{rid}" data-dir="1" aria-label="Nästa">›</button></div>')

# ---------- Megameny ----------
MENU = ['sorter', 'storpack', 'kits', 'kryddor', 'tillbehor']
PROMO = {
    'sorter': ('tex-mix-s.webp', 'Alla sorter i en burk', 'perfect-mix-380g', 'Perfect Mix 380 g'),
    'storpack': ('warehouse-s.webp', 'Kärnorna kom i ett 17-tonslass', None, 'Läs om resan från fält till burk'),
    'kits': ('hands-s.webp', 'Julklappar att poppa', 'the-christmas-selection', 'The Christmas Selection'),
    'kryddor': ('pour-s.webp', '”Sveriges bästa popcornkrydda”', 'sourcream-chives-popcornkrydd', 'Helsingborgs Dagblad om Sourcream & Chives'),
    'tillbehor': ('popper-row-s.webp', 'Poppa utan fett i micron', 'micropopper', 'Micropopper'),
}
def mega(c):
    items = members(c)
    links = ''.join(f'<li><a href="{url(p)}">{e(p["n"])}{"" if p["av"] else "<span>Slutsåld</span>"}</a></li>' for p in items)
    thumbs = ''.join(f'<a class="mm-p" href="{url(p)}"><span class="mm-th"><img src="{IMG}{p["img"][0]}.webp" alt="" loading="lazy" width="900" height="900"></span>{e(p["n"])}<b>{kr(p["p"])}</b></a>'
                     for p in [x for x in items if x['av']][:3])
    img, t, h, sub = PROMO[c]
    href = url(by[h]) if h else 'index.html#historia'
    return (f'<div class="mm" id="mm-{c}"><div class="mm-in">'
            f'<div class="mm-col"><p class="mm-h">{e(CATS[c][0])}</p><ul class="mm-l">{links}</ul>'
            f'<a class="mm-all" href="{curl(c)}">Visa alla {e(CATS[c][0].lower())}</a></div>'
            f'<div class="mm-ps">{thumbs}</div>'
            f'<a class="mm-promo" href="{href}"><img src="../assets/img/{img}" alt="" loading="lazy"><span><b>{e(t)}</b>{e(sub)}</span></a>'
            f'</div></div>')

def navs(active=None):
    cur = lambda c: ' aria-current="page"' if c == active else ''
    nav = ''.join(f'<li class="mm-item"><a class="mm-top" href="{curl(c)}"{cur(c)} aria-controls="mm-{c}">{e(CATS[c][0])}</a>{mega(c)}</li>' for c in MENU)
    nav += f'<li><a class="mm-top" href="{url(by["outdoor-popper"])}">Öppen eld</a></li><li><a class="mm-top sale" href="{curl("erbjudanden")}"{cur("erbjudanden")}>Erbjudanden</a></li>'
    mn = ''.join(f'<li><a href="{curl(c)}"{cur(c)}>{e(CATS[c][0])}</a></li>' for c in MENU)
    mn += f'<li><a href="{url(by["outdoor-popper"])}">Öppen eld</a></li><li><a class="sale" href="{curl("erbjudanden")}">Erbjudanden</a></li>'
    return nav, mn

ICON = {
    'search': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2"/></svg>',
    'user': '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="10" r="3.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M6 18.4c1.4-2 3.6-3 6-3s4.6 1 6 3" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
    'cart': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 4h2.6l2.4 11h10.6l2.2-8H6.2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="9" cy="19.5" r="1.4" fill="currentColor"/><circle cx="17" cy="19.5" r="1.4" fill="currentColor"/></svg>',
    'truck': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h11v9H2zM13 9h4.5L21 12.5V15h-8z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="6" cy="17" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17" cy="17" r="1.8" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    'back': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    'lock': '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="10" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
    'hand': '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c3 3.5 6 6 6 10a6 6 0 0 1-12 0c0-4 3-6.5 6-10z" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>',
}

def page(fname, title, desc, body, kind, active=None, og_img='../assets/img/familj.webp', head_extra=''):
    nav, mn = navs(active)
    doc = f'''<!DOCTYPE html>
<html lang="sv">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#6E1526">
<meta property="og:type" content="website">
<meta property="og:locale" content="sv_SE">
<meta property="og:site_name" content="The Popping Company">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{og_img}">
<link rel="icon" href="../assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../assets/img/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..900&display=swap">
<link rel="stylesheet" href="../assets/butik.css">{head_extra}
</head>
<body data-page="{kind}">
<a class="skip" href="#main">Hoppa till innehållet</a>

<aside class="ann" aria-label="Kampanj"><p data-season="ann">Fri frakt över 600 kr <span>|</span><b>14 dagars ångerrätt</b> <span>|</span><b>Handpackat i egen fabrik</b></p></aside>

<header class="hd">
  <div class="hd-top">
    <button class="icon burger" type="button" aria-expanded="false" aria-controls="mnav" data-burger aria-label="Meny"><span></span><span></span><span></span></button>
    <form class="search" role="search" data-search>
      <label class="sr" for="q">Sök produkter</label>
      <input id="q" type="search" placeholder="Sök bland {len(P)} produkter" autocomplete="off" data-q aria-autocomplete="list" aria-controls="sugg-1">
      {ICON['search']}
      <ul class="sugg" id="sugg-1" data-sugg hidden></ul>
    </form>
    <a class="logo" href="index.html" aria-label="The Popping Company, till start"><img src="../assets/img/logo-s.png" width="600" height="80" alt="The Popping Company"></a>
    <div class="hd-r">
      <a class="icon" href="https://thepoppingcompany.se/account" aria-label="Mitt konto">{ICON['user']}</a>
      <button class="cart" type="button" data-cart-open aria-controls="drawer" aria-expanded="false">{ICON['cart']}<span class="sr">Varukorg, </span><span data-hsum>0 kr</span><i class="cart-n" data-hcount hidden>0</i></button>
    </div>
  </div>
  <nav class="hd-cat" aria-label="Huvudmeny"><ul>{nav}</ul></nav>
  <div class="mnav" id="mnav" hidden>
    <form class="search m-search" role="search" data-search><label class="sr" for="q2">Sök produkter</label><input id="q2" type="search" placeholder="Sök produkter" autocomplete="off" data-q aria-autocomplete="list" aria-controls="sugg-2">{ICON['search']}<ul class="sugg" id="sugg-2" data-sugg hidden></ul></form>
    <ul>{mn}</ul>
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
      <p class="news-ok" data-news-ok hidden role="status">Tack. Det här är en konceptsida, så adressen sparas inte.</p></div>
    <div><h2>Handla</h2><ul>{mn}</ul></div>
    <div><h2>Kundservice</h2><ul><li><a href="mailto:support@thepoppingcompany.se">support@thepoppingcompany.se</a></li><li>Vardagar 9–17</li><li><a href="https://thepoppingcompany.se/policies/shipping-policy">Frakt och leverans</a></li><li><a href="https://thepoppingcompany.se/policies/refund-policy">Returer och ångerrätt</a></li><li><a href="https://thepoppingcompany.se/policies/terms-of-service">Köpvillkor</a></li></ul></div>
    <div><h2>Företaget</h2><ul><li><a href="https://thepoppingcompany.se/pages/om-oss">Om oss</a></li><li><a href="https://thepoppingcompany.se/pages/bli-aterforsaljare">Bli återförsäljare</a></li><li><a href="https://www.instagram.com/thepoppingcompany">Instagram</a></li><li><a href="https://www.youtube.com/@CliffAngland">YouTube</a></li><li><a href="https://thepoppingcompany.se/policies/privacy-policy">Integritetspolicy</a></li></ul></div>
  </div>
  <div class="ft-pay" aria-label="Betalsätt"><span>Klarna</span><span>Apple Pay</span><span>PayPal</span></div>
  <div class="ft-bot"><img src="../assets/img/logo-s.png" width="600" height="80" alt="The Popping Company"><p>The Popping Company · Org.nr 556679-6065 · Säte i Åre</p></div>
</footer>

<div class="scrim" data-scrim hidden></div>
<aside class="drawer" id="drawer" aria-label="Varukorg" aria-hidden="true" tabindex="-1">
  <div class="dr-h"><h2>Varukorg</h2><button class="x" type="button" data-cart-close aria-label="Stäng varukorgen">×</button></div>
  <div class="meter"><p data-meter-t>600 kr kvar till fri frakt</p><div class="bar"><span data-meter-bar></span></div></div>
  <ul class="lines" data-lines></ul>
  <p class="empty" data-empty>Varukorgen är tom.</p>
  <div class="dr-up" data-up hidden><p class="dr-up-h">Passar till</p><ul data-up-l></ul></div>
  <div class="dr-gift" data-gift-wrap hidden><details class="gift" data-gift-box><summary>Det är en present</summary><label class="gift-l" for="gift-d">Hälsning till mottagaren</label><textarea id="gift-d" data-gift maxlength="200" rows="3" placeholder="Till exempel: God jul och trevlig filmkväll"></textarea><p class="gift-n">Följer med som en anteckning på ordern.</p></details></div>
  <div class="dr-f"><div class="sum"><span>Totalt</span><strong data-sum>0 kr</strong></div><a class="btn btn-r btn-block" href="korg.html">Till varukorgen</a><button class="link" type="button" data-cart-close>Fortsätt handla</button></div>
</aside>
<div class="toast" role="status" aria-live="polite" data-toast></div>

<script src="../assets/tpc-data.js" defer></script>
<script src="../assets/butik.js" defer></script>
</body>
</html>
'''
    (OUT / fname).write_text(doc, encoding='utf-8')

def revcard(r, show_prod=True):
    prod = f'<br><a href="{url(by[r["p"]])}">{e(by[r["p"]]["n"])}</a>' if show_prod and r['p'] in by else ''
    return (f'<figure class="rc"><span class="stars" role="img" aria-label="5 av 5 stjärnor">★★★★★</span><blockquote>{e(r["t"])}</blockquote>'
            f'<figcaption><b>{e(r["who"])}</b> · Verifierat köp{prod}</figcaption></figure>')

# ================= Start =================
cat_tiles = [('sorter', 'big-yellow-1'), ('storpack', '1kg-ekologiska-big-yellow-1'), ('kits', 'the-christmas-selection-1'),
             ('kryddor', 'sourcream-chives-popcornkrydd-1'), ('tillbehor', 'micropopper-1'), ('erbjudanden', 'outdoor-popper-1')]
cats = ''.join(f'<li><a href="{curl(c)}"><span class="tile"><img src="{IMG}{i}.webp" alt="" loading="lazy" width="900" height="900"></span>{e(CATS[c][0])}</a></li>' for c, i in cat_tiles)

# I lager nu: butikens bästsäljare först, sedan övriga varor i lager. Slutsålt visas inte på startsidan.
instock = [by[i] for i in BEST if by[i]['av']] + [p for p in P if p['av'] and p['id'] not in BEST]
op = by['outdoor-popper']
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
        x = by[h]; on = i == 0; name = x['n'].replace(' 380 g', ''); k = sortkey(x); col = SORTCOL[k][1]
        tabs += (f'<button type="button" role="tab" id="gt-{i}" aria-controls="gp-{i}" aria-selected="{str(on).lower()}" tabindex="{0 if on else -1}" data-sc="{col}" style="--sc:{col}">'
                 f'<span class="gt-th"><img src="{IMG}{x["img"][0]}.webp" alt="" loading="lazy" width="900" height="900"></span>'
                 f'<span>{e(name)}<small>{e(tag)}{"" if x["av"] else " · slutsåld"}</small></span></button>')
        btn = (f'<button class="btn btn-y" type="button" data-add="{h}">Köp, {kr(x["p"])}</button>' if x['av'] else
               '<button class="btn btn-o" type="button" data-watch aria-pressed="false">Bevaka</button>')
        panels += (f'<div class="gp" role="tabpanel" id="gp-{i}" aria-labelledby="gt-{i}" tabindex="0"{"" if on else " hidden"}>'
                   f'<a class="gp-img" href="{url(x)}" tabindex="-1" aria-hidden="true" style="--sc:{col}"><img src="{IMG}{x["img"][0]}.webp" alt="" loading="lazy" width="900" height="900"></a>'
                   f'<div class="gp-t"><h3>{e(name)}</h3><p class="gp-tag">{e(tag)}</p>'
                   f'<dl><div><dt>Storlek</dt><dd>{e(size)}</dd></div>'
                   f'<div><dt>Pris</dt><dd>{kr(x["p"])} för 380 g{"" if x["av"] else " · slutsåld just nu"}</dd></div></dl>'
                   f'<p>{e(txt)}</p>{sizes(k)}<div class="gp-b">{btn}<a class="gp-more" href="{url(x)}">Om {e(name)}</a></div></div></div>')
    return f'<div class="guide-tabs" role="tablist" aria-label="Sorter">{tabs}</div><div class="guide-panels">{panels}</div>'

# ---------- Hitta er sort: tre frågor, ett färdigt paket ----------
def qopt(name, val, title, sub, col=None):
    sw = f'<i class="qo-sw" style="--sc:{col}" aria-hidden="true"></i>' if col else ''
    return (f'<label class="qo"><input type="radio" name="{name}" value="{val}" required>'
            f'<span class="qo-b">{sw}<b>{e(title)}</b><small>{e(sub)}</small></span></label>')
C_ = lambda k: SORTCOL[k][1]
QUIZ = f"""<section class="quiz rv" id="hitta" aria-labelledby="quiz-h">
  <div class="quiz-in">
    <header class="quiz-head"><p class="kick">Hitta er sort</p><h2 id="quiz-h">Er popcornkväll på tre klick</h2><p>Svara på tre frågor, så sätter vi ihop sort, krydda och rätt redskap.</p></header>
    <form class="qz" data-quiz novalidate>
      <fieldset class="qs" data-step="0"><legend><span class="qs-n">Fråga 1 av 3</span>Vad är viktigast i skålen?</legend><div class="qopts">
        {qopt('s', 'yellow', 'Stora och fluffiga', 'Som på bio', C_('yellow'))}{qopt('s', 'white', 'Inga skal i tänderna', 'Små, möra och nästan skalfria', C_('white'))}{qopt('s', 'blue', 'Extra krispigt', 'Med en söt underton', C_('blue'))}{qopt('s', 'red', 'Nötig smak', 'Krispig, vitast av alla poppad', C_('red'))}{qopt('s', 'mix', 'Lite av allt', 'Stora och små i samma skål', C_('mix'))}
      </div></fieldset>
      <fieldset class="qs" data-step="1"><legend><span class="qs-n">Fråga 2 av 3</span>Hur poppar ni?</legend><div class="qopts">
        {qopt('m', 'pot', 'I kastrull', 'Krispigast, med olja')}{qopt('m', 'micro', 'I micron', 'Snabbast, med eller utan olja')}{qopt('m', 'fire', 'Över öppen eld', 'På grillen eller vid lägerelden')}
      </div></fieldset>
      <fieldset class="qs" data-step="2"><legend><span class="qs-n">Fråga 3 av 3</span>Hur vill ni krydda?</legend><div class="qopts">
        {qopt('k', 'salt', 'Bara salt', 'Finmalet havssalt')}{qopt('k', 'sour', 'Sourcream &amp; Chives'.replace('&amp;', '&'), 'Krämig och mild')}{qopt('k', 'chili', 'Chili Cheese', 'Ost med lite hetta')}
      </div></fieldset>
      <div class="qz-nav" data-quiz-nav hidden><button class="link" type="button" data-quiz-back>Tillbaka</button><span class="qz-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>
      <div class="qz-res" data-quiz-res tabindex="-1" hidden></div>
      <noscript><p>Testet behöver JavaScript. <a href="{curl('sorter')}">Se alla sorter</a>.</p></noscript>
    </form>
  </div>
</section>"""

# ---------- Poppskolan: butikens egna guider och recept ----------
mp = by['micropopper']; salt = by['utan-namn-23mars_07-44']
BLOG = 'https://thepoppingcompany.se/blogs/popcorn-bloggen/'
saltbtn = (f'<button class="btn btn-r" type="button" data-add="{salt["id"]}">Köp Popcornsalt, {kr(salt["p"])}</button>' if salt['av'] else '')
SCHOOL = f'''<section class="school rv" id="poppskolan" aria-labelledby="school-h">
  <header class="school-head"><p class="kick">Poppskolan</p><h2 id="school-h">Tre sätt att poppa</h2><p>Samma kärnor, tre metoder. Välj efter tillfälle.</p></header>
  <ol class="methods">
    <li class="m m-pot"><span class="m-n" aria-hidden="true">01</span><h3>Kastrull</h3><p class="m-k">Krispigast och mest smak</p>
      <ol class="steps"><li>Täck botten av en tjockbottnad kastrull med rapsolja.</li><li>Medelhög värme, ungefär 75 procent. Lägg i fyra kärnor och sätt på locket.</li><li>När de har poppat: häll i ett tunt, jämnt lager kärnor och låt locket vara på.</li></ol>
      <a class="m-link" href="{BLOG}hur-man-poppar-den-perfekta-kastrullen-popcorn">Hela guiden<span class="sr"> om kastrullpopcorn</span></a></li>
    <li class="m"><a class="m-img" href="{url(mp)}" tabindex="-1" aria-hidden="true"><img src="../assets/img/popper-row-s.webp" alt="" loading="lazy"></a><span class="m-n" aria-hidden="true">02</span><h3>Micro</h3><p class="m-k">Snabbast, med eller utan olja</p>
      <p>Fäll ut Micropoppern, häll i kärnor och poppa på hög effekt i cirka 3–4 minuter.</p>
      <a class="m-link" href="{url(mp)}">Om Micropopper{"" if mp["av"] else " (slutsåld)"}</a></li>
    <li class="m"><a class="m-img" href="{url(op)}" tabindex="-1" aria-hidden="true"><img src="../assets/img/outdoor-s.webp" alt="" loading="lazy"></a><span class="m-n" aria-hidden="true">03</span><h3>Öppen eld</h3><p class="m-k">På grillen eller vid lägerelden</p>
      <p>Outdoor Poppern har långt handtag och poppar direkt över glöden, på grillen eller på stranden.</p>
      <a class="m-link" href="{url(op)}">Om Outdoor Popper, {kr(op["p"])}</a></li>
  </ol>
  <article class="recipe">
    <img src="../assets/img/recept.webp" alt="Chokladpopcorn med havssalt på en bakplåt" loading="lazy" width="800" height="800">
    <div class="recipe-t"><p class="kick">Recept</p><h3>Chokladpopcorn med havssalt</h3>
      <ul class="ingr"><li>2 msk rapsolja</li><li>1 dl popcornkärnor</li><li>70 g mörk choklad, smält</li><li>¼ tsk havssalt</li></ul>
      <p>Poppa i kastrull, ringla över chokladen och strö över saltet. Låt stelna i 30 minuter.</p>
      <div class="recipe-b">{saltbtn}<a class="m-link" href="{BLOG}recept-pa-chokladpopcorn-med-en-twist-av-havssalt">Hela receptet</a></div></div>
  </article>
</section>'''

HOME_REV = [('Carl M.', 'Cinema-grade'), ('Annica R.', 'Dom är'), ('Ingrid E.', 'Äntligen'), ('Özcan I.', 'Bra investering'), ('Susanne L.', 'Riktigt nöjd'), ('Agneta', 'Små goda'), ('Marita B.', 'Bästa bästa'), ('Anna G.', 'Jättebra')]
revs_home = ''.join(revcard(next(r for r in REV['reviews'] if r['who'] == w and r['t'].startswith(t))) for w, t in HOME_REV)
spice = by['sourcream-chives-popcornkrydd']

QUIZ = QUIZ
home = f'''<section class="hero">
  <video class="hero-v" autoplay muted loop playsinline preload="metadata" poster="../assets/img/hero-poster.webp" aria-hidden="true" data-src-m="../assets/img/hero-m.mp4" data-src-d="../assets/img/hero.mp4"></video>
  <div class="hero-in">
    <h1>Seriously good popcorn</h1>
    <p>Gourmetkärnor från en familjefarm i USA, handpackade i vår egen fabrik.</p>
    <div class="hero-btns"><a class="btn btn-w" href="#hitta">Hitta er sort</a><a class="btn btn-ghost" href="{curl("sorter")}">Handla alla sorter</a></div>
    <a class="hero-proof" href="#omdomen"><span class="stars" aria-hidden="true">★★★★★</span>{SCORE} av 5 från {REV["count"]} recensioner · 20 000+ kunder</a>
  </div>
  <button class="hero-pause" type="button" data-pause aria-label="Pausa filmen" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M7 5h3v14H7zM14 5h3v14h-3z"/><path class="i-play" d="M8 5v14l11-7z"/></svg></button>
</section>

{QUIZ}

<section class="sec rv" aria-labelledby="kat-h">
  <h2 class="sec-h" id="kat-h">Handla efter kategori</h2>
  <ul class="cats">{cats}</ul>
</section>

<section class="sec rv" aria-labelledby="best-h">
  <div class="sec-row"><div><h2 class="sec-h" id="best-h">I lager och redo att skickas</h2><p class="sec-sub">Bästsäljarna först. Nästa leverans går tisdag eller torsdag.</p></div><a class="see-all" href="{curl("bastsaljare")}">Alla bästsäljare</a>{arrows('best')}</div>
  {rail(instock, 'best')}
</section>

<section class="camp rv" id="kampanj">
  <a class="camp-photo" href="{curl("kits")}" data-season-href>
    <img src="../assets/img/hands-s.webp" srcset="../assets/img/hands-s.webp 800w, ../assets/img/hands.webp 1600w" sizes="(min-width: 900px) 50vw, 100vw" width="800" height="1000" alt="Händer som håller tre burkar popcornkärnor" loading="lazy">
    <span class="camp-in"><b data-season="camp">Julen börjar här</b><span class="btn btn-w" data-season="campbtn">Se kits och presenter</span></span>
  </a>
  <div class="camp-block" id="oppen-eld">
    <img src="../assets/img/outdoor-s.webp" width="500" height="392" alt="Outdoor Popper med långt trähandtag" loading="lazy">
    <b>Öppen eld</b>
    <p>Poppa direkt på grillen, över lägerelden eller på stranden.</p>
    <span class="camp-price">Outdoor Popper {kr(op["p"])} <s><span class="sr">Ordinarie pris </span>{kr(op["was"])}</s> <em>−{pct(op)} %</em></span>
    <span class="camp-btns"><a class="btn btn-y" href="{url(op)}">Till Outdoor Popper</a></span>
  </div>
</section>

<section class="guide rv" id="guide" aria-labelledby="guide-h">
  <div class="guide-in">
    <header class="guide-head"><p class="kick">Jämför sorterna</p><h2 id="guide-h">Fem sorter, fem karaktärer</h2><p>Olika storlek, smak och krispighet. Välj en sort och jämför storleken poppad.</p></header>
    {guide()}
  </div>
</section>

<section class="sec rv" id="omdomen" aria-labelledby="rev-h">
  <div class="rev-head">
    <div class="rev-score"><b>{SCORE}</b><span class="stars" aria-hidden="true">★★★★★</span><span>{REV["count"]} recensioner</span></div>
    <div><h2 class="sec-h" id="rev-h">Vad kunderna säger</h2>
      <p class="rev-sub">Ett urval från verifierade köp. Och pressen: <a href="{url(spice)}">”Sveriges bästa popcornkrydda”</a>, Helsingborgs Dagblad om Sourcream &amp; Chives.</p></div>
    {arrows('revs')}
  </div>
  <div class="rail rev-rail" id="revs">{revs_home}</div>
</section>

{SCHOOL}

<section class="fam rv" aria-labelledby="fam-h">
  <div class="fam-img"><img src="../assets/img/familj-s.webp" srcset="../assets/img/familj-s.webp 800w, ../assets/img/familj.webp 1200w" sizes="(min-width: 900px) 45vw, 100vw" width="800" height="720" alt="Familjen bakom The Popping Company vinkar framför fabriken" loading="lazy"></div>
  <div class="fam-t">
    <p class="kick">Familjeföretag</p>
    <h2 id="fam-h">Det började vid ett köksbord, inte i en fabrik</h2>
    <p>Efter ett avsnitt av Shark Tank beställde familjen 17 ton kärnor från en farm i USA. I dag fyller och etiketterar vi varje burk för hand i egen fabrik, och äldste sonen Cliff driver bolaget vidare som vd.</p>
    <a class="btn btn-r" href="#historia">Följ kärnan från fält till burk</a>
  </div>
</section>

<section class="route" id="historia" aria-labelledby="route-h">
  <header class="route-head rv">
    <p class="kick">Från fält till burk</p>
    <h2 id="route-h">Varje kärna har en lång väg hem</h2>
    <p>Från en familjefarm i USA till ert skafferi, i tre steg.</p>
  </header>
  <article class="ch rv">
    <div class="ch-media"><video muted loop playsinline preload="none" poster="../assets/img/falt-poster.webp" data-lazyv aria-hidden="true"><source src="../assets/img/falt.mp4" type="video/mp4"></video></div>
    <div class="ch-text"><span class="ch-n" aria-hidden="true">01</span><h3>Fältet</h3><p>Kärnorna odlas av en familjefarm i USA. Icke-GMO och inga tillsatser, bara majs som får mogna på stjälken.</p></div>
  </article>
  <article class="ch ch-flip rv">
    <div class="ch-media"><img src="../assets/img/warehouse-s.webp" srcset="../assets/img/warehouse-s.webp 800w, ../assets/img/warehouse.webp 1600w" sizes="(min-width: 900px) 55vw, 100vw" width="800" height="959" alt="Lagret med pallar av popcornkärnor" loading="lazy"></div>
    <div class="ch-text"><span class="ch-n" aria-hidden="true">02</span><h3>17 ton på en gång</h3><p>Farmen krävde en hel container som minsta order. Vi tog risken och fyllde lagret.</p></div>
  </article>
  <article class="ch rv">
    <div class="ch-media"><video muted loop playsinline preload="none" poster="../assets/img/fabrik-poster.webp" data-lazyv aria-hidden="true"><source src="../assets/img/fabrik.mp4" type="video/mp4"></video></div>
    <div class="ch-text"><span class="ch-n" aria-hidden="true">03</span><h3>Fabriken</h3><p>Burkarna fylls och etiketteras för hand, en sort i taget. Sedan går de till över 20 000 kunder och fler än 200 butiker.</p><a class="btn btn-r" href="{curl("sorter")}">Handla sorter</a></div>
  </article>
</section>

<section class="b2b rv">
  <div><h2>Sälj våra popcorn i er butik</h2><p>Butiker, kaféer och biografer säljer redan våra kärnor. Fyra arbetsdagar från order till hylla.</p></div>
  <a class="btn btn-y" href="https://thepoppingcompany.se/pages/bli-aterforsaljare">Ansök som återförsäljare</a>
</section>'''
page('index.html', 'The Popping Company · Gourmetpopcorn, kryddor och tillbehör',
     'Gourmetkärnor från en familjefarm i USA, handpackade i egen fabrik. Sorter, kits, kryddor och tillbehör. Fri frakt över 600 kr.', home, 'home')

# ================= Kategorier =================
chips_order = ['sorter', 'storpack', 'kits', 'kryddor', 'tillbehor', 'erbjudanden', 'bastsaljare']
for c, (t, d) in CATS.items():
    items = members(c)
    if c != 'bastsaljare':
        items = sorted(items, key=lambda p: not p['av'])
    chips = ''.join(f'<a class="chip" href="{curl(k)}"{" aria-current=\"page\"" if k == c else ""}>{e(CATS[k][0])}</a>' for k in chips_order)
    n_av = sum(p['av'] for p in items)
    body = f'''<nav class="crumbs" aria-label="Brödsmulor"><a href="index.html">Start</a><span aria-hidden="true">/</span><span aria-current="page">{e(t)}</span></nav>
<header class="cat-head">
  <h1>{e(t)}</h1>
  <p>{e(d)}</p>
  <nav class="chips-row" aria-label="Kategorier">{chips}</nav>
</header>
<section class="sec cat-sec" aria-labelledby="grid-h">
  <h2 class="sr" id="grid-h">Produkter i {e(t.lower())}</h2>
  <div class="toolbar"><p data-count aria-live="polite">{len(items)} produkter, {n_av} i lager</p>
    <div class="tools"><label class="chk"><input type="checkbox" data-stock> Bara i lager</label>
    <label class="sort-sel">Sortera <select data-sort><option value="">I lager först</option><option value="pa">Lägst pris</option><option value="pd">Högst pris</option><option value="n">Namn A–Ö</option></select></label></div></div>
  <div class="pgrid" data-grid>{"".join(card(p) for p in items)}</div>
</section>'''
    img = f'{IMG}{items[0]["img"][0]}.webp' if items else '../assets/img/familj.webp'
    page(curl(c), f'{t} · The Popping Company', f'{d} {len(items)} produkter från The Popping Company.', body, 'cat', active=c, og_img=img)

# ================= Produkter =================
for p in P:
    sale = onsale(p); C = CATS[p['c']][0]
    mine = [r for r in REV['reviews'] if r['p'] == p['id']]
    thumbs = ''.join(f'<button type="button" data-thumb="{IMG}{im}.webp" aria-label="Visa bild {i + 1} av {len(p["img"])}" aria-pressed="{str(i == 0).lower()}"><img src="{IMG}{im}.webp" alt="" loading="lazy" width="900" height="900"></button>'
                     for i, im in enumerate(p['img'])) if len(p['img']) > 1 else ''
    price = (f'<b class="sale">{kr(p["p"])}</b> <s><span class="sr">Ordinarie pris </span>{kr(p["was"])}</s> <em>Spara {kr(p["was"] - p["p"])}</em>' if sale else f'<b>{kr(p["p"])}</b>')
    stock = '<i class="dot ok" aria-hidden="true"></i>I lager. Vi skickar tisdagar och torsdagar.' if p['av'] else '<i class="dot" aria-hidden="true"></i>Slutsåld just nu'
    buy = (f'<div class="pd-qty" role="group" aria-label="Antal"><button type="button" data-pq="-1" aria-label="Minska antal">−</button><output aria-live="polite" data-pq-out>1</output><button type="button" data-pq="1" aria-label="Öka antal">+</button></div>'
           f'<button class="btn btn-r pd-add" type="button" data-add="{p["id"]}" data-n="1">Lägg i varukorgen</button>') if p['av'] else \
          '<button class="btn btn-o pd-add" type="button" data-watch aria-pressed="false">Bevaka</button>'
    altbox = ''
    if not p['av']:
        ax, why = alt_for(p)
        if ax:
            altbox = (f'<div class="pd-alt"><p class="pd-alt-h">{e(why)}</p><div class="pd-alt-r">'
                      f'<a class="pd-alt-img" href="{url(ax)}" tabindex="-1" aria-hidden="true"><img src="{IMG}{ax["img"][0]}.webp" alt="" width="900" height="900" loading="lazy"></a>'
                      f'<div><a class="pd-alt-n" href="{url(ax)}">{e(ax["n"])}</a><span>{e(ax["m"])} · {kr(ax["p"])}</span></div>'
                      f'<button class="btn btn-r btn-s" type="button" data-add="{ax["id"]}">Köp<span class="sr"> {e(ax["n"])}</span></button></div></div>')
    parts = [s.strip() for s in p['d'].split('✓') if s.strip()]
    desc = f'<p>{e(parts[0])}</p>' + (f'<ul class="ticks">{"".join(f"<li>{e(s)}</li>" for s in parts[1:])}</ul>' if len(parts) > 1 else '') if parts else f'<p>{e(p["m"])}.</p>'
    rate = (f'<a class="pd-rate" href="#pd-rev">{len(mine)} {"kundrecension" if len(mine) == 1 else "kundrecensioner"}</a>' if mine else
            f'<a class="pd-rate" href="index.html#omdomen">Butiken: {SCORE} av 5 från {REV["count"]} recensioner</a>')
    revsec = (f'<section class="sec" id="pd-rev" aria-labelledby="pdr-h"><div class="sec-row"><h2 class="sec-h" id="pdr-h">Kundrecensioner</h2></div>'
              f'<div class="rail rail-static rail-4">{"".join(revcard(r, False) for r in mine)}</div></section>') if mine else ''
    related = [by[i] for i in PAIR[p['c']] if i != p['id'] and by[i]['av']]
    related += [x for x in P if x['av'] and x['id'] != p['id'] and x not in related]
    related = related[:4]
    badge = f'<span class="badge">−{pct(p)} %</span>' if sale else ''
    ld = {'@context': 'https://schema.org', '@type': 'Product', 'name': p['n'], 'description': parts[0] if parts else p['m'],
          'brand': {'@type': 'Brand', 'name': 'The Popping Company'},
          'offers': {'@type': 'Offer', 'priceCurrency': 'SEK', 'price': p['p'],
                     'availability': 'https://schema.org/InStock' if p['av'] else 'https://schema.org/OutOfStock',
                     'url': f'https://thepoppingcompany.se/products/{p["id"]}'}}
    body = f'''<nav class="crumbs" aria-label="Brödsmulor"><a href="index.html">Start</a><span aria-hidden="true">/</span><a href="{curl(p["c"])}">{e(C)}</a><span aria-hidden="true">/</span><span aria-current="page">{e(p["n"])}</span></nav>
<article class="pd">
  <div class="pd-gal"><div class="pd-main"><img src="{IMG}{p["img"][0]}.webp" alt="{e(p["n"])}" width="900" height="900" data-main>{badge}</div>{f'<div class="pd-thumbs">{thumbs}</div>' if thumbs else ''}</div>
  <div class="pd-info">
    <p class="pd-cat"><a href="{curl(p["c"])}">{e(C)}</a></p>
    <h1>{e(p["n"])}</h1>
    <p class="pd-m">{dot(p)}{e(p["m"])}</p>
    {rate}
    <p class="pd-price">{price}</p>
    <p class="pd-stock">{stock}</p>
    {altbox}<div class="pd-buy">{buy}</div>
    {sizes(sortkey(p)) if sortkey(p) else ''}
    <ul class="pd-usp">
      <li>Fri frakt över 600 kr, annars 69 kr</li>
      <li>Framme inom 3–5 arbetsdagar efter att vi skickat</li>
      <li>DHL till närmaste utlämningsställe</li>
      <li>Betala med Klarna, Apple Pay eller PayPal</li>
    </ul>
    <details class="pd-acc" open><summary>Beskrivning</summary><div>{desc}</div></details>
    <details class="pd-acc"><summary>Frakt och retur</summary><div><p>Vi levererar inom Sverige och skickar tisdagar och torsdagar. Fri frakt på beställningar över 600 kr, annars 69 kr per order. 14 dagars ångerrätt på oöppnade varor i originalförpackning.</p></div></details>
  </div>
</article>
{revsec}
<section class="sec" aria-labelledby="rel-h"><div class="sec-row"><h2 class="sec-h" id="rel-h">Passar bra med</h2></div>{rail(related, static=True, cols4=True)}</section>
{f'<div class="sticky-buy" data-sticky hidden><span>{e(p["n"])} <b>{kr(p["p"])}</b></span><button class="btn btn-r btn-s" type="button" data-sticky-btn>Lägg i varukorgen</button></div>' if p['av'] else ''}'''
    ldtag = '\n<script type="application/ld+json">' + json.dumps(ld, ensure_ascii=False) + '</script>'
    page(url(p), f'{p["n"]} · The Popping Company', (parts[0] if parts else p['m'])[:155], body, 'product',
         active=p['c'], og_img=f'{IMG}{p["img"][0]}.webp', head_extra=ldtag)

# ================= Varukorg =================
korg = f'''<nav class="crumbs" aria-label="Brödsmulor"><a href="index.html">Start</a><span aria-hidden="true">/</span><span aria-current="page">Varukorg</span></nav>
<section class="cartpg" aria-labelledby="cart-h">
  <div class="cp-main"><h1 id="cart-h">Varukorg</h1>
    <div class="meter cp-meter"><p data-meter-t2>600 kr kvar till fri frakt</p><div class="bar"><span data-meter-bar2></span></div></div>
    <ul class="cp-lines" data-cp-lines></ul>
    <div class="cp-empty" data-cp-empty hidden><p>Varukorgen är tom.</p><a class="btn btn-r" href="{curl("sorter")}">Handla sorter</a></div>
  </div>
  <aside class="cp-sum" aria-label="Summering">
    <h2>Summering</h2>
    <dl><div><dt>Varor</dt><dd data-cp-sub>0 kr</dd></div><div><dt>Frakt</dt><dd data-cp-ship>–</dd></div><div class="tot"><dt>Totalt inkl. moms</dt><dd data-cp-tot>0 kr</dd></div></dl>
<details class="gift" data-gift-box><summary>Det är en present</summary><label class="gift-l" for="gift-p">Hälsning till mottagaren</label><textarea id="gift-p" data-gift maxlength="200" rows="3" placeholder="Till exempel: God jul och trevlig filmkväll"></textarea><p class="gift-n">Följer med som en anteckning på ordern.</p></details>
    <a class="btn btn-r btn-block" href="https://thepoppingcompany.se/collections/produkter">Fortsätt i butikens kassa</a>
    <p class="fine">Konceptsida. Kassan finns i The Popping Companys butik, där varorna läggs i korgen på nytt.</p>
    <div class="ft-pay cp-pay" aria-label="Betalsätt"><span>Klarna</span><span>Apple Pay</span><span>PayPal</span></div>
  </aside>
</section>
<section class="sec" aria-labelledby="up-h"><div class="sec-row"><h2 class="sec-h" id="up-h">Glöm inte kryddan</h2></div>{rail([by[i] for i in ['sourcream-chives-popcornkrydd', 'chili-cheese', 'utan-namn-23mars_07-44', 'olje-spray-flaska', 'outdoor-popper'] if by[i]['av']][:4], static=True, cols4=True)}</section>'''
page('korg.html', 'Varukorg · The Popping Company', 'Er varukorg hos The Popping Company.', korg, 'cart')

# Gamla länkar (?p= och ?c=) skickas vidare till de nya sidorna
for f, key, fn in [('produkt.html', 'p', 'produkt-'), ('kategori.html', 'c', 'kategori-')]:
    (OUT / f).write_text(f'''<!DOCTYPE html><html lang="sv"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<title>The Popping Company</title><script>var v=new URLSearchParams(location.search).get('{key}');location.replace(v?'{fn}'+encodeURIComponent(v)+'.html':'index.html');</script></head>
<body><p><a href="index.html">Till startsidan</a></p></body></html>
''', encoding='utf-8')
print('ok', len(P), 'produkter,', len(CATS), 'kategorier')
