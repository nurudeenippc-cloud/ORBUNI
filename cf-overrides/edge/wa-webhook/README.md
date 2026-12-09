# wa-webhook (deployed copy)

Source of the live `wa-webhook` edge function (Twilio calls it for every WhatsApp message to the Orbuni number).
Saved on 9 Dec 2026 with the WhatsApp AI retrained by the owner's request: more professional, more human, better
at moving people to the next step (see "SOUND LIKE A REAL COUNSELLOR" and "SELL LIKE THE BEST COUNSELLOR" in `wa.ts`),
and the facts brought up to date (remote team, 49 partner universities, Türkiye time).

Deploy: a one-line `index.ts` that imports this folder's `index.ts` from a pinned commit on jsDelivr; Supabase bundles
it at deploy time (relative imports `./wa.ts` and `./team.ts` come from the same commit).
