# HUMAN SIMULATE official website

Buildless static HTML, CSS, and JavaScript for GitHub Pages.

## Files

- `index.html`: Japanese home page, featured games, news, works, links, and streaming guidelines.
- `en/index.html`: English home page.
- `recruit.html`, `en/recruit.html`: recruitment information.
- `style.css`, `script.js`: shared styles, mobile navigation, featured-game slideshow, and gentle motion.
- `assets/images/`: shared images, including the optimized OL game visuals.

## Local preview

Run from the project folder:

```sh
python -m http.server 8123 --bind 127.0.0.1
```

Open `http://127.0.0.1:8123/`. No build or dependency installation is required.

## Publishing

Repository: https://github.com/humansim-official/human-simulate-site

Public site: https://humansim-official.github.io/human-simulate-site/

Place the site files at the root of the `main` branch.
The existing GitHub Pages workflow builds and publishes that branch.
Relative asset and language links support both a domain root and a project subdirectory.
This repository is for the website only; game files and production assets are managed separately.

Do not upload `.preview/`: it contains local source backups, source-image inspection
copies, and verification screenshots. It is excluded from Git and the delivery ZIP.

## Updating Tonari no OL-san

Both home pages contain the work card at `id="work-ol"`.
The Japanese description is the author's supplied copy; the English page translates it.
The English heading uses a romanized title, not a confirmed English release title.

The DLsite preview page and FANZA title page are linked in both work cards.
If a store URL changes, update the corresponding button in both home pages.
Keep store links in `work-ol` separate from the circle links in `#links`.

The feature crossfades every 7.5 seconds, with a play/pause button and previous/next
controls. Hover, keyboard focus, a hidden tab, or scrolling the feature offscreen
pauses playback. Manual selection stops autoplay until the visitor re-enables it.
Thumbnail buttons support mouse, touch, Left/Right arrows, and Home/End keys.
`prefers-reduced-motion` disables autoplay and animation. Below-the-fold content
gently appears once; no animation libraries or external fonts are required.
Without JavaScript, the first feature and all work cards remain readable, and
the navigation remains available. CSS and JS cache versions are shared by all four pages.

GA4 measurement ID `G-D9LKPD24TH` is retained once on each of the four pages.
Existing store links, contact information, and streaming guideline text are retained.
