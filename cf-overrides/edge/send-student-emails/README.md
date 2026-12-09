# send-student-emails (deployed copy)

Source of the live `send-student-emails` edge function, saved on 9 Dec 2026 so it can be redeployed by URL
(the function is too large to paste into a deploy call). Change: the "WhatsApp us" link now uses the new
number +1 443 702 5942 and the footer says "© 2026 myORBUNI" (gold italic "my"; no location line). Everything else is unchanged.

Deploy: a one-line `index.ts` that imports this folder's `index.ts` from a pinned commit on jsDelivr;
Supabase bundles it at deploy time, so the live function does not depend on GitHub afterwards.
