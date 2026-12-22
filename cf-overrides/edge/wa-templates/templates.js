// The WhatsApp templates (6 Dec 2026, new number +1 443 702 5942). Every entry must pass lint.js: the automated checks
// fail if one does not, and the wa-templates function refuses to submit it. Keep the same keys and variables: the
// senders (wa-followups, send-alerts, wa-send) rely on them. {{1}} is the person's first name, except in
// orbuni_staff_alert / orbuni_team_alert_v2 (sent to the team).
const PORTAL = "https://myorbuni.com/app/";

export const TEMPLATES = [
  { key: "orbuni_welcome", category: "UTILITY",
    body: "Hello {{1}}, thank you for contacting Orbuni. We help international students apply to universities in Türkiye, Northern Cyprus and Germany. Reply to this message with your question and our team will help you." },
  // sent once to registered students and recent WhatsApp contacts, so they save the new number (wa-followups "newnumber")
  { key: "orbuni_new_number", category: "UTILITY",
    body: "Hello {{1}}, this is Orbuni. This is our new WhatsApp number for your application updates and messages from your counsellor. Please save it, and reply here any time if you need help." },
  { key: "orbuni_team_reply", category: "UTILITY",
    body: "Hello {{1}}, this is the Orbuni team following up on your message. Reply here and we will continue where we left off." },
  { key: "orbuni_application_update", category: "UTILITY",
    body: "Hello {{1}},\n\nThere is an update on your application.\n\n*{{2}}*\n{{3}}\n\nYour counsellor is following your file. Tap the button below to see the details.",
    vars: { "1": "Aisha", "2": "Istinye University: offer received", "3": "Your offer letter is ready in your portal." },
    link: { title: "Open my portal", url: PORTAL } },
  { key: "orbuni_partner_update", category: "UTILITY",
    body: "Hello {{1}},\n\nThere is an update on one of your students.\n\n*{{2}}*\n{{3}}\n\nTap the button below to open the full file.",
    vars: { "1": "Lagos Study Hub", "2": "Aisha Bello: offer received", "3": "Istinye University sent the offer letter." },
    link: { title: "Open partner portal", url: PORTAL } },
  // 22 Dec 2026: ID check, withdrawals and disputes for partners (wa-followups "partner_note"; the text comes from partner_notes)
  { key: "orbuni_partner_account", category: "UTILITY",
    body: "Hello {{1}}, there is an update on your myORBUNI partner account.\n\n*{{2}}*\n{{3}}\n\nTap the button below to open your partner portal, or reply here if you need help.",
    vars: { "1": "Amina", "2": "Your identity is verified", "3": "Your identity check is complete. Your wallet is fully open in your partner portal." },
    link: { title: "Open partner portal", url: PORTAL } },
  // sent once when the owner approves a partner agency (18 Dec 2026)
  { key: "orbuni_partner_approved", category: "UTILITY",
    body: "Hello {{1}},\n\nGood news: your myORBUNI partner application is approved. We have emailed your sign-in details to the address you applied with.\n\nOpen your partner portal, take the 1-minute tour, and reply here if you have any questions.",
    link: { title: "Open partner portal", url: PORTAL } },
  // sent once to partners and the team (18 Dec 2026): add the portal to the home screen
  { key: "orbuni_app_tip", category: "UTILITY",
    body: "Hello {{1}}, a quick tip from myORBUNI: add your portal to your phone's home screen so updates and messages reach you straight away. Open the button below, then on iPhone tap Share and Add to Home Screen, or on Android tap the menu and Install app.",
    link: { title: "Open my portal", url: PORTAL } },
  { key: "orbuni_documents_needed", category: "UTILITY",
    body: "Hello {{1}}, your Orbuni application is waiting for one or more documents. Please upload them in your Orbuni portal under Documents so we can send your file to the university. Reply here if you need help." },
  { key: "orbuni_documents_needed_btn", category: "UTILITY",
    body: "Hello {{1}}, your Orbuni application is waiting for one or more documents. Please upload them under Documents so we can send your file to the university.",
    link: { title: "Upload documents", url: PORTAL } },
  { key: "orbuni_offer_ready", category: "UTILITY",
    body: "Hello {{1}}, there is an update on your university application. Please open your Orbuni portal to see it, and reply here if you have any questions." },
  { key: "orbuni_offer_ready_btn", category: "UTILITY",
    body: "Hello {{1}}, there is an update on your university application. Tap the button below to see it, and reply here if you have any questions.",
    link: { title: "See the update", url: PORTAL } },
  { key: "orbuni_payment_received", category: "UTILITY",
    body: "Hello {{1}}, thank you. We have received your payment of {{2}} for {{3}}. Your receipt has been sent to your email and is also in your Orbuni portal.",
    vars: { "1": "Aisha", "2": "USD 250.00", "3": "the Standard package" } },
  { key: "orbuni_checkin_btn", category: "MARKETING",
    body: "Hello {{1}}, this is Orbuni. Are you still planning to study abroad? Choose an option below and we will help with your next step.",
    quick: [{ title: "Yes, still planning", id: "YES" }, { title: "Maybe later", id: "LATER" }, { title: "Stop messages", id: "STOP" }] },
  { key: "orbuni_quiz_followup_btn", category: "MARKETING",
    body: "Hello {{1}}, thank you for completing the Orbuni study assessment. Would you like a counsellor to help you choose a university?",
    quick: [{ title: "Yes, help me", id: "YES" }, { title: "Not now", id: "LATER" }, { title: "Stop messages", id: "STOP" }] },
  { key: "orbuni_team_alert_v2", category: "UTILITY",
    body: "*Orbuni team alert*\n\n*{{1}}*\n{{2}}\n\nWho it is about: {{3}}\nWhat to do next: {{4}}\n\nThis alert was sent automatically by the Orbuni system to the Orbuni team.",
    vars: { "1": "A WhatsApp chat needs a reply", "2": "A student asked about their application.", "3": "Aisha Bello", "4": "Reply in the WhatsApp inbox" },
    link: { title: "Open team portal", url: PORTAL } },
  { key: "orbuni_staff_alert", category: "UTILITY",
    body: "Orbuni team alert: {{1}}. Details: {{2}}. Please open the Orbuni portal to follow up.",
    vars: { "1": "Call booked with Aisha Bello", "2": "Monday 14:00 Türkiye time" } },
];
