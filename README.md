# Villa Sepuncak

Villa rental website for the Puncak / Cisarua area: a public page (`index.html`) and a manager page (`dashboard.html`).
Plain HTML/CSS/JavaScript with no build step. Data and photos are stored in Supabase.

## Files

| Path | What it is |
| --- | --- |
| `index.html` | Public website (Indonesian first, English switch) |
| `dashboard.html` | Manager page (Indonesian), no password |
| `assets/js/core.js` | Shared code: Supabase connection, icons, formatting, facility list, translation helper |
| `assets/js/site.js` | Public website logic |
| `assets/js/dashboard.js` | Dashboard logic. Contains the **dashboard key** |
| `assets/css/site.css`, `assets/css/dashboard.css` | Styles |
| `assets/img/` | Logo, app icons, fallback hero photo |
| `supabase/migrations/` | Record of the database changes that were applied |

Deploy by uploading the whole folder to any static host (GitHub Pages, Netlify, cPanel…).
To preview locally, run `python -m http.server` in this folder and open http://localhost:8000.

## How content works

- **Villas** (`villas` table): the dashboard order is the order on the website. Hidden villas (`is_active = false`)
  are not visible to the public.
- **Homepage texts, contacts, booking terms, FAQ** live in `site_config.settings` (one JSON object, row `id = 1`).
- **English**: when the manager saves, Indonesian texts are machine-translated and stored
  (`villas.translations.en` and `settings.i18n.en`, as `{ "Indonesian text": "English text" }`).
  If a translation is missing, the website translates it in the visitor's browser.
- **Photos**: the dashboard shrinks photos in the browser before uploading (max 1600 px WebP) and also
  uploads a small thumbnail to `villas/thumbs/<same name>.webp`, which the villa cards use.
- **Popularity**: the website counts villa views and WhatsApp clicks (`villa_stats` table, via the
  `track_villa` function). The dashboard shows the last 30 days.

## Security (no password)

Row Level Security is on. Anyone can **read** villas and settings, but changes (database and photo
storage) are only accepted when the request carries the header `x-dashboard-key`. Only `dashboard.js`
sends it. The database stores only a SHA-256 hash of the key (`private.is_dashboard()`).

Because this repository is public on GitHub, anyone who reads `assets/js/dashboard.js` there can find the key.
To change the key:

1. Pick a new random value and put it in `assets/js/dashboard.js` (`VS.extraHeaders['x-dashboard-key']`).
2. In the Supabase SQL editor, recreate `private.is_dashboard()` with the SHA-256 hex of the new value
   (see `supabase/migrations/20261208_01_schema_security.sql`). You can get the hash with:
   `select encode(extensions.digest('NEW-KEY', 'sha256'), 'hex');`
