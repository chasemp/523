# 523

The source for [523.life](https://523.life), Chase Pettet's personal site: a homepage,
an about page, a values statement, a notable-things page, and a projects page.

Static HTML, CSS, and JavaScript with no build step. GitHub Pages serves `main` at
523.life, so a merge to `main` is a deploy.

## Local preview

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## Layout

- `index.html`, `about.html`, `values.html`, `notable.html`, `projects.html` — the pages
- `style.css`, `notable.css`, `script.js` — shared styles and behavior
- `images/` — photos, album and artist art, and `images/icons/`
- `fetch_music_images.py` + `.github/workflows/fetch-music-images.yml` — fetches album
  and artist art when `notable.html` changes
- `drafts/` — unpublished writing

`CLAUDE.md` has the conventions for editing each page.
