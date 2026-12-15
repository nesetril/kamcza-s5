
/* ---- kamcza: loader – append this block once to the end of lib/plugins/s5/ui/default/slides.js ----
   Loads ui/<theme>/kamcza-fit.js only when the presentation uses the kamcza theme. Synchronous via document.write,
   so that the script runs before the page finishes parsing (same order as if it were placed right here).
   ?t= bypasses the browser cache, so reloading the page is enough after a theme update. The leading semicolon must stay. */
;(() => {
  const h = document.getElementById('slideProj')?.getAttribute('href') || '';
  if (/\/kamcza\/slides\.css$/.test(h)) document.write('<script src="' + h.replace(/slides\.css$/, 'kamcza-fit.js') + '?t=' + Date.now() + '"><\/script>');
})();
