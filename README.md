# kamcza – a theme for the DokuWiki S5 plugin

`kamcza` is a slide show theme for the [S5 plugin](https://www.dokuwiki.org/plugin:s5) that **looks like the default DokuWiki template**. Slides keep the font, colours, headings, links, lists, tables and code blocks of the wiki page they come from, so the audience sees the same page, just split into screen-sized blocks. It was made for teaching directly from a wiki. Slides are full screen, with no header or footer.

## Installation

Copy the `kamcza/` folder to `lib/plugins/s5/ui/`. Append the contents of `kamcza/zavadec-slides.js` (the loader) once to the end of `lib/plugins/s5/ui/default/slides.js`, because the S5 plugin loads JavaScript only from there. The loader then loads `kamcza-fit.js` only when a presentation uses the kamcza theme, so other themes are not affected. Finally, select the `kamcza` theme in the S5 section of Admin → Configuration Settings.

Updating the plugin through the Extension Manager overwrites `slides.js`, so the loader has to be appended again afterwards.

## Features

**Look of the default template.** The theme uses Arial and the default template's colours from `style.ini`. It also styles Wrap plugin boxes, whose CSS S5 does not load. Interwiki link icons are taken from `lib/exe/css.php`, including any changes made in `conf/userstyle.css`. To scale them with the text, add `.dokuwiki a.interwiki {background-size: 1em; padding-left: 1.2em;}` there.

**Font size controlled by browser zoom** (Ctrl + wheel). The default size is derived from the window height and the `--kamcza-lines` variable in `pretty.css`. The original S5 font rescaling is disabled because it worked against the zoom.

**Automatic layout.** A slide starts as one full-width column. If the content does not fit, it gets two columns, filled from the left. If it still does not fit, it goes back to one column with a scrollbar. The title slide never gets two columns. Speaker notes (below a `----` rule) are not shown and do not affect the layout.

**Image slides.** On a slide that contains only images without an explicit size, the images are placed side by side, at equal height and as large as possible. If any of them is wider than 3:1, they are stacked instead. The gap is set by `--kamcza-img-gap` in `framing.css`. An empty heading (`===== =====`) makes the images fill the whole screen. On a slide with text and a single image without an explicit size, the image fills the remaining height if at least a third of the slide is left. Clicking an image on an image slide opens the file itself, not the DokuWiki detail page.

**Dark background.** It is applied automatically when all images on an image slide have a dark edge (mean edge luminance below 60 and 80% of edge pixels below 85). To force it on any slide, put `<wrap black></wrap>` (Wrap plugin) anywhere on it. Text, links, lists, tables, code and quotes are recoloured to match.

## Files

- `slides.css` – theme entry point, imports the other stylesheets
- `s5-core.css` – essential S5 core, do not edit
- `framing.css` – slide layout, columns, image slides and dark slides
- `pretty.css` – appearance (font, colours, headings, tables, Wrap boxes)
- `kamcza-fit.js` – logic for layout, font size, images and dark background
- `zavadec-slides.js` – loader to append to `ui/default/slides.js`

## How it was made

The code was written by Claude (Anthropic's AI assistant) to the specification of Kamil Nešetřil, who uses DokuWiki for teaching. You could call it vibe coding, but not the kind where the first output is accepted. The theme went through 18 versions before it was published here. The author tested it intensively on his own wiki pages, reported what did not work, and discussed the trade-offs before changes were made. Many of the rules above, such as the order of layouts or the dark background detection, come from that process.

It has been tuned to one wiki and its content, so other setups may reveal problems that have not come up yet. Bug reports are welcome in Issues.
