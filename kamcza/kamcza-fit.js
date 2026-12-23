/* kamcza – starts S5 early; font size, slide layout, dark background, handout, and Wrap and interwiki styles from the wiki;
   loaded by loader.js. Rules are described in README.md. */
;(() => {
  const css = n => document.body && getComputedStyle(document.body).getPropertyValue(n).trim();
  const on = () => css('--kamcza-fit');
  const contents = () => document.querySelectorAll('.presentation > .slide > .slidecontent');
  const sized = i => i.hasAttribute('width') || i.hasAttribute('height') || i.classList.contains('icon'); /* explicit size */
  const loaded = i => i.naturalWidth && i.naturalHeight;
  const sum = a => a.reduce((x, y) => x + y, 0);
  const mean = (px, k) => sum(px.map(q => q[k])) / px.length;

  /* ---------- font size ---------- */
  const s5scale = fontScale;
  let dpr0, dpr;
  fontScale = () => {
    if (!on()) { dpr = 0; return s5scale(); }
    dpr0 ??= devicePixelRatio;
    /* on zoom keep the size, so that zoom really changes the text */
    const zoomed = dpr && dpr != devicePixelRatio;
    dpr = devicePixelRatio;
    if (!zoomed) fontSize(Math.round(innerHeight * dpr / dpr0 / (+css('--kamcza-lines') || 36)) + 'px');
    later();
  };

  /* ---------- handout and print ---------- */
  const handout = document.createElement('link'), s5toggle = toggle;
  const showHandout = () => { handout.media = s5mode ? 'print' : 'screen, print'; };
  handout.rel = 'stylesheet';
  handout.media = 'screen, print'; /* S5 shows the outline until the presentation starts */
  handout.href = document.getElementById('slideProj').href.replace(/slides\.css$/, 'handout.css');
  document.head.append(handout);
  toggle = () => {
    s5toggle();
    showHandout();
    /* the handout opens at the current slide */
    if (!s5mode) requestAnimationFrame(() => snum ? document.getElementById('slide' + snum)?.scrollIntoView() : scrollTo(0, 0));
  };

  /* ---------- slide preparation, once (c = div.slidecontent, s = div.slide) ---------- */
  /* DokuWiki puts content after a subheading outside div.slidecontent */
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
    if (!h || noHeading.test(h)) s.classList.add('k-nohead');
  };
  const watchImages = c => c.querySelectorAll('img').forEach(i => {
    i.loading = 'eager'; /* lazy images on hidden slides would load too late */
    ['load', 'error'].forEach(e => i.addEventListener(e, later));
  });
  const makeImageSlide = (c, s) => {
    const im = [...c.querySelectorAll('img')];
    if (!im.length || im.some(sized) || c.textContent.trim() || c.querySelector('table, ul, ol, pre, hr, iframe, video, object')) return;
    const row = document.createElement('div');
    row.className = 'k-imgs';
    im.forEach(i => {
      const a = i.closest('a');
      const src = i.getAttribute('src');
      if (a && /^(https?:\/\/|\/)/i.test(src)) { a.href = src; a.addEventListener('click', e => e.stopPropagation()); } /* only plain web addresses */
      row.append(a || i);
    });
    c.replaceChildren(row);
    c.classList.add('k-imgslide');
    if (s.classList.contains('k-nohead')) s.classList.add('k-full');
  };

  /* ---------- mean colour of a dark image edge, otherwise null ---------- */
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

  /* ---------- layout, after every change of size ---------- */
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
  /* text + one image: the image gets the remaining height; false if less than a third of the slide */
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
  const mayHaveTwoColumns = (c, s) => s.id != 'slide0' && !s.classList.contains('k-nohead') && !c.querySelector('table');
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

  /* ---------- interwiki icons and Wrap plugin: S5 does not load css.php, which contains them ---------- */
  const wikiStyles = () => {
    const base = document.getElementById('slideProj')?.getAttribute('href')?.split('lib/plugins/')[0];
    if (base == null || !document.querySelector('a.interwiki, [class*="wrap_"]')) return; /* inline <wrap> has no plugin_wrap class */
    document.querySelector('.presentation').classList.add('dokuwiki'); /* wiki rules are scoped to .dokuwiki, the page content */
    fetch(base + 'lib/exe/css.php').then(r => r.text()).then(t => {
      const sh = new CSSStyleSheet(), wrap = /\.wrap_\w/, icon = /^(\.dokuwiki\s+)?(a\.(interwiki|iw_[\w-]+))$/;
      sh.replaceSync(t.replace(/@import[^;]*;/g, ''));
      const walk = (rules, out) => [...rules].forEach(r => {
        if (r.media) {
          const o = [];
          if (![...r.media].some(m => /print/.test(m))) walk(r.cssRules, o);
          if (o.length) out.push('@media ' + r.media.mediaText + ' {' + o.join('\n') + '}');
        } else if (wrap.test(r.selectorText)) out.push(r.cssText);
        else r.selectorText?.split(',').map(x => x.trim().match(icon)).filter(Boolean).forEach(m => out.push(m[2] + ' {' + r.style.cssText + '}'));
      });
      const out = [];
      walk(sh.cssRules, out);
      const s = document.createElement('style');
      s.textContent = out.join('\n');
      document.head.prepend(s); /* before the theme, so the theme wins on equal specificity */
    }).catch(() => {});
  };

  document.addEventListener('DOMContentLoaded', () => {
    contents().forEach(c => [gather, markBlack, hideHeading, watchImages, makeImageSlide].forEach(step => step(c, c.parentNode)));
    /* start S5 now, not after all images have loaded; images are laid out as they arrive */
    window.onload = null;
    startup();
    /* S5 reads slide numbers only from the digit keys of an English keyboard: take any digit key
       (also with Shift, as on Czech keyboards, or on the numeric keypad), and let modifier keys keep the number */
    const s5keys = document.onkeyup;
    document.onkeyup = e => {
      const d = e.code?.match(/^(Digit|Numpad)(\d)$/);
      if (d) return s5keys({which: 48 + +d[2], target: e.target});
      if (/^(Shift|Control|Alt|AltGraph|Meta|NumLock)$/.test(e.key)) return false;
      return s5keys(e);
    };
    showHandout();
    fontScale(); /* S5 calls it before it switches to the slide CSS */
    fit();
    wikiStyles();
    document.getElementById('slideProj')?.addEventListener('load', () => fontScale()); /* theme CSS is reloaded after the outline */
  });
  window.addEventListener('load', later);
})();
