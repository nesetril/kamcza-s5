
/* ---- kamcza: browser zoom controls the font size + slide layout chosen by the amount of content ----
   1) Slide content that DokuWiki splits out of div.slidecontent at subheadings is moved back into it.
      Speaker notes (below a ---- rule, div.handout) are left aside – they are not shown during the presentation
      and do not affect the layout (e.g. an image slide with a note remains an image slide).
   2) Default font size = window height / --kamcza-lines (from CSS). It is not recomputed on zoom (Ctrl + wheel),
      so zooming really makes the text larger/smaller; on window resize (F11) it is recomputed with the zoom preserved.
      After returning from the outline, both the font size and the layout are recomputed as soon as the theme CSS is loaded again.
   3) 1 full-width column → if it does not fit, 2 columns → if that does not fit either, 1 column with a scrollbar.
      Always 1 column (with a scrollbar if needed): the title slide, slides with a table and slides with a hidden heading.
   4) Image slide (content is images only, no text, none with an explicit size): images in a single row,
      of equal height, as large as possible; if any image is wider than 3:1, they are stacked (also of equal height).
      Gap between images = --kamcza-img-gap (from CSS, fraction of slide width/height). Missing images are skipped;
      a click opens the image file (not the DokuWiki detail page). If all images on the slide have a dark edge (mean edge luminance < 60 of 255
      and 80% of its pixels < 85, so single stars do not matter), the slide background takes their colour and the heading turns light (only when presenting, not in the outline).
   Manually: <wrap black></wrap> (or <WRAP black>…</WRAP>) anywhere in the slide content → the whole slide is black and all text
      is recoloured to light (k-black + k-dark), on any slide; the layout does not change. An empty marker is removed from the content.
      The edge colour is measured once after the image loads (32×32 px thumbnail) and remembered until the page is reloaded.
   Hidden heading: if the heading is empty (===== =====) or contains any of the characters ⛶ ⤢ 🗖 🖵, alone or with other text
      (===== Map of Prague ⛶ =====), it is hidden together with its rule on any slide (k-notitle). On an image slide
      the images then fill the whole screen without margins (k-full); other content is laid out as usual.
   Mixed slide (text + exactly one image without explicit size): the image fills the height left over by the text,
   provided it is at least a third of the slide; otherwise rule 3 applies.
   Images load eagerly (not lazily) and the layout is recomputed after each one loads – otherwise a late image
   on a hidden slide would expand only after the computation and overflow.
   5) Interwiki icons: S5 does not load lib/exe/css.php, where DokuWiki generates them – the script takes only the plain
      a.interwiki and a.iw_… rules from it (no print styles, no rules shared with other links), including changes from conf/userstyle.css.
   6) Handout (the S5 outline view, key T) and print: S5 switches the theme off there, so handout.css is loaded for them.
   Loaded by the loader at the end of lib/plugins/s5/ui/default/slides.js (the S5 plugin loads JS only from there) – see loader.js.
   Active only while the presentation is shown with a theme that sets  body {--kamcza-fit: 1;}  – the outline and other themes are left alone. */
;(() => {
  const css = n => document.body && getComputedStyle(document.body).getPropertyValue(n).trim();
  const on = () => css('--kamcza-fit');
  const contents = () => document.querySelectorAll('.presentation > .slide > .slidecontent');
  const sized = i => i.hasAttribute('width') || i.hasAttribute('height') || i.classList.contains('icon'); /* image with an explicit size */
  const loaded = i => i.naturalWidth && i.naturalHeight;
  const sum = a => a.reduce((x, y) => x + y, 0);
  const mean = (px, k) => sum(px.map(q => q[k])) / px.length;

  /* ---------- font size ---------- */
  const s5scale = fontScale;
  let dpr0, dpr;
  fontScale = () => {
    if (!on()) { dpr = 0; return s5scale(); }
    dpr0 ??= devicePixelRatio;
    const zoomed = dpr && dpr != devicePixelRatio;
    dpr = devicePixelRatio;
    if (!zoomed) fontSize(Math.round(innerHeight * dpr / dpr0 / (+css('--kamcza-lines') || 36)) + 'px');
    later();
  };

  /* ---------- handout and print ---------- */
  const handout = document.createElement('link'), s5toggle = toggle;
  const showHandout = () => { handout.media = s5mode ? 'print' : 'screen, print'; };
  handout.rel = 'stylesheet';
  handout.media = 'screen, print'; /* until the presentation starts, S5 shows the outline */
  handout.href = document.getElementById('slideProj').href.replace(/slides\.css$/, 'handout.css');
  document.head.append(handout);
  toggle = () => { s5toggle(); showHandout(); };

  /* ---------- preparation of a slide, once after the page is parsed (c = div.slidecontent, s = div.slide) ---------- */
  const gather = (c, s) => {
    const all = [...s.childNodes];
    c.append(...all.slice(all.indexOf(c) + 1).filter(n => !n.classList?.contains('handout')));
  };
  const markBlack = (c, s) => {
    if (!c.querySelector('.wrap_black')) return;
    s.classList.add('k-black', 'k-dark');
    s.style.setProperty('--k-bg', '#000');
    c.querySelectorAll('.wrap_black:empty').forEach(m => {
      const q = m.parentNode;
      m.remove();
      if (q.tagName == 'P' && !q.textContent.trim() && !q.children.length) q.remove();
    });
  };
  const noHeading = /[\u{26F6}\u{2922}\u{1F5D6}\u{1F5B5}]/u; /* ⛶ ⤢ 🗖 🖵 */
  const hideHeading = (c, s) => {
    const h = c.previousElementSibling?.textContent.trim();
    if (!h || noHeading.test(h)) s.classList.add('k-notitle');
  };
  const watchImages = c => c.querySelectorAll('img').forEach(i => {
    i.loading = 'eager';
    ['load', 'error'].forEach(e => i.addEventListener(e, later));
  });
  const makeImageSlide = (c, s) => {
    const im = [...c.querySelectorAll('img')];
    if (!im.length || im.some(sized) || c.textContent.trim() || c.querySelector('table, ul, ol, pre, hr, iframe, video, object')) return;
    const row = document.createElement('div');
    row.className = 'k-imgs';
    im.forEach(i => {
      const a = i.closest('a');
      if (a) { a.href = i.getAttribute('src'); a.addEventListener('click', e => e.stopPropagation()); }
      row.append(a || i);
    });
    c.replaceChildren(row);
    c.classList.add('k-imgslide');
    if (s.classList.contains('k-notitle')) s.classList.add('k-full');
  };

  /* ---------- dark edge of an image: mean colour, or null if the edge is not dark ---------- */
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
      if (px.every(q => q[3] > 200) && sum(L) / L.length < 60 && p80 < 85) {
        const dk = px.filter((q, k) => L[k] <= p80);
        res = [0, 1, 2].map(k => mean(dk, k));
      }
    } catch (err) {}
    edges.set(i.src, res);
    return res;
  };

  /* ---------- layout, repeated after every change of size ---------- */
  const layoutImages = (c, s) => {
    const w = c.clientWidth, h = c.clientHeight, g = +css('--kamcza-img-gap') || 0.06, row = c.firstChild;
    const all = [...c.querySelectorAll('img')], v = all.filter(i => !i.complete || i.naturalWidth);
    all.forEach(i => { (i.closest('a') || i).style.display = v.includes(i) ? '' : 'none'; });
    const r = v.map(i => loaded(i) ? i.naturalWidth / i.naturalHeight : 1), free = 1 - g * (v.length - 1);
    const col = v.length > 1 && r.some(x => x > 3);
    const H = col ? Math.min(h * free / v.length, w / Math.max(...r)) : Math.min(h, w * free / sum(r));
    row.style.flexDirection = col ? 'column' : 'row';
    row.style.gap = g * (col ? h : w) + 'px';
    v.forEach((i, k) => { i.style.width = H * r[k] + 'px'; i.style.height = H + 'px'; });
    if (s.classList.contains('k-black')) return;
    const e = v.map(edge), dark = e.length > 0 && e.every(Boolean);
    s.classList.toggle('k-dark', dark);
    if (dark) s.style.setProperty('--k-bg', 'rgb(' + [0, 1, 2].map(k => Math.round(mean(e, k))) + ')');
  };
  const rects = c => {
    const r = document.createRange();
    r.selectNodeContents(c);
    return [...r.getClientRects()];
  };
  const fits = c => {
    const b = c.getBoundingClientRect();
    return !rects(c).some(x => x.width && (x.right > b.right + 1 || x.bottom > b.bottom + 1));
  };
  /* text + one image without explicit size: the image gets the remaining height; returns false if that is too little */
  const fillImage = c => {
    const im = [...c.querySelectorAll('img')].filter(i => !sized(i)), i = im[0];
    im.forEach(x => { x.style.width = x.style.height = ''; });
    if (im.length != 1 || !loaded(i)) return false;
    c.classList.add('k-fill');
    i.style.height = '0px';
    const q = i.naturalWidth / i.naturalHeight, b = c.getBoundingClientRect();
    const rest = b.height - (Math.max(0, ...rects(c).map(x => x.bottom)) - b.top + 2), H = Math.min(rest, c.clientWidth / q);
    if (rest >= b.height / 3) {
      i.style.height = H + 'px'; i.style.width = H * q + 'px';
      if (fits(c)) return true;
    }
    c.classList.remove('k-fill');
    i.style.width = i.style.height = '';
    return false;
  };
  const mayHaveTwoColumns = (c, s) => s.id != 'slide0' && !s.classList.contains('k-notitle') && !c.querySelector('table');
  const layoutText = (c, s) => {
    c.classList.remove('k-two', 'k-scroll', 'k-fill');
    if (fillImage(c) || fits(c)) return;
    if (mayHaveTwoColumns(c, s)) {
      c.classList.add('k-two');
      if (fits(c)) return;
      c.classList.remove('k-two');
    }
    c.classList.add('k-scroll');
  };
  const fit = () => {
    if (on()) contents().forEach(c => (c.classList.contains('k-imgslide') ? layoutImages : layoutText)(c, c.parentNode));
  };
  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(fit, 100); };

  /* ---------- interwiki icons ---------- */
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

  document.addEventListener('DOMContentLoaded', () => contents().forEach(c =>
    [gather, markBlack, hideHeading, watchImages, makeImageSlide].forEach(step => step(c, c.parentNode))));
  window.addEventListener('load', () => {
    showHandout();
    fontScale(); fit();
    if (on()) iwicons();
    document.getElementById('slideProj')?.addEventListener('load', () => fontScale()); /* back from the outline: the browser loads the theme CSS again */
  });
})();
