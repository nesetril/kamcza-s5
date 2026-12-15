
/* ---- kamcza: browser zoom controls the font size + slide layout chosen by the amount of content ----
   1) Slide content that DokuWiki splits out of div.slidecontent at subheadings is moved back into it.
      Speaker notes (below a ---- rule, div.handout) are left aside – they are not shown during the presentation
      and do not affect the layout (e.g. an image slide with a note remains an image slide).
   2) Default font size = window height / --kamcza-lines (from CSS). It is not recomputed on zoom (Ctrl + wheel),
      so zooming really makes the text larger/smaller; on window resize (F11) it is recomputed with the zoom preserved.
   3) 1 full-width column → if it does not fit, 2 columns → if that does not fit either, 1 column with a scrollbar.
   4) Image slide (content is images only, no text, none with an explicit size): images in a single row,
      of equal height, as large as possible; if any image is wider than 3:1, they are stacked (also of equal height).
      Gap between images = --kamcza-img-gap (from CSS, fraction of slide width/height). Missing images are skipped;
      a click opens the image file (not the DokuWiki detail page). If the slide has an empty heading (===== =====), it is hidden
      together with its rule and the images fill the whole screen. If all images on the slide have a dark edge (mean edge luminance < 60 of 255
      and 80% of its pixels < 85, so single stars do not matter), the slide background takes their colour and the heading turns light (only when presenting, not in the outline).
   Manually: <wrap black></wrap> (or <WRAP black>…</WRAP>) anywhere in the slide content → the whole slide is black and all text
      is recoloured to light (k-black + k-dark), on any slide; the layout does not change. An empty marker is removed from the content.
      The edge colour is measured once after the image loads (32×32 px thumbnail) and remembered until the page is reloaded.
   Mixed slide (text + exactly one image without explicit size): the image fills the height left over by the text,
   provided it is at least a third of the slide; otherwise rule 3 applies.
   Images load eagerly (not lazily) and the layout is recomputed after each one loads – otherwise a late image
   on a hidden slide would expand only after the computation and overflow.
   5) Interwiki icons: S5 does not load lib/exe/css.php, where DokuWiki generates them – the script takes only the plain
      a.interwiki and a.iw_… rules from it (no print styles, no rules shared with other links), including changes from conf/userstyle.css.
   Loaded by the loader at the end of lib/plugins/s5/ui/default/slides.js (the S5 plugin loads JS only from there) – see zavadec-slides.js.
   Active only with a theme that sets  body {--kamcza-fit: 1;}  in its CSS – other themes are left alone. */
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
