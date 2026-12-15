# kamcza – téma pro S5 plugin DokuWiki

Téma `kamcza` slouží k promítání wiki stránek po logických blocích velikosti obrazovky, hlavně při výuce. Vzhledem odpovídá šabloně DokuWiki na dataearth.cz (písmo Arial, barvy ze `style.ini`, boxy Wrap pluginu a citace z `userstyle.css`). Slidy jsou na celou obrazovku, bez záhlaví a patičky.

## Instalace

Složku `kamcza/` zkopíruj do `lib/plugins/s5/ui/`. Obsah souboru `kamcza/zavadec-slides.js` jednou připoj na konec `lib/plugins/s5/ui/default/slides.js`, protože S5 plugin načítá JavaScript jen odtud. Zavaděč pak načte `kamcza-fit.js`, jen když prezentace používá téma kamcza, takže ostatní témata zůstanou beze změny. V Administraci → Konfigurace nastav v sekci S5 téma `kamcza`. Při aktualizaci pluginu přes Extension Manager se `slides.js` přepíše, a zavaděč je proto potřeba připojit znovu.

## Co téma umí

Velikost písma řídí zoom prohlížeče (Ctrl + kolečko). Výchozí velikost se odvozuje z výšky okna a proměnné `--kamcza-lines` v `pretty.css`. Původní přepočítávání písma v S5 je vypnuté, protože se se zoomem pralo.

Rozvržení slidu se volí podle množství obsahu. Nejdřív se zkusí jeden sloupec přes celou šířku, a pokud se obsah nevejde, dva sloupce plněné zleva. Když se nevejde ani tak, zůstane jeden sloupec s posuvníkem. Titulní slide nikdy nedostane dva sloupce. Poznámky pro prezentujícího (za čarou `----`) se nepromítají a na rozvržení nemají vliv.

Obrázkový slide obsahuje jen obrázky bez zadané velikosti a žádný text. Obrázky na něm jsou vedle sebe, stejně vysoké a co největší. Pokud je některý širší než 3 : 1, řadí se pod sebe. Mezeru mezi nimi určuje `--kamcza-img-gap` ve `framing.css`. Slide s prázdným nadpisem (`===== =====`) ukáže obrázky přes celou obrazovku. Na smíšeném slidu s jediným obrázkem bez zadané velikosti vyplní obrázek zbytek výšky, pokud zbývá aspoň třetina slidu. Kliknutí na obrázek otevře přímo soubor, ne detail v DokuWiki.

Tmavé pozadí se nastaví automaticky, když mají všechny obrázky slidu tmavý okraj (průměrný jas okraje pod 60 a 80 % bodů pod 85). Ručně ho vynutí značka `<wrap black></wrap>` kdekoli na slidu. Ta přebarví i text, odkazy, seznamy, tabulky, kód a citace.

Ikony interwiki odkazů se načítají z `lib/exe/css.php`, protože S5 hlavní styly wiki nenačítá. Jejich velikost se řídí v `userstyle.css` wiki pravidlem `.dokuwiki a.interwiki {background-size: 1em; padding-left: 1.2em;}`.

## Soubory

- `slides.css` – vstupní styl tématu, importuje ostatní
- `s5-core.css` – nezbytné jádro S5, neupravovat
- `framing.css` – rozvržení slidů, sloupce, obrázkové a tmavé slidy
- `pretty.css` – vzhled (písmo, barvy, nadpisy, tabulky, Wrap boxy)
- `kamcza-fit.js` – logika rozvržení, velikosti písma, obrázků a tmavého pozadí
- `zavadec-slides.js` – blok k připojení na konec `ui/default/slides.js`
