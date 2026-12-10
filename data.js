/* Commons static vocabulary. Organizations and events come from Supabase (see api.js). */
window.TOPICS = {
  aid:      { label: "Financial aid & scholarships", short: "Aid & scholarships", tone: "green" },
  apps:     { label: "Applications & essays",        short: "Applications",       tone: "red" },
  choosing: { label: "Choosing colleges",            short: "Choosing colleges",  tone: "blue" },
  visits:   { label: "Visits & fly-ins",             short: "Visits & fly-ins",   tone: "yellow" },
  stories:  { label: "Student stories",              short: "Student stories",    tone: "plum" }
};

window.EVENT_TYPES = ["Panel", "AMA", "Workshop", "Info session", "Q&A"];

// Community preferences are optional and private. Background questions cover first-gen and financial need.
window.STUDENT_COMMUNITIES = {
  lgbtq: "LGBTQ+",
  affinity: "Cultural & affinity",
  disability: "Disability & accessibility",
  rural: "Rural & small-town students",
  transfer: "Transfer & community college"
};

window.STUDENT_ACADEMIC_INTERESTS = {
  stem: { label: "STEM", eventTags: ["stem", "engineering"] },
  "arts-humanities": { label: "Arts & humanities", eventTags: ["arts", "humanities"] },
  law: { label: "Law", eventTags: ["law"] },
  undecided: { label: "I'm not sure yet", eventTags: ["explore-majors"] }
};

/* Event tags: the roadmap's six categories. Stage = events.audience, format = events.event_type,
   host type comes from the host organization; the other three are tag lists on each event.
   Keys must match the check constraints on public.events. */
window.EVENT_TAGS = {
  decisions:  { label: "Decision",  any: "Any decision",  hint: "What decision does this help students make?",
    options: { list: "Building a list", aid: "Cost & aid", edrd: "ED vs. RD", essays: "Essays" } },
  identities: { label: "Community", any: "Any community", hint: "Leave empty if the event is for all students.",
    options: { firstgen: "First-gen", fgli: "FGLI", ...window.STUDENT_COMMUNITIES } },
  interests:  { label: "Interest",  any: "Any interest",  hint: "Tag subjects the event covers or use Exploring majors for students deciding what to study.",
    options: { stem: "STEM", engineering: "Engineering", humanities: "Humanities", arts: "Arts", law: "Law", "explore-majors": "Exploring majors" } }
};

window.STAGES = { junior: "Juniors", senior: "Seniors" };

window.HOST_TYPES = { college: "College", nonprofit: "Nonprofit", company: "Company", studentorg: "Student org", commons: "Commons team" };
// Maps an organization's org_type to its roadmap host type.
window.hostTypeOf = (orgType) => ({ university: "college", nonprofit: "nonprofit", foundation: "nonprofit", community: "nonprofit",
  network: "studentorg", company: "company", commons: "commons" })[orgType] || "nonprofit";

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
