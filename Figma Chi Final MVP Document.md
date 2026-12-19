App Link: [https\://pm-2026-explorations.vercel.app/](https://pm-2026-explorations.vercel.app/)

1. **Problem Space**

1. Target Customer

Our target customer is a high-intent, low-resourced U.S. high school student applying to selective four-year colleges, specifically from spring junior year through fall senior year. We exclude recruited athletes, who follow a separate pipeline. We estimate the size of this group by filtering from all student applicants:

| User Segment | Indicator | Student Population (Annually) | Source |
| :---- | :---- | :---- | :---- |
| All Applicants | First-year Common App Applicants | 1,527,328 | Common Application (2025-2026) |
| Low-Resource(best proxy) | Fee-waiver-eligible applicants | 533,013 | Common Application (March 1, 2026\) |
| Secondary Indicators | First-Generation Applicants | 547,133 | Common Application(2025-2026) |
| High-Intent \+ Low-Resource | Low-income students taking at least one AP exam | 845,000; \~210,000 per class | College Board (2025) |
| Our Estimate | High-Intent, Under-Resourced Applicants | 300,000 \- 530,000 |  |

No dataset measures intent and resources together, so we bound the segment. Fee-waiver eligibility gives an upper bound of about 530,000 applicants. Low-income AP test-takers who are juniors or seniors (assuming exams are spread evenly across grades) give a lower bound of about 300,000. First-gen overlap, so we do not add them.

We classify students along two dimensions: intent and resources (see figure). 

Our target is the bottom-right quadrant: driven but under-supported. We interviewed nine current and former high school students in this user segment, and two high school students in the high-achieving, high-resourced segment for comparison. We also spoke with a Yale admissions officer, a college consulting startup, and two Yale cultural centers about how they reach students.

At scale, these students show up through observable signals: fee waivers for the SAT, ACT, Common App, or AP exams; free or reduced-price lunch eligibility; and participation in programs such as EAOP, MESA, QuestBridge, Matriculate, and Yale REACH.

2. User Interviews

We initially assumed students couldn't find information. Early interviewees wanted one database of every college and scholarship. Matthew, a junior from Buffalo, wished "for everything to be consolidated in one place." Later interviews showed the opposite: every student could already find information through AI and social media. What they could not do was digest it without mentorship and trust. Four patterns stood out:

| Insight | Quotes |
| :---- | :---- |
| 1\. Students learned through their circle. Mentors, older siblings, or parents help find opportunities and instill trust. | Jaiden, a first-generation senior, nearly missed the Gates Scholarship deadline: "\[It\] was found by my grandmother." Amaris, a first-generation Duke graduate, "heard about opportunities secondhand, from classmates whose parents were professors."  Reese, a high-resource senior from Palo Alto, said his consultant was "most useful for knowing realistic reach vs. target schools." Our target customers have no one like a consultant to make these judgments for them. |
| 2\. Counselors are stretched thin and can lack knowledge. | Young In, from New Haven, CT, described over 250 students per counselor.  Lyrik, from Hercules, CA, said counselors are "primarily familiar with the UC and CSU systems," though her top choice was USC.  Seth, from rural Tennessee, had a counselor who knew only nearby schools: "Counselor deferred entirely to me once she saw my list." |
| 3\. Without a trusted person, students cannot tell what is real, what is possible, or what is relevant. | Seth relied on Reddit’s r/ApplyingToCollege, with "no way to verify info." Jessie, from New Haven, CT, and now at Harvard, sees low-income mentees avoid selective colleges, not realizing colleges weigh each applicant's context.  A Yale admissions officer named unaffordability of top-tier schools the biggest myth low-income students and families believe.  Anisha, from Buffalo, NY, doesn't "know if \[scholarships\] are legitimate." Jaiden's grandmother's AI research "often finds inaccurate information." |
| 4\. Students want a person, not more information. | Jessie named mentorship as the most helpful part of their process.  Amaris put it most directly: "Human connection is key."  A Yale admissions officer sees the same pattern: one-to-many formats succeed because students respond when a credible voice explains the process. |

3. The Problem

Through our interviews, we have determined that our target customer faces **a decision-and-trust problem**, not a search problem. High-intent, under-resourced students must make decisions without trusted, human guidance. The information they need already exists online. What they lack is a credible person to help them interpret it: which colleges are realistic, what a college will actually cost them, and which programs and advice are legitimate.

4. Goals and Success Metrics 

Students in our segment will make application decisions with credible guidance, so more students apply to colleges and access programs they would otherwise have missed. We will judge this on a pilot cohort of juniors from spring 2027 through the 2027–28 application cycle, measured against what each student reports at intake.

* We will ask pilot students to name one decision they changed and who helped. Success is a specific college or program and a credible person behind it, named without prompting.

* We will track how often students get an answer from a credible person and how many questions go unanswered.

| Goal | Measure | Baseline | Target |
| :---- | :---- | :---- | :---- |
| 1\. Better college lists | Share of pilot students who apply to at least one selective college that was not on their intake list | Each student’s intake list  | 50% of pilot students |
| 2\. Access to programs | Share of eligible pilot students who apply to at least 1 college-access program (e.g., QuestBridge, Matriculate) they did not know about at intake | Intake Survey | 40% of eligible students |
| 3\. Cost Contexts | Share of pilot students who can estimate their net price at one selective college on their list within \$5,000 of its net price calculator | Intake Survey | 70% of pilot students |
| 4\. Trusted person to ask  | Share of pilot students who name someone who has been through selective admissions as a source they rely on | Intake Survey | 75% of pilot students |
| 5\. Long-Term Outcomes | Share of pilot students enrolling at a selective college, compared with seniors from the same schools the year before | Prior-year seniors at pilot school | \+20% percentage points vs. prior year |

5. Opportunity Space

Solving this problem is worth **\$1.1–4.2 billion a year** to students in our segment, measured as the guidance (eg., private tutoring, consultants) their high-resource peers buy. It is also worth up **to \$8–11 billion** in financial aid for each class of our target students who never apply to selective colleges. 

*Value to students:*

High-resource students receive guidance from private consultants. In 2025, consultants' lowest-priced packages averaged \$3,763/year, and their highest-priced packages averaged \$7,886 ([IE](https://akilbello.com/wp-content/uploads/2025/08/2025-pricing-survey-results-1.pdf)C). Looking at the value of the guidance, we estimate:

* Low: 300,000 high-achieving, low resourced students × \$3,763 \= \$1.1 billion a year

* High: 530,000 high-achieving, low resourced students × \$7,886 \= \$4.2 billion a year

Each year, 25,000–35,000 low-income seniors have the grades and scores for selective colleges but never apply to one ([Brookings](https://www.brookings.edu/articles/the-missing-one-offs-the-hidden-supply-of-high-achieving-low-income-students/)). Many of those colleges would have cost them less than their local options. A full four-year QuestBridge scholarship is worth over \$325,000 per student ([QuestBridge](https://www.questbridge.org/apply-to-college/programs/national-college-match)).

* 25,000–35,000 students × \$325,000 \= \$8.1–11.4 billion in aid per class

This is an upper bound because these students will likely receive some aid wherever they enroll.

*Value to organizations:*

Colleges and access programs struggle to reach these students and pay to try. Private colleges spend a median of **\$2,795** in recruiting per enrolled student ([RNL](https://www.ruffalonl.com/papers-research-higher-education-fundraising/cost-of-recruiting-undergraduate-student-report/)), and a single NACAC virtual fair session costs \$550–600. Organizations already pay for direct reach to missed students. A Yale admissions officer echoed this: many colleges still seek greater reach. 

On our platform, students would never pay; organizations do. Our working model has two revenue streams.

* Organizations reach students: Colleges, programs, and nonprofits host for free. After a free first year, colleges can upgrade to a \$2,000/year plan on our platform for reporting across events (see Economics and Lifetime Value); we assume a 30% upgrade. Companies (eg., summer programs, study apps) pay for the upgraded plan from day one, with no free year. One additional enrolled student, at \$2,795 in recruiting cost, covers a college's \$2,000 plan more than once. Nonprofits and student groups stay free because their content makes the platform worth visiting.

* Labeled sponsorships: Admissions offices, scholarship funders, and education companies pay per student action: opt-in contact requests, sponsored applications and RSVPs, and labeled feed placements.

| Market | Student Population  | Organization Revenue (colleges × 30% × \$2,000) | Annual Revenue Student \# × 50% RSVP × \$21.96–27.96 revenue per active student. |
| :---- | :---- | :---- | :---- |
| TAM: All students applying to 4-year colleges. | \~1.53 million | 1,200 colleges → \$720K | \~\$17–22 million |
| SAM: High-intent, low-resourced students. | \~300,000–530,000 | 700 colleges → \$420K | \~\$4–8 million |
| SOM: Early signups | 25,000 | 50 colleges → \$30K | \~\$300K–380K |

The number of colleges comes from Common App, which has more than 1,200 members for 2026–27 ([Common App](https://www.commonapp.org/blog/common-app-opens-application-launch-2026-27-season)), 714 of them private as of 2025–26 ([College Investor](https://thecollegeinvestor.com/87230/colleges-got-a-record-10-8-million-applications/)). The \$2,000/year Partner plan and 30% organization upgrade rate are our assumptions. Refer to Launch Plan Economics for student LTV and more information.

6. Competitors

The free access programs our own interviewees used are our most direct competition, because they already provide the trusted human guidance we describe.

| Name | What it does well | Where our users still struggle |
| :---- | :---- | :---- |
| ChatGPT  | Fast, personalized answers on colleges, scholarships, aid, and majors | Query-driven: students must know what to ask. Interviewees still want to verify answers with official sources or people before acting. |
| Scholarships360 | Large, searchable, filterable scholarship database | Covers only scholarships, not programs, research, or mentorship. Students still have to judge relevance and fit. |
| Naviance / SchooLinks / Scoir | School platforms for college planning, applications, and counselor workflows | Effectiveness depends on the school and its counselors, whose availability and expertise varied widely in our interviews. |
| Human Guidance  | Deep personalization, lived experience, judgment, and emotional support | Uneven accessibility. Counselors are stretched, networks depend on family and exposure, and consultants are expensive. |
| Free access programs (QuestBridge, Matriculate, etc.) | Free, trusted guidance from mentors and advisors who know selective admissions; several interviewees credit them | Capped capacity, and students must already know a program exists. |
| r/ApplyingToCollege, TikTok, Instagram | Huge reach and real student stories; where several interviewees found scholarships and mentorship programs | No way to verify who is posting, a ‘rank my profile’ culture, and scholarship ads students can’t tell are legitimate. |

2\. Solution Space

1. Design Constraints

These constraints narrow the solution space around accessibility, relevance, trust, and safety.

|  | Constraint | Finding | Design implication |
| :---- | :---- | :---- | :---- |
| 1 | The core student experience must be free. | Our users are under-resourced students. None of our target interviewees paid for application help, so payment would block access to the help the product provides. | No subscription or paywall for students. Revenue must come from organizations and sponsors. |
| 2 | Stay within the college decision and application window. | We focus on students from junior spring through senior fall who are deciding where and how to apply. | In scope: scholarship support, college selection and application resources, senior-year visit opportunities. Out of scope: strengthening profiles (eg., ECs, competitions, research). |
| 3 | Guidance must come from identifiable, verifiable sources. | Students already have information online but cannot trust it. One student relied on Reddit with no way to verify it; another would only trust information if alumni or counselors stood behind it. | Every source shows who they are and how they were verified—no anonymous or unverified human guidance as a core interaction. |
| 4 | Reduce fragmentation instead of becoming another database. | Students piece together information from college websites, Google, social media, scholarship platforms, etc. They repeatedly have to find information and judge whether it applies. | No large, undifferentiated catalog. Surface content based on the student's context and stage in the process. |
| 5 | Design around the safety of minors. | Many users are under 18, while guidance may come from college students, alumni, admissions representatives, and other adults. | No unsupervised direct messaging between adults and minors and no unmoderated in-person meetings. Guidance uses moderated, group-based, institutional, or asynchronous formats so one mentor to reach many students. Mentors are trained to work with minors. |
| 6 | Information first, sponsors last. | Students already distrust scholarship ads they see on Instagram. | Sponsored content is always labeled and never disguised as guidance. Sponsors cannot buy a better position in recommendations. |
| 7 | Do not duplicate tools students already use. | Students already track deadlines and drafts in Common App, Google Docs, and calendars. Naviance and Scoir are already distributed through high schools. | No application tracker, essay storage, or all-in-one planning tool. |

2. Divergence

Each team member built a prototype from our research (using Codex, Cursor, and Claude Code), and we compared them:

| Prototype  | Built around | Core idea |
| :---- | :---- | :---- |
| Link | People | A board of verified college students, tutors, and admissions reps, plus an explore page for colleges |
| OpenDoor | Events | A Luma-style feed of workshops and info sessions, showing who hosts each one and whether it is sponsored |
| Big Kai | Personalization | Detailed onboarding that drives a personalized homepage and calendar |
| Rose | Planning | A scholarship and opportunity page with timelines, competitiveness indicators, and a "My Plan" tracker |

We narrowed down prototypes to Rose and OpenDoor based on design constraints and interviews. 

* Link’s board of adults answering minors breaks Constraint 5; when students saw a standalone Q\&A board, Alice showed little interest, and Seth worried about being compared to other users.   
* We skip trackers and essay storage (Constraint 7), which Matthew confirmed when he tested Rose.   
* Big Kai's personalization became part of the feed rather than its own homepage, since Alice told us stage tags were what made a session worth attending.

*User Interviews and Testing*

We showed both Rose and OpenDoor (later renamed Commons) to two students, Laura and Matthew, and asked them to choose between them. After verifying stronger interest in Commons' event-centered approach, we interviewed three more students to validate and refine its core features.

Students found Rose, a scholarship listing and planning hub, useful but redundant, as it repeats Naviance and is also similar to existing planners. Laura says, “I probably wouldn't use this...but being able to ask someone questions live would be much more valuable.”  After building a prototype of Commons, interviews revealed three insights:

1. **Relevance matters more than volume.** Alice, Katherine, and Laura already encountered college guidance through newsletters, social media, and institutional websites. Alice emphasized that event descriptions and application-stage tags (e.g., essays versus finalizing lists) were essential to determining whether a session was worth attending. Commons must focus on surfacing relevant events rather than aggregating more information.

2. **Trust requires both credibility and relatability.** Katherine and Laura valued verified hosts but wanted detailed credentials and affiliations, while Alice was skeptical of for-profit consultants and sponsorships, describing a consulting label as “I would never look at it again.” Seth emphasized that speakers from his background would feel more welcoming. These findings reinforced our decision to make both credentials and backgrounds visible.

3. **Events feel more relevant than a Q\&A.** Katherine and Laura preferred live events where they could ask credible speakers questions, while Alice showed limited interest in the standalone Q\&A board. Directors of a cultural center at Yale also mentioned the benefit of having students of marginalized backgrounds see themselves represented at Yale. These reactions suggested that live events could deliver guidance without needing a separate discussion board.

We thus chose Commons over Rose, kept verified hosts and personalized discovery, and moved the standalone board to a post-MVP Q\&A thread under each event.

C. Convergence

As a result, we chose **Commons:** a Luma-style event platform for college-bound students.

*Why this design*

* It addresses the confidence gap, not an information gap (see The Problem).

* Aggregators already exist (see Competitors), so Commons helps students interpret information through credible people instead of building another database.

* Colleges, mentorship programs, and nonprofits already serve these students. Bringing their events into one verified space increases discoverability and helps organizations reach students beyond their existing networks.

* Our differentiator is people: students' stories show what is possible, and events explain what to do next.

* Moderated group events let one host reach many students safely (Constraint 5), and recordings extend that reach.

*Core features*

* **Event feed.** Panels, workshops, and info sessions from verified hosts, ranked by each student's stage and interests, with live Q\&A, recordings, and a next step attached to every event (see Final Design).

* **Live-event Q\&A and recordings.** Students ask verified hosts questions during live sessions, and recordings and host-written summaries stay on the event page afterward. Moderated follow-up threads come after the MVP (Roadmap Theme 1, Project 2).

* **Personalization.** Students choose their application stage and interests, optionally share background information, and follow colleges and organizations. The feed adapts to these preferences and explains why content is recommended. Students can skip optional questions and update their choices.

*Verification and trust*

* **Students:** students can browse without verification. School email or counselor confirmation provides a pathway to verify students for registration and question submission. A personal email can support account creation but does not, by itself, establish high school status.

* **Facilitators:** college students and advisors verify their identity and relevant affiliation through college email, credentials, or institutional confirmation. Facilitators complete training on working with minors and re-verify annually. Verification establishes identity and affiliation.

* **Organizations:** organizations verify an email on their organization’s domain and undergo organizational review. We review every event before it becomes visible to students, regardless of the host’s plan.

*Content rules:*

* Guidance comes first, and sponsor pitches appear only in the final segment of an event and are clearly labeled.

* Information stays accessible: students do not need to sign up for a host’s product to access core guidance.

* Recommendations are independent: sponsors can purchase labeled placements but cannot buy a higher recommendation ranking.

* Promotion stays limited. Sponsored content is capped at approximately one in five feed items.

* Moderated discussion. Everything is screened for personal info, and humans review flagged content.

3\. Launch Plan

1. Blog Posts	

Commons is a multi-sided platform that offers panels, workshops, and info sessions from organizations for high school students. This section includes two versions (student-facing, organization-facing) of every component (blog posts, the economics, the distribution channels). We were allowed a 1-2-page extension to address both sides more thoroughly.

---

*Commons \- Student Blog Post:*

Jaiden, a first-gen senior, nearly missed the Gates Scholarship deadline – he only found out about it because his grandmother came across it. Seth, who grew up in rural Tennessee, relied almost entirely on Reddit, with no way to verify what he read, and only later realized top schools were within his reach. Neither of them lacked information. They were short on trust and guidance from someone like them who has been through the process.

If you're the first in your family to apply to a selective college, knowing what to trust is challenging. A Reddit post might come from someone who got in, or from someone guessing. An AI chatbot answers everything confidently, even when it's wrong. Your counselor may have hundreds of other students. Every year, 25,000 to 35,000 high-achieving, low-resourced seniors never apply to a selective college, even though many would pay less there than at a local college.

If you find yourself relating, join Commons: a free platform where students hear from, and ask questions of, verified college students and admissions staff\! For high school juniors and seniors applying to selective colleges without guidance from those around them, Commons gives trusted answers in one place, so you can apply with confidence.

To help students, we are launching Commons on March 1, 2027, in select high schools across five geographic regions of the United States, as juniors start building their college lists. We bring the people you’re missing into one place: verified colleges, college access nonprofits, and current college students hosting free live sessions on financial aid, essays, choosing colleges, and life as a student from a unique, underrepresented background. 

* Sessions picked for you: Tell us where you are in the process and what you care about, and your feed explains why each session appears (“Because you’re a junior interested in law”).

* Speakers you can trust: Events show the speaker, how we verified them, and whether anything is sponsored.

* A next step every time: Each session links straight to the program, scholarship, or financial-aid page it covered. If work or family keeps you from attending live, we keep the recording up.

Commons is the one place where every voice is a verified person, sessions from many colleges sit in one feed, and it’s free for students, always. 

*What people are saying.*

“Students told us the hardest part wasn’t finding information; it was knowing who to believe,” said Chris, co-founder of Commons.

“Students need someone who genuinely understands what they are going through emotionally, not just someone who provides procedural guidance,” said Jaiden, a first-gen senior we interviewed while building Commons. 

Getting started: Students at pilot schools can sign up in two minutes at commons.org. Verify with your school email or through your counselor and RSVP to your first session. Everyone else can join the waitlist for our national launch in August 2027, when the Common App opens.

---

*Commons \- Hosts Blog Post:*

Reach the students you've been missing, for free, wherever they live. Commons puts sessions from admissions offices, cultural centers, academic departments, scholarship programs, and nonprofits in front of verified high school juniors and seniors who rarely hear from you: high-achieving and low-resourced students at schools admissions officers don't visit.

NEW HAVEN, Conn. (Commons Blog), March 1, 2027\. Commons opens to hosts today, alongside its student pilot in public high schools across the five geographic regions in the United States. Hosting is free. Colleges, campus centers, scholarship programs, and nonprofits can run info sessions, workshops, and panels online, link to the program each one covers, and see how many students they reach for the first time. Every year, 25,000 to 35,000 low-resourced seniors earn scores strong enough for selective colleges, and most never apply to one. It's not that they don't want to go; rather, no one has told them they can. They are often unsupported in their schools and far from resources and admissions events.

Who Commons is for:

* Admissions offices: These are the high-achieving, low-income students colleges say they want, and many would pay less at your school than at their local option. Commons reaches them without travel budgets or purchased lists. If you are a smaller college, this is an opportunity to increase your reach and your pool.

* Cultural centers and affinity groups: Students who see someone like them on your campus can picture themselves there. Your session shows them the community they would join before they decide where to apply.

* Academic departments: Reach students before they choose a major, and build a pipeline into your programs.

* Scholarship programs and nonprofits: Students find scholarships by chance, so many never apply to the programs built for them. Commons puts your program in front of students who fit your criteria.

* Companies (study apps, summer programs): Reach these students through clearly labeled sponsorships – offer tips and tricks while promoting your products and services.

What you get:

* Reach new students at no cost: No travel, booth fees, or name lists. Host a virtual session in minutes, and Commons recommends it to students whose stage and interests match, at schools you may never visit.

* Turn interest into applications: Every session ends with one next step, such as your application, scholarship, or aid page, so students act while you're still there to help.

* See your reach: Sessions show registrations, click-through, and how many attendees had never heard of you before.

* Keep the conversation going: Starting this August, each event also gets a moderated Q\&A thread where verified college students and staff answer follow-up questions, so one answer helps many students.

* Earn students' trust: Every host and event is verified for student trust and safety.

The students you most want to reach are already looking for someone credible to hear from. Commons lets you be that voice, starting today.

*What people are saying.*

“Colleges, scholarship programs and nonprofits want to find these students, and the students want to hear from them. They just haven’t had a trusted place to meet,” said Amanda, co-founder of Commons.  
“While in-person outreach such as school visits or public information sessions is a great opportunity to meet with students, virtual events can reach all students with the internet and a computer,” said an admissions officer at a liberal arts college in Connecticut. 

Getting started. Create a host account at commons.org and verify with your organization’s email; campus centers and departments use their college email. Hosting is free for colleges and nonprofits. Colleges can upgrade to the Partner plan after year 1, and for-profit companies host on it from day one. Publish your first event after a short review. Commons opens to students nationwide in August 2027\.

---

2. Economics and Lifetime Value (LTV)

**LTV** \= revenue per year × margin × expected years, and max CAC \= LTV ÷ 3 (the 1:3 ratio from class). 

We assume a 70% margin (software medians run 67–80%, Orb) and compute LTV separately for hosts and students. Uncited numbers are our assumptions.

**Hosts:**

| Input | Value | Basis |
| :---- | :---- | :---- |
| Price (Partner plan) | \$2,000/year | Market: NACAC charges colleges \$550–600 per one-day virtual fair (\~\$1,650–1,800 for three). Value: \$2,000 ÷ 100 students reached (assumed) \= \$20 per attendee vs. \~\$0.47 per purchased name. |
| Margin per paying year | \$2,000 × 70% \= **\$1,400** | Software gross margin benchmark (67–80%) |
| Annual retention | 80% | Below the 84-88% software median, since small orgs change often ([Benchmarkit](https://konabayev.com/blog/saas-benchmarks/)) |
| Cost of a free host | \$75/year | 3 hrs/year of verification and event review × \$25/hr |
| College upgrade | 30%, from year 2 | Year 1 is free to seed supply (jumpstart) |
| Host mix | 30% / 10% / 60% | Colleges / companies (eg. summer programs, study apps) / free nonprofits and student orgs |

Step 1: Over a 5-year horizon with 80% retention, a host is active 1 \+ 0.8 \+ 0.64 \+ 0.51 \+ 0.41 \= 3.36 years. Colleges pay from year 2, so they have 2.36 paying years.

Step 2: LTV by host type (max CAC \= LTV ÷ 3\)

| Host type | Mix | Calculation | LTV | Max CAC |
| :---- | :---- | :---- | :---- | :---- |
| Companies | 10% | Pay all 3.36 years: \$1,400 × 3.36 | \~\$4,706 | \~\$1,569 |
| Colleges | 30% | Margin from payers: 30% × \$1,400 × 2.36 \= \$992. Free hosting: \$75 (year 1\) \+ 70% × \$75 × 2.36 \= \$199. LTV \= \$992 − \$199 | \~\$793 | \~\$264 |
| Free hosts | 60% | Never pay: −\$75 × 3.36 | \~−\$252 | None |
| **Blended** | 100% | Σ mix × LTV \= 0.3 × \$793 \+ 0.1 × \$4,706 \+ 0.6 × (−\$252) \= \$238 \+ \$471 − \$151 | **\~\$557** | \~\$186 |
| No companies | 90% | Reweight the other 90%: (\$238 − \$151) ÷ 0.9 | \~\$97 | \~\$32 |

Step 3: Risk. Companies supply 84% of blended LTV, so we scale paid host channels only after the first companies pay; until then, host CAC stays near the no-company cap. A 15% or 50% college upgrade rate moves blended max CAC to about \$133 or \$255.

**Students:**

Inputs: Students pay nothing; sponsored organizations would pay per action a student takes (eg., a sign-up, an application). Each student stays one application cycle (about 10 months), and we assume 50% of signups RSVP to an event, so we compute LTV per signup to compare with CAC.

Step 1: Revenue per active student, per cycle

| Source (who pays) | Calculation | Per active student |
| :---- | :---- | :---- |
| College contact requests (admissions offices) | Student opts in, and the college gets profile details: 2 requests × \$5 (≈10 × a \$0.47 purchased name) ([College Board](https://allaccess.collegeboard.org/)) | \$10 |
| Sponsored applications (scholarship funders, summer programs) | 20% apply × \$25 (brands pay [ScholarshipOwl](https://getlatka.com/companies/scholarshipowl/interviews/scholarshipowl-david-tabachnikov-2024) \$20–30) | \$5 |
| Sponsored event RSVPs (study apps, programs) | 6 RSVPs × 1/5 of events are sponsored \= 1.2 × \$5–10 | \$6–12 |
| Sponsored feed (advertisers) | 2 sessions/mo × 10 mo × 10 items \= 200 × 1/5 \= 40 ads; 40 ÷ 1,000 × \$24 per 1,000 views  | \$0.96 |
| Total | \$10 \+ \$5 \+ \$6–12 \+ \$0.96 | \$21.96–27.96 |

   
**LTV per signup \=** \$21.96–27.96 × 70% margin × 50% activation \= **\~\$7.69–9.79**, thus max CAC \= \$7.69–9.79 ÷ 3 \= \~**\$2.56–3.26 per student**

3. Student-facing Distribution Channels:

**Max CAC**: \~\$2.56 to 3.26 per signup (\~\$5.12 to 6.52 for signups who have already RSVP’d. Only half of signups RSVP, so an average signup is worth half an active student.)

**1\. Student storytellers**

* Juniors and seniors already turn to TikTok, Instagram, and r/ApplyingToCollege for real admissions stories, but paid ads and nano creators cost more per signup than our cap (see Summary; rates from ttcalculator, Emplifi, Stackmatix, Unbounce, and Meltwater).

* Instead, we invite under-resourced college students who already post their application stories online to speak on Commons panels. They share a link with their followers, so each storyteller is both a channel and a source of sessions.

* CAC \= (1 hr × \$25 \+ \$75 to review the session, since each storyteller is a free host \+ \$15–30 background check) ÷ 8–20 signups (assumed) \= \~\$5.75–16.25. These signups have already RSVP'd, so the higher cap applies.

**2\. Scoir / College Board integration**

* Students build college lists on these platforms, so linking events there reaches them while they research.  

* CAC \= (200 hrs, our estimate, × \$65/hr, BLS) ÷ 2,000 \= \~\$6.50. This breaks even at \~4,000–5,100 signups.

**3\. Nonprofit newsletter blasts**

* Students we interviewed already get opportunities from newsletters like QuestBridge and Get Schooled, and teachers and families forward them.

* CAC \= cost ÷ (subscribers × 2.14% click rate (SenderCircle) × 10% signup rate). Each free partner blast costs \~5 hrs × \$25 \= \$125.

| Partner (examples) | List (proxy) | Signups (× 2.14% click × 10% signup) | CAC |
| :---- | :---- | :---- | :---- |
| QuestBridge (applicants) | 25,500 ([QuestBridge](https://www.questbridge.org/about/news/press-release-december-2-2024)) | \~55 | 125 ÷ 55 \= \~\$2.30 |
| Get Schooled | 46,000 ([idealist](https://www.idealist.org/en/nonprofit/f5d673d5620546bcad509979f4086df3-get-schooled-new-york)) | \~98 | 125 ÷ 98 \= \~\$1.30 |
| Blended (from above) | 71,500 | \~153 | \~\$1.60 |

4. Organization-facing Channels:

**Max CAC:**

* Colleges: \~\$264

* For-profit: \~\$1,569

* Blended: \~\$186 (\~\$32 before the first companies pay)

**1\. Targeted outbound**

* We list public events first, e.g., labeled “Hosted by Yale; Listed on Commons,” then pitch orgs with real RSVP numbers. We act as a neutral aggregator at first and then focus paid pitches on for-profits.  
* CAC \= (hours × wage \+ tools) ÷ orgs converted. Cold email gets a 3.43% average reply rate (5.5% top quartile), and 15–30% of replies become meetings (Autobound).  
* E.g., 500 emails → \~17 replies → \~4 meetings → 2 listed orgs, assuming 50% of meetings accept a free listing.  
* Cost: 30 hrs × 34 dollars/hr (BLS median for sales reps) \+ 50 dollars in tools \= 1,070 dollars ÷ 2 \= **\~\$535 per listed org.**  
* A listing isn't a payment, so outbound pays off only if 34%+ of listed companies pay, and it stays over the college cap even at top-quartile reply rates.

**2\. Campus ambassadors**

* Ambassadors are current students who find the campus groups and cultural centers already running panels that never reach a wider platform.  
* CAC \= stipend ÷ orgs signed. Campus programs pay 200–600 dollars a month (Makai).  
* (300 dollars/mo × 4 months \= 1,200 dollars) ÷ 5 orgs \= \~**\$240 per org**. These orgs are mostly free hosts (worth −\$252 each), so ambassadors are a cost of supply: \$240 \+ \$252 \= \$492 per org, repaid once its events bring in \~64 student signups (\$492 ÷ \$7.69 LTV per signup). We pilot one campus and scale after the first companies pay.

**3\. Host, co-host, and referral loop**

* Every event recruits the next host, so supply grows without cold outreach:  
  * Co-host: a host invites a partner organization to its panel, and the partner gets a free account.

  * Convert: after the event, the partner can host its own session in one click.

  * Refer: hosts earn a reward when organizations they refer run their first event. Free hosts get a month of featured listing, which costs almost nothing. Paying hosts get two weeks free (about half a month of the plan), capped at six referrals a year.

  * Request: students request organizations not yet on Commons, and we notify them once requests pile up.

* CAC \= (build cost \+ rewards) ÷ organizations acquired \= \$5,000 of dev time ÷ 50 organizations \= \~\$100, falling toward \$0 with free rewards. With paid rewards, **it is \~\$183 (\$100 \+ \$83)**, falling only toward \~\$83. That fits under the blended and college caps only if referred orgs follow our host mix, so paid rewards start once the first companies pay. A referred free host is a cost of supply, repaid by about 46 student signups. 

*Summary (all figures in USD)*

| Channel | CAC | Max CAC | Verdict |
| :---- | :---- | :---- | :---- |
| Student storytellers | \~5.75–16.25 / student | \~5.12–6.52 (already RSVP’d) | Cost-effective at 20+ signups per story |
| Social ads  | \~7–12.50 / student \$0.70–1.25/click ÷ 10% (Emplifi) | \~2.56–3.26 | Not cost-effective |
| Nano creators  | \~6 / student  \$50/post ÷ 8 signups (Meltwater) | \~2.56–3.26 | Not cost-effective |
| Platform integration | \~6.50 / student | \~2.56–3.26 | Not cost-effective until \~4,000+ signups |
| Nonprofit newsletters | \~1.60 / student | \~2.56–3.26 | Cost-effective (blended) |
| Outbound outreach | \~535 / listed org (\~1,780 / paying company) | 264 college / 1,569 company | Not cost-effective at launch: over the college cap; companies need 34%+ of listings to pay |
| Campus ambassadors | \~240 / org (+252 free-host cost) | None (free hosts) | Cost of supply: pays off at \~64+ signups per org |
| Host \+ referral loop | \~100 → 0 (free rewards); \~183 → 83 (paid rewards) | 186 blended / 264 college (if referrals follow host mix) | Cost-effective |

4\. Roadmap

1. Reasoning

**Vision**: No student should have to navigate the selective-college application process without credible human support.

**North Star Goal:** 50% of pilot students apply to at least one selective college that wasn't on their intake list (see Goals). Each theme below is a barrier to student success.

**How we chose and ordered the themes:** Commons is a two-sided platform, and hosts come only for students who show up and act on what they hear. That engagement is what we sell to hosts, so the three student themes come first. 

1. Trust comes first because interviews focus on it; students have information but can't tell what to believe. 

2. Acting comes second because it is what our goal measures and what hosts pay for. 

3. Finding is third because a personalized feed of advice students don't trust or act on wouldn't change where they apply. 

4. The host theme comes last in order, not in importance. Hosts need an engaged student audience before reach can be proven. Three of its projects ship in the MVP.

**Themes we left out:**

* Deadline tracking: students found early prototypes redundant with Naviance and newsletters (Constraint 7).

* 1-on-1 mentorship: adult–minor 1:1 contact breaks Constraint 5\. Instead, mentorship happens in groups (Theme 1).

* Profile building (activities, competitions): outside our target application window (Constraint 2).

* Safety and moderation: a constraint every project must meet, not a theme.

**Scoring Definitions**

Projects are ordered by impact, then by lower cost, unless one depends on another, and we name the dependency when it overrides the score.

Impact: 

1. High: the theme's target can't move without the project, or later projects depend on it

2. Medium: it helps the target, but a pilot could run a semester without it. 

Cost: 

1. Small: up to 3 dev-days or under 10 hours of non-dev work

2. Medium: 4 days to 2 weeks or 10–30 hours

3. Large: 3 weeks or more, or over 30 hours. 

B. Themes

**Theme 1: Trust. Students don't trust the advice they find**

Students have plenty of information but no way to judge it. Anisha couldn't tell whether scholarships in her Instagram ads were legitimate, and Alice said she'd never return once she saw consultants on a platform. Verified hosts who share students' backgrounds are what set Commons apart from every free channel students already use.

Target: 75% of pilot students name a mentor from Commons as a source they rely on in the end-of-pilot survey.

| Project Name | Description | Impact | Target | Cost |
| :---- | :---- | :---- | :---- | :---- |
| 1: Verified Mentors Who Share Students' Backgrounds (MVP) | Mentors verify with school email, proof of enrollment, a video interview, minor-safety training, and a background check. Admissions staff verify with official email and a staff-directory listing. Mentors can add background tags like "first-gen." | High. Students trust advice from people like them, and later projects depend on it.  | 100% of hosts verified before going live; 50%+ of sessions have a speaker who shares a background tag with the audience | Small. 2–3 dev-days; per mentor, 20–30 min review \+ \$15–30 background check |
| 2\. Follow-Up Q\&A with Anonymous Names (post-MVP)  | Moderated question thread open for 2 weeks per session. Students post under anonymous names (verified, but hidden from peers). Only verified mentors answer, labeled "personal experience" or "official guidance." | High. Students won't ask personal questions under their own name, and one public answer helps many. | 80% of questions answered within 48 hrs; more questions per session after launch | Large. 1.5–2 wks dev \+ 1 wk transcript check; 2–3 min moderation per question |

**Theme 2: Act: Students leave sessions without taking the next step**

Trusting a session isn't enough if a student never starts the next step application it pointed to. Jaiden nearly missed the Gates Scholarship deadline, and students who work or care for family often can't attend live. These projects make the step small, affordable, and hard to forget. In the Expanding College Opportunities study, tailored information on colleges and net costs made students 56% more likely to apply to a peer college. ([Hoxby & Turner](https://www.nber.org/papers/w20861))

Target: our north star goal above, plus 40% of eligible pilot students applying to at least one college-access program they didn't know about at intake.

| Project Name | Description | Impact | Target | Cost |
| :---- | :---- | :---- | :---- | :---- |
| 1: Next Step After Every Session (MVP) | Hosts attach one action with a link and deadline (e.g., "Start QuestBridge, due \[date\]") and end the live Q\&A with it on screen. | High. One step started in the session is easier than a whole application alone.  | 20–40% of attendees click the next step (hypothesis); 2-week follow-up on what stopped the rest | Small. \~1 dev-day \+ 1 hr for host guideline |
| 2\. Fee Waivers and Cost Facts (post-MVP) | When the next step is an application, show likely fee-waiver eligibility and link the college's official net price calculator. | High. Yale admissions names unaffordability as the \#1 myth low-income students believe.. | 70% can estimate net price at one selective college within \$5,000  | Small. \~2 dev-days \+ 3–4 hrs collecting links |
| 3\. Recording, Recap & Reminders (recording link MVP; rest post-MVP) | Recording link on the event page by the March 1 pilot. Later: one recap email (recording, 5-line summary, next step) plus calendar deadline reminders. Recordings show the host only. | Medium. Reaches students who work or care for family and provides async help. | 25%+ of students who RSVP'd but missed the session watch or apply within a week | Medium. 5–8 dev-days \+ 15 min per session for the summary |

**Theme 3: Find: Students can't find help that fits their stage and background**

Help exists but is scattered across sites, social media, and AI tools, and sorting what fits takes time students don't have. Alice told us stage tags were what made a session worth attending.

Target: 50%+ of new students RSVP to at least one relevant event on their first visit.

| Project Name | Description | Impact | Target | Cost |
| :---- | :---- | :---- | :---- | :---- |
| 1: Public Event Seeding (MVP) | Cross-list public events from credible organizations (colleges, nonprofits, partners like QuestBridge), each passing host verification. | High. Personalization  (Project 3\) only works once events are listed.  | 30 events at launch | Medium. 12–15 hrs curation \+ 1 hr/week upkeep |
| 2\. Event Tagging & Filtering (MVP) | Tags in 6 categories: stage, decision, audience, interest, host type, format. Student identity tags are optional and never shared with hosts. | Medium on its own; Personalization depends on it. | 60%+ of students use 1+ filter on first visit | Small. \~1 dev-day \+ 4–6 hrs testing and tagging |
| 3\. Event Personalization (MVP) | Ranks events by onboarding answers and past RSVPs, and explains why each one appears. | High. Turns a scattered list into the few sessions that fit. | 50%+ of new students RSVP to a relevant event in their first session | Medium. 1.5–2 wks dev |
| 4\. Counselor Share Links (post-MVP) | Automatic weekly list and one link counselors can forward to a whole grade. | Medium, if counselors adopt it. | 20%+ of pilot RSVPs come through counselor links (hypothesis) | Small. 2–3 dev-days |

**Theme 4: Hosts lack evidence that Commons reaches students they couldn't, so they won't return or pay**

Hosts already pay to reach these students (see Value to organizations), but their channels reach students already on a list. A host returns and upgrades only if Commons proves new reach. So we first recruit students from schools recruiters skip, then measure how many attendees are new to each host, and only then build the repeat hosting and cross-event reporting the Partner plan sells.

Target: the 80% annual host retention and 30% college upgrade rate our Launch Plan assumes, with 50%+ of attendees new to their host.

| Project Name | Description | Impact | Target | Cost |
| :---- | :---- | :---- | :---- | :---- |
| 1\. Pilot Schools Recruiters Skip (MVP) | Recruit students by hand from two public high schools in each of the 5 geographic regions, where colleges rarely visit.  | High. Every other Theme 4 project depends on it. | Students from 2 public high schools in each of the 5 geographic regions signed up before March 1 | Large. 20–30 hrs outreach per school; no dev |
| 2\. New-Reach Report (MVP) | One RSVP question ("Had you heard of \[host\] before?"); hosts see the share of new attendees, as totals only. | High. It's the evidence behind the Partner plan. | 50%+ of attendees new to the host (hypothesis) | Medium. 3–5 dev-days |
| 3\. Host Value & Pricing Pilot (MVP) | Interview colleges, nonprofits, and campus groups using New-Reach numbers; seek pilot commitments. | High. Our 80% retention and 30% upgrade rates are untested assumptions. | 3+ of 5–8 interviewed hosts commit to a spring pilot | Medium. 20–30 hrs of interviews and synthesis; no dev |
| 4\. Recurring Host Programming (post-MVP) | Templates, speaker lists, registration settings, and scheduling to turn one-off events into recurring programs. | Medium. Setup time can keep satisfied hosts from returning. | 30%+ of hosts run a 2nd event in the same cycle (hypothesis) | Medium. 1–2 wks dev |
| 5\. Partner Impact & Intelligence (post-MVP) | Per-event metrics stay free; the Partner plan adds cross-event reach, engagement trends, and aggregated student needs. Comes after repeat hosting. | High. It's what colleges pay for from year 2\. | 50%+ of pilot hosts use insights in a later event or outreach decision | Large. 2–3 wks dev \+ ongoing data checks |

