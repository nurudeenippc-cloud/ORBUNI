# Cloudflare overrides (live since 4 Dec 2026)

- `orbuni-site` (Workers static assets) still serves every file as before.
- `orbuni-edge` is a small Worker on routes `myorbuni.com` + `www.` for `/housing/*`, `/app/*`, `/assets/claude/*`.
  - `/housing/` gets the new main section (`housing-main.html`, `housing.css`, `housing.js`).
  - `/app/` gets `app-guard.js`: Back never lands on the old /app/ homepage; `#terms`, `#privacy`, `#agreement` go to the new pages.
  - Every other path under those routes passes straight through.
- Undo: delete the 12 `orbuni-edge` routes on the zone (instant). Nothing in `orbuni-site` needs changing.
- `OLD-APP-PAGES-INVENTORY.txt`: what each old /app/ page contains, so nothing is lost when it is rebuilt.

## 5 Dec 2026: unconfirmed-email sign-in
- Paul (signed up 3 Dec) could not sign in: "Email not confirmed". His link had expired; the screen had no way to get a new one.
- Confirmed his account in Supabase (auth.users.email_confirmed_at).
- `app-guard.js?v=c2` now turns "Check your inbox…" into "Your email is not confirmed yet" + a **Send me a new link** button (Turnstile + supabase.auth.resend). Falls back to a WhatsApp line if sending fails.

## 5 Dec 2026: cookies for everyone, agreement 2026-12-05
- **Cookies** (`consent.js`, live as `/assets/orb-consent.js` on every page and first in the `/app/` head):
  every first-time visitor in every country is asked; Meta/Whop pixels are held until "Accept all"
  (or Ad measurement switched on); Reject all is the same size; EN/FR/AR; asked again after 12 months.
  Each choice is logged without IP in `cookie_consents` via `log_cookie_consent()` (proof of consent).
  Undo: delete the 2 `/assets/orb-consent.js*` routes (the site's own old file comes back).
- **Agreement** (`agreement.js`): version 2026-12-05 (upgrades pay the difference, local currency,
  refunds after an upgrade, how you sign). `/agreement/` shows it in full; `/docs/Orbuni-Student-Service-Agreement.pdf`
  is served from `docs/` (rebuild: `node cf-overrides/tests/build-agreement-pdf.js`).
  `whop_config.agreement_version` = 2026-12-05, so checkout only accepts signatures of this version.
- **Signing**: the package checkout's first step is a signing screen (3 key points to tap, typed
  name, live signature) and still records through `accept_agreement()`. Services → Your signed agreement
  opens the signed copy (Save as PDF).

## 10 Dec 2026: Spring availability labels (ASKUNI closed programmes)
- `availability.js` (served by `orbuni-edge` at `/assets/claude/availability.js?v=a2`) runs on `/universities/<slug>/` and `/search/`.
  It reads `public.programmes.availability` (publishable key, active rows only) and marks each programme row:
  closed = "Not available for Spring · expected to open for Fall", open = small "Open for Spring" tag. Rows it cannot match
  with certainty get nothing. On university pages it adds "N of M programmes are open for the Spring intake…" under
  "Programmes and fees" and sets the "programmes" stat tile to the live count. If Supabase is unreachable it changes nothing.
  Applications to closed programmes are blocked separately by the database trigger.
- `worker-availability.js` is the piece appended to the live `orbuni-edge` script (same pattern as the other `worker-*.js`).
  Wiring in the live script: `__ORB` serves the file (`if(p==='/assets/claude/availability.js')…`), `__main` wraps its
  output as `__av(await __wa(…),u)`, and `__PPV` went `p4a` → `p4c` so cached pages refresh. No routes were added:
  the existing `myorbuni.com/*` and `www.myorbuni.com/*` routes already send these pages to `orbuni-edge`.
- Live versions: before = `23641d9a-3a25-4f55-aa63-5bec4b0f442e`; first label version `aa0259b8-200c-4f91-9936-97a02340003c`;
  current `4d8c1c16-ab0b-4dae-a82d-8aabfb4c9323`.
- **Undo (one step):** redeploy the previous version 100%:
  `POST /accounts/<account>/workers/scripts/orbuni-edge/deployments` with
  `{"strategy":"percentage","versions":[{"version_id":"23641d9a-3a25-4f55-aa63-5bec4b0f442e","percentage":100}]}`
  (or Cloudflare dashboard → Workers → orbuni-edge → Deployments → that version → Deploy). Nothing else to remove.
  Pages cached at the edge under `p4c` expire within 2 minutes.
- a3 (10 Dec 2026, live as orbuni-edge version `1569a066-eb6d-48b4-897f-b218d43088ad`, previous `b8416efb-0cc1-4d5d-a0f0-a2a5c56e3ab3`):
  university pages now also list every active programme the static page is missing (Gelisim: 55 added, new PhD tab),
  in the page's own card markup, show the database fee where it differs, and re-run tabs, counts, search and Show all.
  Identical duplicate rows are shown once. Undo: redeploy `b8416efb…` (100%).
- Note (before a3): some university pages are older than the database (e.g. Gelisim lists 137 rows, the database has 194 active
  programmes incl. new master/PhD ones); the line then says "The list below shows 137 of them."
