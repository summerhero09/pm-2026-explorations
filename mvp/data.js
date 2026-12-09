/* Commons static vocabulary. Organizations and events come from Supabase (see api.js). */
window.TOPICS = {
  aid:      { label: "Financial aid & scholarships", short: "Aid & scholarships", tone: "green" },
  apps:     { label: "Applications & essays",        short: "Applications",       tone: "red" },
  choosing: { label: "Choosing colleges",            short: "Choosing colleges",  tone: "blue" },
  visits:   { label: "Visits & fly-ins",             short: "Visits & fly-ins",   tone: "yellow" },
  stories:  { label: "Student stories",              short: "Student stories",    tone: "plum" }
};

window.EVENT_TYPES = ["Panel", "AMA", "Workshop", "Info session", "Q&A"];

window.US_STATES = [
  "Alabama", "Alaska", "Arizona", "Arkansas", "California", "Colorado",
  "Connecticut", "Delaware", "Florida", "Georgia", "Hawaii", "Idaho",
  "Illinois", "Indiana", "Iowa", "Kansas", "Kentucky", "Louisiana",
  "Maine", "Maryland", "Massachusetts", "Michigan", "Minnesota", "Mississippi",
  "Missouri", "Montana", "Nebraska", "Nevada", "New Hampshire", "New Jersey",
  "New Mexico", "New York", "North Carolina", "North Dakota", "Ohio", "Oklahoma",
  "Oregon", "Pennsylvania", "Rhode Island", "South Carolina", "South Dakota",
  "Tennessee", "Texas", "Utah", "Vermont", "Virginia", "Washington",
  "West Virginia", "Wisconsin", "Wyoming"
];

// source: "commons" = run by the Commons team, "hosted" = partner hosts on Commons, "external" = promoted, links out
