// Commons — mock data. Every organization, person, event and scholarship here is fictional.
// Demo "today" is Monday, March 15, 2027 (junior spring).

window.DEMO_TODAY = new Date(2027, 2, 15, 9, 0);

window.TOPICS = {
  aid:      { label: "Financial aid & scholarships", short: "Aid & scholarships", tone: "green" },
  apps:     { label: "Applications & essays",        short: "Applications",       tone: "red" },
  choosing: { label: "Choosing colleges",            short: "Choosing colleges",  tone: "blue" },
  visits:   { label: "Visits & fly-ins",             short: "Visits & fly-ins",   tone: "yellow" },
  stories:  { label: "Student stories",              short: "Student stories",    tone: "plum" }
};

window.EVENT_TYPES = ["Panel", "AMA", "Workshop", "Info session", "Q&A"];

// source: "commons" = run by the Commons team, "hosted" = partner hosts on Commons, "external" = promoted, links out
window.CALENDARS = [
  { id: "commons",   name: "Commons Live", kind: "Commons team", tone: "ink",
    blurb: "AMAs and workshops run by the Commons team with verified student mentors.",
    verify: "Run by Commons", followers: 4210, tier: "—" },
  { id: "hillcrest", name: "Hillcrest University Admissions", kind: "University admissions office", tone: "blue",
    blurb: "Info sessions and financial-aid panels from Hillcrest's admissions and aid offices.",
    verify: "Verified .edu domain · first event reviewed by Commons", followers: 2380, tier: "Partner (paid)" },
  { id: "meridian",  name: "Meridian Foundation", kind: "Scholarship foundation", tone: "green",
    blurb: "Home of the Meridian Scholars Award for low-income high school juniors.",
    verify: "Foundation check · registered 501(c)(3)", followers: 1960, tier: "Free" },
  { id: "brightpath", name: "Bright Path Scholars", kind: "College-access nonprofit", tone: "yellow",
    blurb: "Free college-prep program and scholarship for first-generation students.",
    verify: "Registered 501(c)(3) · org email domain", followers: 1545, tier: "Free" },
  { id: "ashford",   name: "Ashford First-Gen Network", kind: "University student group", tone: "plum",
    blurb: "First-generation students at Ashford University sharing how they got there.",
    verify: ".edu email · faculty sponsor confirmed", followers: 1102, tier: "Free" },
  { id: "northgate", name: "Northgate College Financial Aid", kind: "University aid office", tone: "red",
    blurb: "FAFSA, CSS Profile, and aid-letter help from Northgate's financial aid office.",
    verify: "Verified .edu domain", followers: 870, tier: "Partner (paid)" },
  { id: "ctaccess",  name: "CT College Access Coalition", kind: "Community program", tone: "green",
    blurb: "Statewide coalition of school counselors and access programs in Connecticut.",
    verify: ".org domain · listed in state program directory", followers: 640, tier: "Free" }
];

window.MENTORS = [
  { id: "jordan", name: "Jordan Lee", school: "Ashford University", year: "Class of 2028", major: "Economics",
    from: "Bridgeport, CT", via: "College email (@ashford.edu)", answers: 34, helpful: 212, top: true,
    bio: "First-gen, applied with fee waivers everywhere. Happy to talk aid letters and building a list." },
  { id: "priya", name: "Priya Nair", school: "Hillcrest University", year: "Class of 2029", major: "Biology",
    from: "Fresno, CA", via: "College email (@hillcrest.edu)", answers: 19, helpful: 140, top: false,
    bio: "My counselor only knew in-state schools, so I figured out the rest online. Ask me about essays." },
  { id: "marcus", name: "Marcus Hale", school: "Westbrook University", year: "Graduated 2025", major: "History",
    from: "Rural Tennessee", via: "Diploma verified", answers: 27, helpful: 188, top: true,
    bio: "Now a college-access advisor. I didn't know top schools were in reach until senior fall." },
  { id: "ana", name: "Ana Ruiz", school: "Northgate College", year: "Class of 2028", major: "Computer Science",
    from: "Hercules, CA", via: "College email (@northgate.edu)", answers: 12, helpful: 77, top: false,
    bio: "Went through a fly-in program, which is how I first saw Northgate. Ask me about visits." }
];

// Times are local ET. past events have recordings + summaries.
window.EVENTS = [
  { id: "e1", title: "How financial aid actually works at selective colleges", type: "Panel", topic: "aid",
    cal: "hillcrest", source: "hosted", start: [2027, 2, 18, 19, 0], mins: 60, recorded: true,
    hosts: ["Hillcrest Office of Financial Aid"], mentors: ["priya"], going: 312, sponsored: false,
    tags: ["fgli", "income"],
    about: "Hillcrest's aid director and two current students walk through need-based aid, what 'meets full need' means, and how to read a net price calculator. Bring questions — they're answered live and the recording stays up afterward." },
  { id: "e2", title: "Meridian Scholars Award: info session + essay walkthrough", type: "Info session", topic: "aid",
    cal: "meridian", source: "hosted", start: [2027, 2, 20, 13, 0], mins: 45, recorded: true,
    hosts: ["Meridian Foundation scholarship team"], mentors: [], going: 488, sponsored: false, scholarship: "s1",
    tags: ["income", "junior"],
    about: "Everything you need to apply for the Meridian Scholars Award before the April 30 deadline: eligibility, what reviewers look for in each essay, and how to ask for your two recommendations." },
  { id: "e3", title: "I almost crossed Ashford off my list", type: "AMA", topic: "stories",
    cal: "ashford", source: "hosted", start: [2027, 2, 19, 19, 30], mins: 60, recorded: true,
    hosts: ["Ashford First-Gen Network"], mentors: ["jordan"], going: 205, sponsored: false,
    tags: ["fgli"],
    about: "Jordan thought a selective college was out of reach. Hear how a conversation with a first-gen student changed their list, what applying with fee waivers felt like, and what they wish they had asked sooner. Bring the questions you would not ask at an admissions presentation." },
  { id: "e4", title: "Building your college list: reach, target, likely", type: "Workshop", topic: "choosing",
    cal: "commons", source: "commons", start: [2027, 2, 25, 18, 0], mins: 60, recorded: true,
    hosts: ["Commons Live"], mentors: ["marcus", "jordan"], going: 540, sponsored: false,
    tags: ["junior"],
    about: "The calibration a private counselor gives you, for free. Mentors show how they sorted their lists using the Common Data Set and net price calculators, and why 'reach' doesn't mean 'impossible'." },
  { id: "e5", title: "Ask a counselor: finding your essay story", type: "Workshop", topic: "aid",
    cal: "brightpath", source: "hosted", start: [2027, 2, 30, 17, 0], mins: 50, recorded: true,
    hosts: ["Bright Path Scholars"], mentors: [], going: 176, sponsored: false,
    tags: ["fgli", "junior"],
    about: "A college-access counselor helps you find meaningful stories in work, family responsibilities, and everyday life. Leave with a few essay ideas and a clearer sense of what you want a reader to understand about you." },
  { id: "e6", title: "Fly-in programs 101: free campus visits for seniors", type: "Info session", topic: "visits",
    cal: "northgate", source: "external", start: [2027, 3, 6, 19, 0], mins: 45, recorded: false,
    hosts: ["Northgate College Admissions"], mentors: ["ana"], going: 98, sponsored: false,
    externalUrl: "northgate.example.edu/flyin",
    tags: ["fgli", "income"],
    about: "Many selective colleges pay for low-income students to visit in the fall. Learn which programs exist, when applications open (most close in summer), and what to write." },
  { id: "e7", title: "My first essay sounded like someone else", type: "Workshop", topic: "stories",
    cal: "commons", source: "commons", start: [2027, 3, 10, 13, 0], mins: 60, recorded: true,
    hosts: ["Commons Live"], mentors: ["priya", "marcus"], going: 421, sponsored: true, sponsor: "Notewise",
    tags: ["junior", "senior"],
    about: "Priya shares how she stopped writing what she thought colleges wanted to hear and found a story in her everyday life. A college-access advisor helps students turn that reflection into an essay starting point. Personal experience, not an admissions formula. A labeled sponsor segment is reserved for the final five minutes." },
  { id: "e8", title: "Net price vs. sticker price: reading an aid letter", type: "Q&A", topic: "aid",
    cal: "ctaccess", source: "external", start: [2027, 3, 15, 18, 30], mins: 45, recorded: false,
    hosts: ["CT College Access Coalition"], mentors: [], going: 64, sponsored: false, scholarship: "s3",
    externalUrl: "ctaccess.example.org/events",
    tags: ["income", "ct"],
    about: "Counselors from across Connecticut decode real (anonymized) aid letters and explain the CT Access First-Gen Award." },
  { id: "e9", title: "Hillcrest virtual info session for juniors", type: "Info session", topic: "choosing",
    cal: "hillcrest", source: "hosted", start: [2027, 3, 22, 19, 0], mins: 45, recorded: true,
    hosts: ["Hillcrest University Admissions"], mentors: [], going: 260, sponsored: false,
    tags: ["junior"],
    about: "Academics, campus life, and admissions at Hillcrest, with time for questions from current students." },
  { id: "e10", title: "What I wish I had asked before senior fall", type: "AMA", topic: "apps",
    cal: "commons", source: "commons", start: [2027, 4, 4, 19, 0], mins: 60, recorded: true,
    hosts: ["Commons Live"], mentors: ["jordan", "ana"], going: 133, sponsored: false,
    tags: ["junior"],
    about: "Jordan and Ana compare the parts they put off: asking a teacher for a recommendation, talking about cost at home, and finding someone to read a first draft. Hear their missteps and ask what they would do differently." },

  // Past (recordings)
  { id: "p1", title: "FAFSA & CSS Profile for first-timers", type: "Workshop", topic: "aid",
    cal: "northgate", source: "hosted", start: [2027, 2, 4, 18, 0], mins: 60, recorded: true, past: true,
    hosts: ["Northgate College Financial Aid"], mentors: ["ana"], going: 702, views: 1840, sponsored: false,
    tags: ["income", "fgli"],
    about: "A screen-share walkthrough of both forms, start to finish.",
    summary: ["The FAFSA is used by nearly every college; the CSS Profile is required by about 200 mostly private colleges.",
      "Have your family's tax return handy; both forms pull from the prior-prior year.",
      "If your parents are separated, check each school's policy on the noncustodial parent profile.",
      "Fee waivers for the CSS Profile are automatic for many low-income families."] },
  { id: "p2", title: "Meridian Scholars: past winners panel", type: "Panel", topic: "aid",
    cal: "meridian", source: "hosted", start: [2027, 1, 25, 19, 0], mins: 50, recorded: true, past: true,
    hosts: ["Meridian Foundation"], mentors: [], going: 390, views: 1210, sponsored: false, scholarship: "s1",
    tags: ["income"],
    about: "Three past Meridian Scholars talk about their essays and how the award changed their college list.",
    summary: ["Winners wrote about specific moments, not their whole life story.",
      "Ask recommenders at least four weeks before the deadline and give them a short brag sheet.",
      "The award is renewable, which made several winners apply to schools they had ruled out on cost."] },
  { id: "p3", title: "What 'holistic review' means now", type: "Panel", topic: "choosing",
    cal: "hillcrest", source: "hosted", start: [2027, 2, 10, 19, 0], mins: 60, recorded: true, past: true,
    hosts: ["Hillcrest University Admissions"], mentors: ["priya"], going: 455, views: 980, sponsored: false,
    tags: ["fgli"],
    about: "Admissions staff explain how context — your school, your responsibilities, your opportunities — shapes review.",
    summary: ["Readers compare you to what was available at your school, not to applicants everywhere.",
      "The additional-information section is the place for family responsibilities and work hours.",
      "Counselor letters carry extra weight when the school profile is thin; give your counselor context."] },
  { id: "p4", title: "From rural Tennessee to Westbrook: student stories", type: "AMA", topic: "stories",
    cal: "commons", source: "commons", start: [2027, 1, 18, 19, 0], mins: 60, recorded: true, past: true,
    hosts: ["Commons Live"], mentors: ["marcus"], going: 280, views: 760, sponsored: false,
    tags: ["fgli", "rural"],
    about: "Marcus on finding out late that selective colleges were in reach, and what he'd do differently.",
    summary: ["Start the college list in junior spring; senior fall feels rushed.",
      "Look up each school's Common Data Set to see real admit rates and aid.",
      "Online forums made Marcus feel behind — mentors helped him see his context counted."] },
  { id: "p5", title: "Bright Path info night: is the program right for you?", type: "Info session", topic: "aid",
    cal: "brightpath", source: "hosted", start: [2027, 2, 2, 18, 30], mins: 40, recorded: true, past: true, noRecordingYet: true,
    hosts: ["Bright Path Scholars"], mentors: [], going: 214, views: 0, sponsored: false, scholarship: "s2",
    tags: ["fgli", "junior"],
    about: "Program staff and two alumni explain what the Bright Path summer looks like and who should apply.",
    summary: [] }
];

window.SCHOLARSHIPS = [
  { id: "s1", name: "Meridian Scholars Award", cal: "meridian", award: "$10,000 / year, renewable",
    deadline: [2027, 3, 30], grade: "Current juniors", eligibility: ["Household income under $65,000 or Pell-eligible", "3.3+ unweighted GPA", "U.S. citizen or permanent resident"],
    tags: ["income", "junior"],
    essays: [{ prompt: "Tell us about a moment that changed how you see your future.", limit: "650 words" },
             { prompt: "What do you hope to study, and why does it matter to you?", limit: "250 words" }],
    recs: [{ who: "Teacher (11th grade core subject)", n: 1 }, { who: "School counselor", n: 1 }],
    docs: ["Unofficial transcript", "Income verification (FAFSA Submission Summary or tax return)"],
    url: "meridian.example.org/apply", applicants: "about 4,000 applicants, 60 awards" },
  { id: "s2", name: "Bright Path College Prep Scholarship", cal: "brightpath", award: "Free summer prep program + $2,000",
    deadline: [2027, 3, 14], grade: "Current juniors", eligibility: ["First-generation college student or low-income", "Attends a U.S. public high school"],
    tags: ["fgli", "junior"],
    essays: [{ prompt: "Who in your community has shaped you?", limit: "300 words" },
             { prompt: "Describe a challenge you worked through on your own.", limit: "200 words" },
             { prompt: "What would you do with a summer of support?", limit: "150 words" }],
    recs: [{ who: "Teacher", n: 1 }],
    docs: ["Unofficial transcript", "PSAT or SAT score (optional)"],
    url: "brightpath.example.org/scholarship", applicants: "about 1,200 applicants, 150 awards" },
  { id: "s3", name: "CT Access First-Gen Award", cal: "ctaccess", award: "$2,500 one-time",
    deadline: [2027, 4, 15], grade: "Juniors and seniors", eligibility: ["Connecticut resident", "First-generation college student"],
    tags: ["fgli", "ct"],
    essays: [{ prompt: "What does being the first in your family to go to college mean to you?", limit: "500 words" }],
    recs: [{ who: "Any teacher, counselor, or community leader", n: 1 }],
    docs: ["Proof of Connecticut residency"],
    url: "ctaccess.example.org/award", applicants: "about 600 applicants, 40 awards" },
  { id: "s4", name: "Ashford Alumni Book & Tech Grant", cal: "ashford", award: "$1,500 for a laptop and books",
    deadline: [2027, 5, 1], grade: "Juniors and seniors", eligibility: ["First-generation college student", "Planning to apply to a four-year college"],
    tags: ["fgli"],
    essays: [{ prompt: "How would reliable technology change your senior year?", limit: "300 words" }],
    recs: [],
    docs: ["Unofficial transcript"],
    url: "ashford.example.edu/grant", applicants: "about 900 applicants, 100 awards" },
  { id: "s5", name: "Notewise Future Scholars", cal: "commons", award: "$1,000", sponsoredBy: "Notewise",
    deadline: [2027, 4, 31], grade: "Current juniors", eligibility: ["Any U.S. high school junior"],
    tags: ["junior"],
    essays: [{ prompt: "Describe how you organize your hardest week.", limit: "250 words" }],
    recs: [],
    docs: [],
    url: "notewise.example.com/scholars", applicants: "new this year" }
];

window.QA = [
  { id: "q1", topic: "aid", q: "My parents are separated. Do I need both of them for the CSS Profile?",
    asker: "Junior · Ohio", mentor: "jordan", when: "Mar 9", helpful: 48,
    a: "Depends on the school. Many CSS Profile schools ask for a noncustodial parent profile, but most also have a waiver process if that parent isn't in contact. Check each school's aid page for 'noncustodial waiver' and email the aid office early — they're used to this question." },
  { id: "q2", topic: "choosing", q: "How do I know if a school is a 'reach' for me if my school doesn't send many kids there?",
    asker: "Junior · Texas", mentor: "marcus", when: "Mar 7", helpful: 61,
    a: "Look up the school's Common Data Set (search the school name + 'Common Data Set'). Section C shows the middle 50% of scores and GPAs for admitted students. If you're inside that range, it's a target-ish reach, not impossible. Also check whether they practice need-blind admission." },
  { id: "q3", topic: "apps", q: "Is it okay to write about working to help my family instead of a club?",
    asker: "Senior · California", mentor: "priya", when: "Mar 3", helpful: 74,
    a: "Yes — and readers value it. Family responsibilities and jobs show maturity and time management. You can also list them in the activities section, and use 'additional information' to explain hours." },
  { id: "q4", topic: "visits", q: "Do fly-in programs count against me if I can't go?",
    asker: "Junior · Georgia", mentor: "ana", when: "Feb 27", helpful: 22,
    a: "No. Fly-ins are a way for schools to meet you, not a requirement. If you get in and can't attend, just let them know. Many also offer a virtual version." },
  { id: "q5", topic: "aid", q: "Are outside scholarships worth it if a college already meets full need?",
    asker: "Senior · New York", mentor: "jordan", when: "Feb 20", helpful: 39,
    a: "Sometimes. Some colleges reduce your loans or work-study first when you bring in outside money, which is great; others reduce grants. Ask the aid office about their 'outside scholarship policy' before you spend weeks on applications." }
];

window.MY_QUESTIONS = [
  { id: "mq1", topic: "aid", q: "Can I use a fee waiver for both the SAT and the Common App?", status: "answered", answer: "q1x",
    a: "Yes. An SAT fee waiver also qualifies you for Common App fee waivers and many college application fee waivers. Mention it on the Common App's fee-waiver question.", mentor: "ana" },
  { id: "mq2", topic: "choosing", q: "What do colleges mean by 'demonstrated interest'?", status: "review" }
];

window.MENTOR_QUEUE = [
  { id: "mx1", topic: "apps", q: "How many supplemental essays is too many to take on at once?", asker: "Senior · Illinois", age: "2h" },
  { id: "mx2", topic: "aid", q: "What's the difference between a grant and a merit scholarship?", asker: "Junior · Arizona", age: "5h" },
  { id: "mx3", topic: "choosing", q: "Should I apply Early Decision if I need to compare aid offers?", asker: "Junior · Connecticut", age: "1d" },
  { id: "mx4", topic: "stories", q: "Did you feel like you belonged freshman year? I'm worried about [personal info removed].", asker: "Junior · Michigan", age: "1d", flagged: true },
  { id: "mx5", topic: "visits", q: "Are virtual info sessions tracked as interest?", asker: "Junior · Florida", age: "2d" }
];

window.STUDENT = {
  name: "Maya", fullName: "Maya Torres", grade: "Junior", school: "Riverside High School", city: "Hartford, CT",
  tags: ["fgli", "income", "junior", "ct"], topics: ["aid", "choosing", "apps"],
  following: ["hillcrest", "meridian", "ashford"], verified: false
};

window.ORG = { cal: "brightpath", contact: "Dana Whitfield", email: "dana@brightpath.example.org" };

// Host-provided resources: fictional examples, with official-site handoffs.
window.RESOURCES = [
  {id:"cultural", kind:"Cultural center", name:"Find your community at Hillcrest", cal:"hillcrest", event:"e9", tags:["fgli"],
   summary:"Meet the cultural centers and first-generation community before you apply.",
   about:"Hillcrest's cultural centers host student-led conversations, community gatherings, and peer support. Prospective students can explore each center and bring questions to the admissions info session.",
   audience:"Prospective students exploring belonging and campus life", availability:"Explore anytime · no application needed", action:"Explore cultural centers", url:"hillcrest.example.edu/cultural-centers",
   details:["Browse cultural and identity-based student communities.","Learn about first-generation student support.","Ask current students about their experience at the linked info session."]},
  {id:"guidance", kind:"Guidance program", name:"Bright Path application circles", cal:"brightpath", event:"e5", tags:["fgli","junior"],
   summary:"Free, counselor-led group sessions for first-generation college applicants.",
   about:"Work through college lists, essay ideas, and application questions with a counselor and a small group of peers. Start with an open workshop, then learn about joining a circle on the program's site.",
   audience:"First-generation juniors preparing for senior-year applications", availability:"Free · interest form open", action:"Visit program site", url:"brightpath.example.org/application-circles",
   details:["Moderated group guidance; no private adult–student messaging.","Bring questions about college lists, costs, and essay ideas.","Check meeting times and participation details with the program."]}
];
