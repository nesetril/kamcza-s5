
/* ---- kamcza: velikost písma řídí zoom prohlížeče + volba rozvržení slidu podle množství obsahu ----
   1) Obsah slidu, který DokuWiki rozdělí podnadpisy mimo div.slidecontent, přesune zpět do něj.
      Poznámku pro prezentujícího (za čarou ----, div.handout) nechá stranou – při promítání se nezobrazuje
      a nemá vliv na rozvržení (např. obrázkový slide s poznámkou zůstane obrázkovým).
   2) Výchozí písmo = výška okna / --kamcza-lines (z CSS). Při zoomu (Ctrl + kolečko) se už nepřepočítává,
      takže zoom písmo opravdu zvětší/zmenší; při změně okna (F11) se přepočítá se zachováním zoomu.
   3) 1 sloupec přes celou šířku → když se nevejde, 2 sloupce → když se nevejde ani tak, 1 sloupec s posuvníkem.
   4) Obrázkový slide (v obsahu jen obrázky, žádný text, všechny bez zadané velikosti): obrázky v jedné řadě,
      stejně vysoké, co největší; je-li některý obrázek širší než 3:1, jsou pod sebou (také stejně vysoké).
      Mezera mezi obrázky = --kamcza-img-gap (z CSS, podíl šířky/výšky slidu). Chybějící obrázek se vynechá;
      kliknutí otevře soubor obrázku (ne detail v DokuWiki). Má-li slide prázdný nadpis (===== =====), skryje se
      i s čarou a obrázky vyplní celou obrazovku. Mají-li všechny obrázky slidu tmavý okraj (průměrný jas okraje < 60 z 255
      a 80 % jeho bodů < 85, takže jednotlivé hvězdy nevadí), pozadí slidu dostane jeho barvu a nadpis se přebarví na světlo (jen při promítání, ne v osnově).
   Ručně: <wrap black></wrap> (nebo <WRAP black>…</WRAP>) kdekoli v obsahu slidu → celý slide černý a veškerý text
      přebarvený na světlo (k-black + k-dark), na jakémkoli slidu; rozvržení se nemění. Prázdná značka se z obsahu odstraní.
      Barva okraje se měří jednou po načtení obrázku (náhled 32×32 px) a pamatuje se do obnovení stránky.
   Smíšený slide (text + právě jeden obrázek bez zadané velikosti): obrázek vyplní výšku, která zbude po textu,
   pokud je to aspoň třetina slidu; jinak platí bod 3.
   Obrázky se načítají hned (ne líně) a po načtení každého se rozvržení přepočítá – jinak by se pozdě načtený
   obrázek na skrytém slidu roztáhl až po výpočtu a přetekl.
   5) Ikony interwiki: S5 nenačítá lib/exe/css.php, kde je DokuWiki generuje – skript si z něj převezme jen čistá pravidla
      a.interwiki a a.iw_… (bez tiskových stylů a bez pravidel sdílených s jinými odkazy), včetně úprav z conf/userstyle.css.
   Načítá ho zavaděč na konci lib/plugins/s5/ui/default/slides.js (S5 plugin načítá JS jen odtud) – viz zavadec-slides.js.
   Aktivní jen s tématem, které nastaví v CSS  body {--kamcza-fit: 1;}  – ostatní témata nechá být. */
;(() => {
  const css = n => document.body && getComputedStyle(document.body).getPropertyValue(n).trim();
  const on = () => css('--kamcza-fit');
  const s5scale = fontScale;
  let dpr0, dpr;
  fontScale = () => {
    if (!on()) return s5scale();
    dpr0 ??= devicePixelRatio;
    if (devicePixelRatio != dpr && dpr) { dpr = devicePixelRatio; return; }
    dpr = devicePixelRatio;
    fontSize(Math.round(innerHeight * dpr / dpr0 / (+css('--kamcza-lines') || 36)) + 'px');
  };
  const imgs = c => {
    const w = c.clientWidth, h = c.clientHeight, g = +css('--kamcza-img-gap') || 0.06, row = c.firstChild;
    const v = [...c.querySelectorAll('img')].filter(i => !(i.complete && !i.naturalWidth));
    c.querySelectorAll('img').forEach(i => i.parentNode.style.display = v.includes(i) ? '' : 'none');
    const r = v.map(i => i.naturalWidth && i.naturalHeight ? i.naturalWidth / i.naturalHeight : 1);
    const col = v.length > 1 && r.some(x => x > 3), sum = a => a.reduce((x, y) => x + y, 0);
    row.style.flexDirection = col ? 'column' : 'row';
    row.style.gap = (col ? g * h : g * w) + 'px';
    const H = col ? Math.min(h * (1 - g * (v.length - 1)) / v.length, w / Math.max(...r)) : Math.min(h, w * (1 - g * (v.length - 1)) / sum(r));
    v.forEach((i, k) => { i.style.width = H * r[k] + 'px'; i.style.height = H + 'px'; });
    const e = v.map(edge), s = c.parentNode, blk = s.classList.contains('k-black');
    s.classList.toggle('k-dark', blk || e.length > 0 && e.every(Boolean));
    if (blk) s.style.setProperty('--k-bg', '#000');
    else if (s.classList.contains('k-dark')) s.style.setProperty('--k-bg', 'rgb(' + [0, 1, 2].map(k => Math.round(e.reduce((a, x) => a + x[k], 0) / e.length)) + ')');
  };
  const edges = new Map();
  const edge = i => {
    if (!i.complete || !i.naturalWidth) return null;
    if (edges.has(i.src)) return edges.get(i.src);
    let res = null;
    try {
      const n = 32, cv = document.createElement('canvas'), x = cv.getContext('2d', {willReadFrequently: true});
      cv.width = cv.height = n;
      x.drawImage(i, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data, px = [];
      for (let k = 0; k < n; k++) [[k, 0], [k, n - 1], [0, k], [n - 1, k]].forEach(([a, b]) => { const o = (b * n + a) * 4; px.push([d[o], d[o + 1], d[o + 2], d[o + 3]]); });
      const lum = q => 0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2], L = px.map(lum), p80 = [...L].sort((a, b) => a - b)[Math.floor(L.length * 0.8)];
      if (px.every(q => q[3] > 200) && L.reduce((a, b) => a + b, 0) / L.length < 60 && p80 < 85) {
        const dk = px.filter((q, k) => L[k] <= p80);
        res = [0, 1, 2].map(k => dk.reduce((a, q) => a + q[k], 0) / dk.length);
      }
    } catch (err) {}
    edges.set(i.src, res);
    return res;
  };
  const iwicons = () => {
    const base = document.getElementById('slideProj')?.getAttribute('href')?.split('lib/plugins/')[0];
    if (base == null || !document.querySelector('a.interwiki')) return;
    fetch(base + 'lib/exe/css.php').then(r => r.text()).then(t => {
      const sh = new CSSStyleSheet(), out = [], ok = /^(\.dokuwiki\s+)?(a\.(interwiki|iw_[\w-]+))$/;
      sh.replaceSync(t.replace(/@import[^;]*;/g, ''));
      const walk = rules => [...rules].forEach(r => {
        if (r.cssRules && r.media) { if (![...r.media].some(m => /print/.test(m))) walk(r.cssRules); return; }
        if (!r.selectorText) return;
        r.selectorText.split(',').map(x => x.trim().match(ok)).filter(Boolean).forEach(m => out.push(m[2] + ' {' + r.style.cssText + '}'));
      });
      walk(sh.cssRules);
      const s = document.createElement('style');
      s.textContent = out.join('\n');
      document.head.prepend(s);
    }).catch(() => {});
  };
  const fit = () => {
    if (!on()) return;
    document.querySelectorAll('.presentation > .slide > .slidecontent').forEach(c => {
      if (c.classList.contains('k-imgslide')) return imgs(c);
      const over = () => {
        const b = c.getBoundingClientRect(), r = document.createRange();
        r.selectNodeContents(c);
        return [...r.getClientRects()].some(x => x.width && (x.right > b.right + 1 || x.bottom > b.bottom + 1));
      };
      c.classList.remove('k-two', 'k-scroll', 'k-fill');
      const auto = [...c.querySelectorAll('img')].filter(i => !i.hasAttribute('width') && !i.hasAttribute('height') && !i.classList.contains('icon'));
      auto.forEach(i => { i.style.width = i.style.height = ''; });
      if (auto.length == 1 && auto[0].naturalWidth && auto[0].naturalHeight) {
        const i = auto[0], q = i.naturalWidth / i.naturalHeight, b = c.getBoundingClientRect(), r = document.createRange();
        c.classList.add('k-fill');
        i.style.height = '0px';
        r.selectNodeContents(c);
        const used = Math.max(0, ...[...r.getClientRects()].map(x => x.bottom)) - b.top + 2, H = Math.min(b.height - used, c.clientWidth / q);
        if (b.height - used >= b.height / 3) {
          i.style.height = H + 'px'; i.style.width = H * q + 'px';
          if (!over()) return;
        }
        c.classList.remove('k-fill');
        i.style.width = i.style.height = '';
      }
      if (!over()) return;
      if (c.parentNode.id != 'slide0') { c.classList.add('k-two'); if (!over()) return; c.classList.remove('k-two'); }
      c.classList.add('k-scroll');
    });
  };
  let t;
  const later = (ms = 100) => { clearTimeout(t); t = setTimeout(fit, typeof ms == 'number' ? ms : 100); };
  document.addEventListener('DOMContentLoaded', () => document.querySelectorAll('.presentation > .slide > .slidecontent').forEach(c => {
    [...c.parentNode.childNodes].slice([...c.parentNode.childNodes].indexOf(c) + 1).filter(n => !n.classList?.contains('handout')).forEach(n => c.append(n));
    if (c.querySelector('.wrap_black')) {
      c.parentNode.classList.add('k-black', 'k-dark');
      c.parentNode.style.setProperty('--k-bg', '#000');
      c.querySelectorAll('.wrap_black:empty').forEach(m => { const q = m.parentNode; m.remove(); if (q.tagName == 'P' && !q.textContent.trim() && !q.children.length) q.remove(); });
    }
    const im = [...c.querySelectorAll('img')];
    im.forEach(i => { i.loading = 'eager'; i.addEventListener('load', later); i.addEventListener('error', later); });
    if (!im.length || c.textContent.trim() || c.querySelector('table, ul, ol, pre, hr, iframe, video, object') || im.some(i => i.hasAttribute('width') || i.hasAttribute('height') || i.classList.contains('icon'))) return;
    const row = document.createElement('div');
    row.className = 'k-imgs';
    im.forEach(i => {
      const a = i.closest('a') || i;
      if (a != i) { a.href = i.getAttribute('src'); a.addEventListener('click', e => e.stopPropagation()); }
      row.append(a);
    });
    c.replaceChildren(row);
    c.classList.add('k-imgslide');
    if (!c.previousElementSibling?.textContent.trim()) c.parentNode.classList.add('k-notitle');
  }));
  window.addEventListener('load', () => { fontScale(); fit(); if (on()) iwicons(); });
  window.addEventListener('resize', () => later(200));
})();
