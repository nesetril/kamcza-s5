
/* ---- kamcza: zavaděč – tento blok jednou připojit na konec lib/plugins/s5/ui/default/slides.js ----
   Načte ui/<téma>/kamcza-fit.js, jen když prezentace používá téma kamcza. Synchronně přes document.write,
   aby skript běžel ještě před dočtením stránky (stejné pořadí, jako kdyby byl přímo zde).
   ?t= obchází mezipaměť prohlížeče, takže po aktualizaci tématu stačí obnovit stránku. Úvodní středník musí zůstat. */
;(() => {
  const h = document.getElementById('slideProj')?.getAttribute('href') || '';
  if (/\/kamcza\/slides\.css$/.test(h)) document.write('<script src="' + h.replace(/slides\.css$/, 'kamcza-fit.js') + '?t=' + Date.now() + '"><\/script>');
})();
