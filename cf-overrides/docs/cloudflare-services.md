# Cloudflare services for myORBUNI (checked 10 Dec 2026)

Zone `myorbuni.com` is on the Free plan. Worker `orbuni-edge` serves the site.

| Service | Status | What it does for us |
|---|---|---|
| Web Analytics | On (automatic) | Page views and speed for real visitors, no cookies |
| Caching | On: cache level aggressive, Smart Tiered Cache **on** (10 Dec), edge page cache 120 s in the worker | Fewer trips to the origin; faster in Africa |
| Speed | Brotli, HTTP/3, TLS 1.3 on; Early Hints **on** and 0-RTT **on** (10 Dec) | Faster first load on slow phones |
| Images | Polish / WebP are paid (locked); the worker already serves WebP for team and group photos | Smaller photos |
| D1 | Database `orbuni` (60372464-ec64-4492-990a-82a4c0f30c2e), bound to `orbuni-edge` as `DB` | `edge_events`: every request that fails (5xx) or takes over 2.5 s; no personal data, no query strings; 30-day retention |
| Email | Resend sends (send.myorbuni.com, DKIM `resend._domainkey`); Google Workspace receives (MX); **DMARC added** (`p=none`, monitor only) | Gmail and Yahoo expect DMARC from senders |
| R2 | **Not enabled** - the owner must enable R2 in the dashboard (Cloudflare asks for a card even for the free 10 GB) | Planned: private bucket for passports, transcripts, offer letters |
| Access (Zero Trust) | **Not enabled** - the owner must pick the Free plan in Zero Trust (up to 50 users) | Planned: login in front of internal tools (staging worker) |
| Tunnel | Not needed today | We run no private server; everything is on Cloudflare, Supabase and Netlify |
