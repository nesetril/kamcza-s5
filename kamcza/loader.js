
/* kamcza loader – append once to the end of lib/plugins/s5/ui/default/slides.js.
   Runs only with the kamcza theme; ?t= bypasses the browser cache; keep the leading semicolon. */
;(() => {
  const h = document.getElementById('slideProj')?.getAttribute('href') || '';
  if (/\/kamcza\/slides\.css$/.test(h)) document.write('<script src="' + h.replace(/slides\.css$/, 'kamcza-fit.js') + '?t=' + Date.now() + '"><\/script>');
})();
