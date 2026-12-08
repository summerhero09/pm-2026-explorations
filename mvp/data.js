/* Commons static vocabulary. Organizations and events come from Supabase (see api.js). */
window.TOPICS = {
  aid:      { label: "Financial aid & scholarships", short: "Aid & scholarships", tone: "green" },
  apps:     { label: "Applications & essays",        short: "Applications",       tone: "red" },
  choosing: { label: "Choosing colleges",            short: "Choosing colleges",  tone: "blue" },
  visits:   { label: "Visits & fly-ins",             short: "Visits & fly-ins",   tone: "yellow" },
  stories:  { label: "Student stories",              short: "Student stories",    tone: "plum" }
};

window.EVENT_TYPES = ["Panel", "AMA", "Workshop", "Info session", "Q&A"];

// source: "commons" = run by the Commons team, "hosted" = partner hosts on Commons, "external" = promoted, links out
