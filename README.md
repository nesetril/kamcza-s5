# kamcza – a theme for the DokuWiki S5 plugin

`kamcza` is a slideshow theme for the [S5 plugin](https://www.dokuwiki.org/plugin:s5) that **looks like the default DokuWiki template**. Slides look like a wiki page in the default template, with the same font, colours, headings, links, lists, tables and code blocks, so the audience sees the same page, just split into screen-sized blocks. It was made for teaching directly from a wiki. Slides have no header or footer, and the handout and printed version have the same look.

| Text and table | Two columns, chosen automatically |
|---|---|
| ![Slide with a table and text](screenshots/table.png) | ![Long list split into two columns](screenshots/columns.png) |
| **Full-screen image (⛶ in the heading)** | **Dark image slide** |
| ![Image slide filling the whole screen](screenshots/image.png) | ![Slide with a dark background taken from the image](screenshots/dark.png) |

## Installation

Requires the [S5 plugin](https://www.dokuwiki.org/plugin:s5). The [Wrap plugin](https://www.dokuwiki.org/plugin:wrap) is optional. If it is installed, its styles work on slides too. Tested with DokuWiki 2026-07-14d “Mort”, the S5 plugin 2026-03-08 and the Wrap plugin 2026-06-02.

Copy the `kamcza/` folder to `lib/plugins/s5/ui/`. Append the contents of `kamcza/loader.js` (the loader) once to the end of `lib/plugins/s5/ui/default/slides.js`, because the S5 plugin loads JavaScript only from there. The loader then loads `kamcza-fit.js` only when a presentation uses the kamcza theme, so other themes are not affected. Finally, select the `kamcza` theme in the S5 section of Admin → Configuration Settings, or use it only on some pages (see Usage).

## Usage

Put `~~SLIDESHOW~~` on a wiki page, and the S5 plugin adds a slideshow icon to it; `~~SLIDESHOW kamcza~~` uses this theme for that page only. The first level 1 heading (`======`) is the title slide, each level 2 heading (`=====`) starts a new slide, and text below a `----` rule is shown only in the handout.

- Next slide: →, ↓, Space, Page Down or a click
- Previous slide: ←, ↑ or Page Up
- First or last slide: Home or End
- Go to a slide: type its number and press Enter
- Handout: T, and T again to return
- Navigation controls in the bottom right corner: C, or point at the corner
- Text size: Ctrl + wheel, or Ctrl + plus or minus
- Full screen: F11

## Updating

Replace the whole `kamcza/` folder and reload the presentation with Ctrl + F5. When updating from v20 or older, also replace the loader block at the end of `slides.js` with the new `loader.js` (do not append it a second time). When updating from v18, you can delete the old `zavadec-slides.js`, which is now called `loader.js`.

Your own changes in the theme files, such as colours or `--kamcza-lines`, are overwritten as well, so note them and reapply them after the update.

Updating the S5 plugin through the Extension Manager overwrites `slides.js`, so the loader has to be appended again afterwards.

## Features

**Look of the default template.** The theme uses Arial and the colours of the default template. Wrap plugin styles and interwiki link icons are taken from the wiki itself, so boxes, columns and icons look as they do on the wiki, including your own changes.

**Image slides.** A slide that contains only images without an explicit size (such as `{{map.png?400}}`) is an image slide: its images are placed side by side, at equal height and as large as possible. If any of them is wider than 3:1, they are stacked instead. The gap is set by `--kamcza-img-gap` in `framing.css`. Clicking an image on an image slide opens the file itself, not the DokuWiki detail page. On a slide with text and a single image without an explicit size, the image fills the remaining height if at least a third of the slide is left.

**Hidden heading.** If the heading is empty (`===== =====`) or contains any of the characters ⛶ ⤢ 🗖 🖵, alone or with other text (e.g. `===== Map of Prague ⛶ =====`), it is hidden together with its rule. On an image slide, the images then fill the whole screen without margins. Any other content, such as text or a table, keeps its margins and is laid out as usual. Unlike an empty heading, a heading with one of these characters remains visible in the slide list and in the handout.

**Automatic layout.** A slide starts as one full-width column. If the content does not fit, it gets two columns, filled from the left. If it still does not fit, it goes back to one column with a scrollbar. The title slide, slides with a table and slides with a hidden heading never get two columns, because they look better undivided; if their content does not fit, they get a scrollbar. Text below a `----` rule is shown only in the handout and does not affect the layout.

**Dark background.** It is applied automatically when all images on an image slide have a dark edge, and the slide takes the colour of the edges. To force it on any slide, put `<wrap black></wrap>` (Wrap plugin) anywhere on it; `<WRAP black>…</WRAP>` around the content works too. Text, links, lists, tables, code and quotes are recoloured to match. Light Wrap boxes keep their background and dark text.

**Font size.** It is controlled by browser zoom (Ctrl + wheel). The default size is derived from the window height and the `--kamcza-lines` variable in `pretty.css`. It says how many lines of text fit the screen height, so a higher number means smaller text. The original S5 font rescaling is disabled because it cancelled out the browser zoom.

**Handout and print.** The S5 outline view (key T), which also shows the text below `----` rules, and the printed version have the same look as the slides. Key T opens the handout at the current slide. Dark slides are shown on a white background there.

## Limitations

- **The look is fixed.** Fonts and colours are written in `pretty.css` and are not read from your wiki; only Wrap styles and interwiki icons are. If you use another DokuWiki template or have changed its colours, the slides will still look like the default template. You can adjust the colours at the beginning of `pretty.css`; the colours of dark slides are in `framing.css`.
- **The folder must be named `kamcza`**, otherwise the loader does not run the script.

## Files

- `slides.css` – theme entry point, imports the other stylesheets
- `s5-core.css` – essential S5 core, do not edit
- `framing.css` – slide layout, columns, image slides, dark slides and S5 controls
- `pretty.css` – appearance of the content (font, colours, headings, tables), shared with the handout
- `handout.css` – handout (outline view) and print
- `kamcza-fit.js` – logic for layout, font size, images, dark background, handout style, and Wrap and interwiki styles from the wiki
- `loader.js` – loader to append to `ui/default/slides.js`

## Changelog

### v24

- Slide numbers can be typed on the numeric keypad and on keyboards where digits need Shift, such as Czech
- Fixed: Wrap styles were not loaded on a page with only inline `<wrap>` elements, such as highlighted text
- On an image slide, a click opens the image only if its address is a plain web address
- Code: internal class `k-notitle` renamed to `k-nohead`, matching the term “hidden heading”
- README and code comments made consistent with the current behaviour
- README: Usage section with keyboard shortcuts, choosing the theme for one page only, tested versions

### v23

- Key T opens the handout at the current slide
- Fixed: wrong font size at the start of the presentation in v22

### v22

- All Wrap plugin styles (all box types, highlighting, columns, alignment) are taken from the wiki, like interwiki icons
- The presentation starts as soon as the page is loaded; images are added as they arrive, so the handout is no longer shown while they download
- GPL 2 license
- README: two-column screenshot, separate Updating section, clearer wording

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

The code was written by Claude (Anthropic's AI assistant) to the specification of Kamil Nešetřil, who uses DokuWiki for teaching. You could call it vibe coding, but not the kind where the first output is accepted. The theme went through 18 versions before it was first published here. The author tested it thoroughly on his own wiki pages, reported what did not work, and discussed the trade-offs before changes were made. Many of the rules above, such as the order of layouts or the dark background detection, come from that process.

It has been tuned to one wiki and its content, so other setups may reveal problems that have not come up yet. Bug reports are welcome in Issues.

## License

GPL 2, the same as DokuWiki, the S5 plugin and the Wrap plugin; see [LICENSE](LICENSE). `s5-core.css` comes from [S5](https://meyerweb.com/eric/tools/s5/) by Eric Meyer, which is in the public domain.
