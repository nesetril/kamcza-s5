# kamcza – a theme for the DokuWiki S5 plugin

`kamcza` is a slide show theme for the [S5 plugin](https://www.dokuwiki.org/plugin:s5) that **looks like the default DokuWiki template**. Slides keep the font, colours, headings, links, lists, tables and code blocks of the wiki page they come from, so the audience sees the same page, just split into screen-sized blocks. It was made for teaching directly from a wiki. Slides have no header or footer, and the handout and printed version have the same look.

| Text and table | Full-screen image<br>(⛶ in the heading) | Dark image slide |
|---|---|---|
| ![Slide with a table and text](screenshots/table.png) | ![Image slide filling the whole screen](screenshots/image.png) | ![Slide with a dark background taken from the image](screenshots/dark.png) |

## Installation

Requires the [S5 plugin](https://www.dokuwiki.org/plugin:s5). The [Wrap plugin](https://www.dokuwiki.org/plugin:wrap) is optional; you need it only to force a dark background with `<wrap black>`.

Copy the `kamcza/` folder to `lib/plugins/s5/ui/`. Append the contents of `kamcza/loader.js` (the loader) once to the end of `lib/plugins/s5/ui/default/slides.js`, because the S5 plugin loads JavaScript only from there. The loader then loads `kamcza-fit.js` only when a presentation uses the kamcza theme, so other themes are not affected. Finally, select the `kamcza` theme in the S5 section of Admin → Configuration Settings.

Updating the plugin through the Extension Manager overwrites `slides.js`, so the loader has to be appended again afterwards.

To update the theme, replace the whole `kamcza/` folder and reload the presentation with Ctrl + F5. When updating from v20 or older, also replace the loader block at the end of `slides.js` with the new `loader.js` (do not append it a second time). From v18, you can delete the old `zavadec-slides.js`, which is now called `loader.js`.

## Limitations

- **The look is fixed.** Fonts and colours are written in `pretty.css` and are not read from your wiki. If you use another DokuWiki template or have changed its colours, the slides will still look like the default template. You can adjust the colours at the beginning of `pretty.css`; the colours of dark slides are in `framing.css`.
- **The folder must be named `kamcza`**, otherwise the loader does not run the script.
- Other S5 themes are not affected and you can switch between them as usual.

## Features

**Look of the default template.** The theme uses Arial and the colours of the default template. It also styles Wrap plugin boxes, whose CSS S5 does not load. Interwiki link icons are taken from `lib/exe/css.php`, including any changes made in `conf/userstyle.css`. To scale them with the text, add `.dokuwiki a.interwiki {background-size: 1em; padding-left: 1.2em;}` there.

**Font size controlled by browser zoom** (Ctrl + wheel). The default size is derived from the window height and the `--kamcza-lines` variable in `pretty.css`. It says how many lines of text fit the screen height, so a higher number means smaller text. The original S5 font rescaling is disabled because it worked against the zoom.

**Automatic layout.** A slide starts as one full-width column. If the content does not fit, it gets two columns, filled from the left. If it still does not fit, it goes back to one column with a scrollbar. The title slide, slides with a table and slides with a hidden heading never get two columns, because they look better undivided; if their content does not fit, they get a scrollbar. Speaker notes (below a `----` rule) are not shown and do not affect the layout.

**Image slides.** On a slide that contains only images without an explicit size, the images are placed side by side, at equal height and as large as possible. If any of them is wider than 3:1, they are stacked instead. The gap is set by `--kamcza-img-gap` in `framing.css`. On a slide with text and a single image without an explicit size, the image fills the remaining height if at least a third of the slide is left. Clicking an image on an image slide opens the file itself, not the DokuWiki detail page.

**Slides without a heading.** If the heading is empty (`===== =====`) or contains any of the characters ⛶ ⤢ 🗖 🖵, alone or with other text (e.g. `===== Map of Prague ⛶ =====`), it is hidden together with its rule. On an image slide, the images then fill the whole screen without margins. Any other content, such as text or a table, keeps its margins and is laid out as usual. Unlike an empty heading, a heading with one of these characters remains visible in the slide list and in the handout.

**Dark background.** It is applied automatically when all images on an image slide have a dark edge (mean edge luminance below 60 and 80% of edge pixels below 85). The slide takes the colour of the image edges. To force it on any slide, put `<wrap black></wrap>` (Wrap plugin) anywhere on it; `<WRAP black>…</WRAP>` around the content works too. Text, links, lists, tables, code and quotes are recoloured to match. Wrap boxes keep their light background and dark text.

**Handout and print.** The S5 outline view (key T), which also shows the speaker notes, and the printed version have the same look as the slides. Dark slides are shown on a white background there.

## Files

- `slides.css` – theme entry point, imports the other stylesheets
- `s5-core.css` – essential S5 core, do not edit
- `framing.css` – slide layout, columns, image slides, dark slides and S5 controls
- `pretty.css` – appearance of the content (font, colours, headings, tables, Wrap boxes), shared with the handout
- `handout.css` – handout (outline view) and print
- `kamcza-fit.js` – logic for layout, font size, images, dark background and loading of the handout style
- `loader.js` – loader to append to `ui/default/slides.js`

## Changelog

### v21

- The loader accepts only safe characters in the theme URL, so it no longer relies on the S5 plugin to clean it
- Shorter code comments; the README lists dependencies and limitations and shows screenshots

### v20

- A heading that contains ⛶ ⤢ 🗖 or 🖵 is hidden in the same way as an empty one
- Hidden headings no longer leave a horizontal rule on slides with text or tables
- Slides with a table or a hidden heading are never split into two columns
- The handout and print have the look of the theme
- Fixed: table cell alignment was ignored
- Fixed: unreadable Wrap boxes on dark slides
- Fixed: wrong font size and layout after returning from the outline to the slides
- Fixed: a missing image could hide the other images on an image slide
- `zavadec-slides.js` renamed to `loader.js`; code cleaned up

### v18

- First published version (v19 was only a test version)

## How it was made

The code was written by Claude (Anthropic's AI assistant) to the specification of Kamil Nešetřil, who uses DokuWiki for teaching. You could call it vibe coding, but not the kind where the first output is accepted. The theme went through 18 versions before it was published here. The author tested it intensively on his own wiki pages, reported what did not work, and discussed the trade-offs before changes were made. Many of the rules above, such as the order of layouts or the dark background detection, come from that process.

It has been tuned to one wiki and its content, so other setups may reveal problems that have not come up yet. Bug reports are welcome in Issues.
