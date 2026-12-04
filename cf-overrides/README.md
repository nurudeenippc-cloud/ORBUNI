# Cloudflare overrides (live since 4 Dec 2026)

- `orbuni-site` (Workers static assets) still serves every file as before.
- `orbuni-edge` is a small Worker on routes `myorbuni.com` + `www.` for `/housing/*`, `/app/*`, `/assets/claude/*`.
  - `/housing/` gets the new main section (`housing-main.html`, `housing.css`, `housing.js`).
  - `/app/` gets `app-guard.js`: Back never lands on the old /app/ homepage; `#terms`, `#privacy`, `#agreement` go to the new pages.
  - Every other path under those routes passes straight through.
- Undo: delete the 12 `orbuni-edge` routes on the zone (instant). Nothing in `orbuni-site` needs changing.
- `OLD-APP-PAGES-INVENTORY.txt`: what each old /app/ page contains, so nothing is lost when it is rebuilt.
