This markdown file is human-made (@jellyboston) and consists of a definition of host types and some scraped examples.

**MVP goal:** Find at least one event for each external host. Use seven university hosts, seven foundation hosts, and five each for nonprofit, network, and community. Use one Commons host and write five fictional Commons event concepts. The baseline is 30 organizations and 34 events. Counts in the host subsections take precedence.

# Definitions
| Host type | When to use it | Example |
|---|---|---|
| university | A college or one of its official offices runs the event. This includes admissions, financial aid, and campus outreach. | Yale Undergraduate Admissions running a virtual info session. Yale virtual events |
| nonprofit | A college-access organization runs advising, application support, or workshops as part of its broader mission. | QuestBridge running an application webinar or Q&A. QuestBridge events |
| foundation | A scholarship or grant organization runs outreach about an award it administers. | A Jack Kent Cooke Foundation session explaining its College Scholarship application. Cooke Foundation scholarships |
| network | A named student group, alumni network, or campus affinity group runs the event. | A first-gen student association hosting a student panel, or Yale’s Asian American Cultural Center hosting a prospective-student session in its own name. Yale cultural center |
| community | A local library, youth center, or community program runs college-readiness programming. | A public library’s college application workshop. Port Washington Public Library example |
| commons | The Commons team organizes the event. | A Commons-run application workshop with invited speakers. |

# Scraping
**Instructions for agent**
When scraping for hosts, ensure there is at least one host from each of the common 5-region breakdowns as follows: 
* Northeast & Midwest: Generally mirror the corresponding Census Bureau regions.
* Southeast & Southwest: The South is frequently re-divided, separating the Southeast from the Southwest (AZ, NM, OK, TX).
* West: Encompasses the remaining Mountain and Pacific states.

Criteria for choosing hosts:
1. Ensure that they are going to have, or have had, some sort of event in any of the event topic fields or event format fields (see the `Commons FEAT-001 — Organization & Event Collection` for these specifically)
2. For any of my manual recommended hosts, if they do not have an event, then skip it and scrape a different host that mentions criteria #1
3. The only host type that does not need scraping is the events for Commons. Follow the agent instructions in that section

Each host sub-section has agent instructions that list callouts for scraping as well. Refer to these in the scope and apply their constraints in the context of each section.

### Event eligibility

* Collect both upcoming and past free online events that fit the Commons topics and formats and serve a relevant student audience. A hybrid event qualifies if students could attend remotely. Keep in-person-only, paid, or otherwise out-of-scope examples marked `Exclude`.
* For a past event, verify the original listing and date. A closed registration link is expected. Capture a public recording or official recap when available, and flag any unknown details in Review notes.
* Fill Geographic relevance for every event row, including excluded examples and Commons concepts. Start with stated eligibility, audience, or the program's documented service area. Use the host's location as a research lead. If the event is broadly applicable and the evidence supports no local focus, use `Nationwide`. Record the source or rationale under Tag or location evidence.
* Have a sub-agent independently verify every row marked `Needs review` against official sources. Use `Ready` when the relevant checks are resolved, retain `Needs review` for unresolved details, and record the outcome and source in Review notes or Verification notes. Keep fictional Commons concepts clearly labeled and in review until the team confirms a real event.

## University
Instructions for agent: host count is SEVEN. you can bring top universities like Yale and Stanford, but the real market are the mid-tier selective schools that "hustle harder" to recruit high-achieving students. As such, pull in universities and their events from around the US that are not only ivy leagues. Do Yale and Stanford and then five regional schools.

**Example Universities to Explore**
1. Yale University => regional "student forums" by zone (West coast student forum)
2. CSU East Bay

## Nonprofit
1. QuestBridge => QuestBridge events

## Foundation
Instructions for agent: host count is SEVEN. While you should explore #1 and #2 as national scholarships, explore
1. Jack Kent Cooke Foundation => College Scholarship application session
2. Amazon Future Engineer => Amazon Future Engineer virtual event
3. Banatao Scholarship => Banatao Scholarship virtual event forum

## Network
Instructions for agent: for network hosts, scrape from public events
1. Yale cultural center

## Community
1. Port Washington Public Library -- college application workshop

## Commons
Instructions for agent: generate five events for Commons that align with our product based on the following notes we obtained from an admissions officer giving feedback on our product. Note that all of the details might not be relevant:
```
- John’s read: right instinct to focus on connection over application-building advice
  - Application-building space already crowded and well-served
  - Highly selective schools (Yale, Harvard, Stanford) unlikely to need the platform
  - Real market: mid-tier selective schools that “hustle harder” to recruit high-achieving students
- QuestBridge already serves the top slice; gap is students who don’t match but also don’t pivot to realistic targets
  - Platform could be the ecosystem where those students meet those schools
* - Key design principle: help students see themselves in someone on the panel
  - Generic sessions risk feeling polarizing to students from very different backgrounds
  - Hyper-specific geo or topic splits can backfire if the represented perspectives are too narrow
  - Goal: make an inaccessible institution feel personal
- Trust and credibility: Yale only uses full-time/part-time office staff for events, rarely alums or third-party vendors
  - Less selective schools routinely partner with third-party vendors just to get in the room
  - This is the partnership opportunity for the platform

### Key Misconceptions Among Under-Resourced Students

- Affordability: students still assume Yale is financially out of reach
  - Yale is part of ~11 schools that offer full need-based aid; this message isn’t getting through
- Admissions is deeply contextual, not a head-to-head competition
  - A student working 40 hrs/week on a farm is as compelling as one doing independent research
  - Babysitting siblings and working at McDonald’s can outweigh being editor-in-chief of the school paper
  - Low-income students’ different life context is a superpower, not a deficit
- TikTok/social media narratives (e.g. “Harvard Honey”) reinforce the misconception that prestige = spending money on credentials
- Takeaway for MVP: help students surface and articulate their unique context rather than chasing a standard profile
```
