# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a personal website (523.life) built as a static site with vanilla HTML, CSS, and JavaScript. The site includes a homepage, about page, notable items page (products, books, tools), and projects showcase. It features a dark/light theme toggle with cross-domain cookie support and a collapsible section system for the notable page.

## Repository Structure

- **Root HTML files**: `index.html`, `about.html`, `values.html`, `notable.html`, `projects.html`
- **Styles**: `style.css` (global), `notable.css` (for notable/about/projects pages)
- **JavaScript**: `script.js` (theme toggle, dropdown functionality, collapsible sections)
- **Images**: `/images/` directory (`/images/icons/` holds the favicon and local copies of third-party icons)
- **Drafts**: `/drafts/` directory containing blog posts and essays
  - `/drafts/blog/` - Blog post drafts
  - `/drafts/essay/` - Long-form essay drafts
  - `/drafts/samples/` - Sample content
  - `/drafts/WRITING_STYLE_GUIDE.md` - Comprehensive writing guidelines

## Development Workflow

### No Build System
This is a static site with no build step, package manager, or bundler. Files are edited directly and deployed as-is. There is no `package.json`, no npm scripts, no compilation.

### Local Development
Serve the site using any local web server:
```bash
# Python 3
python3 -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000

# PHP
php -S localhost:8000
```

Then open `http://localhost:8000` in your browser.

### Deployment
This is a GitHub Pages site. Changes to the `main` branch automatically deploy to 523.life via the CNAME file configuration.

## Key Architecture Patterns

### Theme System
- CSS custom properties (CSS variables) define light/dark themes in `:root`
- JavaScript in `script.js` manages theme state via cookies with `.523.life` domain
- Cookie persists theme preference across all subdomains
- Theme toggle button in top-right corner of all pages
- Default theme is dark (`data-theme="dark"`)

### Page Structure
All pages share common elements:
- Theme toggle button (`#theme-toggle`)
- Container with breadcrumb navigation (except homepage)
- Footer with back link and copyright (the year is a `<span class="copyright-year">` that `script.js` sets from the clock; the year in the HTML is the no-JS fallback)
- A `<head>` block of description, Open Graph, canonical, and favicon tags — copy it when adding a page
- The link-preview image is `images/og-card.png` (1200x630, text only); every page points at it by absolute URL
- Deferred script loading (`<script src="script.js" defer>`)

### Notable Page Features
The notable page (`notable.html`) shows a preview of each section:
- Each section shows its first row; one button below it reads "Show all N" and, once open, "Show fewer" (which scrolls back to the section heading)
- Section headings are plain headings, not controls
- A row of jump links at the top (`<nav class="section-nav">`) is built by `script.js`, one per section with its item count
- Counts are computed from the items; nothing is maintained by hand
- Every section heading needs a unique `id` — the jump links and the button depend on it
- Responsive grid: 3 columns (desktop), 2 columns (tablet), 1 column (mobile); "one row" follows the grid
- Without JavaScript every item is shown and there are no jump links

### JavaScript Architecture
`script.js` contains four main systems:
0. **Copyright year**: sets every `.copyright-year` to the current year
1. **Theme Management**: Cookie-based theme persistence and toggle
2. **Dropdown System**: Generic dropdown with auto-direction (dropup/dropdown based on viewport space)
3. **Notable sections**: first-row preview, "Show all N" button, and jump links (runs only where a `.section-nav` exists)

## Writing Guidelines

When working on content in `/drafts/`, follow the comprehensive style guide at `/drafts/WRITING_STYLE_GUIDE.md`. Key principles:

### Voice & Tone
- Conversational but professional
- Personal reflection, not academic or preachy
- Specific over abstract - use concrete examples and lived experience
- Show through stories, don't tell through instruction

### What to Avoid
- Em-dashes as crutch (4-5 per essay maximum)
- "Just" as minimizer
- Hedging language: "I think," "I believe," "I feel like"
- Repetitive "intentional/intentionality/explicitly"
- "In my opinion," "In my view," "To me," "For me"
- Clinical language in personal contexts ("impacted" → "shaped")
- Telling after showing (delete explanatory sections after narratives)

### What to Embrace
- Three-part lists (Rule of Three)
- Fragment sentences for emphasis
- Memory framing: "I remember," "I heard"
- Emotional texture and specific details
- Acknowledge trade-offs honestly
- Show grace and growth

## Content Management

### Adding Items to Notable Page
Add the item HTML inside the right `<section class="notable-section">`. Counts update on
their own. A new section needs an `<h2 class="section-title" id="...">` with a unique id.

### Item Structure
Notable items follow this pattern:
```html
<a href="URL" class="notable-item" target="_blank" rel="noopener">
  <div class="item-content">
    <h3 class="item-title">Title</h3>
    <p class="item-category">Category</p>
    <p class="item-description">Description text</p>
  </div>
</a>
```

Or for items with logos/actions (projects):
```html
<div class="notable-item">
  <div class="item-logo">
    <img src="logo.png" alt="Logo">
  </div>
  <div class="item-content">
    <h3 class="item-title">Title</h3>
    <p class="item-category">Category</p>
    <p class="item-description">Description</p>
  </div>
  <div class="item-actions">
    <a href="URL" class="item-link">Visit</a>
  </div>
</div>
```

## External Projects Referenced

`projects.html` is the list of record, in three sections: Apps, Games, CLI Tools. Card
logos are local copies in `images/projects/`, 240px WebP (2x the 120px they are drawn
at). The projects' own icons run to 1.8 MB each, so do not hotlink one; download it,
`cwebp -q 82 -resize 240 0 <src> -o images/projects/<name>.webp`, and point the card at
that. A local copy goes stale if the project changes its logo.

### Image sizes
No image on the site should be much larger than twice the size it is drawn at. Album and
artist art is drawn at 120px and kept at 240px or smaller: `fetch_music_images.py` can
download 600px covers, so resize new ones (`magick <f> -resize 240x240 -strip -quality 82 <f>`)
— it skips any file that already exists, so resized covers are not fetched again.

- **Apps**: arecipe.app, forage.fyi, rainflow.523.life, mealplanner.523.life,
  morty.523.life, giffer.523.life (Pipkin), fodder.523.life
- **Games**: fun.croft.ing, mate.523.life, blockdoku.523.life, cannonpop.523.life
- **CLI Tools**: fin-cli, mdsync (GitHub)
- **Elsewhere on the site**: timeline.523.life (homepage button), zNotch (notable page)

## Design Philosophy

The site emphasizes:
- **Minimalism**: No frameworks, no build tools, minimal dependencies
- **Accessibility**: Semantic HTML, ARIA labels, keyboard navigation
- **Performance**: Lightweight, fast loading, efficient JavaScript
- **Cross-domain consistency**: Theme persistence across all 523.life subdomains
- **Responsive design**: Mobile-first approach with breakpoints for tablet/desktop
