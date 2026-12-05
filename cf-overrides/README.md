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
