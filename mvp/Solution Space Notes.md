Figma Chi  
Solution Space

***Design Constraints***  
Our target user is a *high-intent, under-resourced student navigating the selective-college process* from junior spring through senior fall. The central problem is not a lack of information. It is the time and uncertainty involved in finding, evaluating, and verifying relevant resources across fragmented sources, and the lack of a trusted person to ask. Our design constraints narrow the solution space around accessibility, relevance, trust, and safety.

|  | Constraint | Finding | Design implication |
| :---- | :---- | :---- | :---- |
| 1 | The core student experience must be free. | Our users are under-resourced students. None of our target interviewees paid for application guidance, so payment would be a barrier to the help the product exists to provide. | No subscription or paywall for students. Revenue must come from organizations and sponsors. |
| 2 | Stay within the college decision and application window. | We focus on students from junior spring through senior fall who are deciding where and how to apply. | In scope: scholarship support, college selection and application resources, senior-year visit opportunities, and guidance. Out of scope: activities meant mainly to strengthen a profile (extracurriculars, competitions, research, resume building). |
| 3 | Guidance must come from identifiable, verifiable sources. | Students already have plenty of information online but are unsure which advice to trust. One interviewee relied only on Reddit with no way to verify it; another would trust a platform only if alumni or counselors stood behind it. | Every source shows who they are and how they were verified. No anonymous or unverified human guidance as a core interaction. |
| 4 | Reduce fragmentation instead of becoming another database. | Students piece together information from college websites, Google, social media, counselors, scholarship platforms, and personal networks. They repeatedly have to find information and judge whether it applies. | No large, undifferentiated catalog. Surface content based on the student's context and stage in the process. |
| 5 | Design around the safety of minors. | Many users are under 18, while guidance may come from college students, alumni, admissions representatives, and other adults. | No unsupervised direct messaging between adults and minors and no unmoderated in-person meetings. Guidance uses moderated, group-based, institutional or asynchronous formats, which also let one mentor reach many students. Mentors are trained to work with minors. |
| 6 | Information first, sponsors last. | Students already distrust scholarship ads they see on Instagram. | Sponsored content is always labeled and never disguised as guidance. Sponsors cannot buy a better position in recommendations. |
| 7 | Do not duplicate tools students already use. | Students already track deadlines and drafts in Common App, Google Docs, and calendars. Naviance and Scoir are already distributed through high schools. | No application tracker, essay storage, or all-in-one planning tool. |

***Divergence***  
Each team member built a separate prototype from our research, using tools such as Codex, Cursor, and Claude Code. We then compared them to map the range of possible solutions and spoke to users about the features we proposed. We explored the design space in two rounds.

The first round was surrounding product features.

| Prototype name | Built around | Core idea |
| :---- | :---- | :---- |
| Link | People | A board of verified college students, tutors, and admissions reps, plus an explore page for colleges |
| OpenDoor | Events | A Luma-style feed of workshops and info sessions, showing who hosts each one and whether it is sponsored |
| Big Kai | Personalization | Detailed onboarding that drives a personalized homepage and calendar |
| Rose | Planning | A scholarship and opportunity page with timelines, competitiveness indicators, and a "My Plan" tracker |

Comparing our prototypes, we raised three questions.  
1\. What belongs on the feed?

> * Scholarships are already fragmented. Each has its own rules, so content about one rarely helps students apply to others. Guidance on essays and the application process applies across many colleges.  
> * Most top-20 colleges already meet full financial need for low-income students, so knowing that aid exists matters more than finding individual scholarships.  
> * We debated covering summer programs and other ways to strengthen an application. Those serve a different need than understanding the application itself.

2\. How personalized should the help be?

> * Interviewees asked for personalized guidance, but one-on-one mentoring between adults and minors raises safety concerns and limits how many students each mentor can reach.  
> * Mentorship programs for under-resourced students already exist.  
> * Some of us wanted one-on-one sessions; others wanted group events, where one mentor reaches many students.  
> * A discussion board could add personal answers at scale, but it needs moderation so it does not become a "rank my profile" forum like r/ApplyingToCollege.

3\. How much should the product do?

> * We considered an application tracker, essay storage, and a Common App connection. Each is useful, but students already use Google Docs, Common App and calendars for these. Adding them would turn our product into an all-in-one tool competing with Naviance and Scoir, which are already widely distributed through high schools.

Once we chose events plus a Q\&A board, we explored four ways to sustain the mentors (facilitators) who answer questions asynchronously, host events, and ultimately keep students engaged.

| Option | How it works | Trade-off |
| :---- | :---- | :---- |
| 1\. Volunteer \+ recognition | Facilitators answer for free and earn volunteer hours, a resume line, and badges such as "top contributor" | Cheapest and simplest, but may not be enticing |
| 2\. Sponsor-funded stipends or campus ambassadors | Colleges or organizations fund paid facilitators, per answer or per month, similar to campus ambassador programs | Fits our sponsor model, but paid answers could feel like ads without clear disclosure |
| 3\. Referral to outside mentorship | One-on-one mentorship goes to services like Crimson Education or Wyzant for a referral fee | Keeps private contact off our platform, but pushes low-income students toward expensive services |
| 4\. Paid live sessions | Facilitators host workshops or office hours as paid events | Blurs the line between hosts and facilitators |

***Convergence***  
We narrowed down our target user to juniors in the spring and seniors in the fall who have built a strong profile but find the application process fragmented and overwhelming. At this stage of the application process, these students don't need help becoming stronger applicants, since they are already self-starters and proactively boosting their profiles. What they need is confidence that selective colleges are within reach and someone credible to answer their questions. While our users used existing tools to find scholarships, ask questions, or track their applications, what they resonated most with was the ability to hear information from someone trustworthy, especially those who have gone through the same experience as they have.

As a result, we chose: Commons, a Luma-style event platform for college-bound students, with a moderated Q\&A board.

**Why this design**

> * It targets the confidence gap. Interviews showed information is already widely available online. High-intent, low-resourced students lack the human connection that students at well-funded schools get through alumni, family stories, and experienced counselors. Without those stories, many students never hear what would convince them to apply.  
> * Aggregators already exist. Naviance, Scoir, and scholarship sites already list opportunities, and high-intent students already find scholarships through AI, Reddit, and Instagram.  
> * It consolidates a crowded field. Many organizations already serve these students, including QuestBridge, Matriculate, and college-access nonprofits. Hosting their events in one verified place gives students a trustworthy source and gives those programs a way to reach students they currently miss.  
> * Our differentiator is people. Events let students hear directly from admitted students, mentors, and admissions staff, a human voice that internet research lacks.  
> * Events scale safely. One host reaches many students in a public, recorded setting, avoiding the risks of private one-on-one contact with minors.  
> * Facilitators start as volunteers,, with paid ambassadors later. Several first-generation college students we interviewed already mentor high schoolers for free, so a volunteer model is realistic at launch. Paid campus ambassadors can follow once sponsors join, with paid answers labeled.

**Goals**

> * Help high-intent students in under-resourced areas learn that selective colleges are realistic options for them  
> * Give these students a trusted place to hear from people who have been through the process  
> * Give counselors one place to share events with all their students at once, instead of advising each student individually

**Core features**

> * Event feed. Workshops and info sessions from colleges, mentors, and programs, filterable by topic and college. Each event shows who is hosting, how they were verified, and whether it is sponsored. Recordings and summaries stay available afterward. The feed is personalized from onboarding, so events for a student's area, identity, or academic interest reach them.  
> * Moderated Q\&A board. Students submit questions to a pool of verified mentors, who answer publicly. Other high school students cannot answer; there are no direct messages, and there is no profile ranking. An automated filter screens every question and answer for personal information before it posts, with human review when needed. Answers that are personal views are tagged as “opinions.”  
> * Personalized profile. Students follow colleges and organizations, and the feed adapts to their interests and background.  
> * Four user types: students, mentors, counselors, and organizations, each with its own view.

**What we cut, and why**

> * One-on-one mentoring. Safety risk with minors; students who need it can be referred to established mentorship programs.  
> * Application tracker and essay storage. Students already use Common App and Google Docs.  
> * Scholarship aggregator. Crowded market and not our differentiator.

**Monetization**

> * Free for students, with no paywall.  
> * Hosting events is free. Colleges and programs pay to promote their events and to see analytics on who attended.  
> * Organizations will pay because high-achieving, low-income students are hard to reach through traditional recruiting, and organizations already spend to find them. For example, Yale pays undergraduate ambassadors to visit high schools in low-income areas during breaks.  
> * For-profit companies and programs always pay to be featured, and their content is always labeled as sponsored.

**Verification and trust**

> * Students: school or personal email, with optional verification through their counselor.  
> * Mentors: current students at selective colleges (starting with top-20 schools), verified by college email, or graduates verified by diploma or transcript. LinkedIn is a supporting signal only. Mentors complete mandatory training on working with minors and re-verify every year.  
> * Organizations: email verification on the organization's own domain, plus our review before any event goes live.

**Final Design**  
Commons has four types of users, each with its own flow (see visual document). For the MVP, we are highlighting just the student, host, and facilitator flows.   
Student flow

> 1. Sign up and verify with a school or personal email.  
> 2. Set preferences: location, first-gen status, academic and extracurricular interests, colleges of interest and interest in scholarships.  
> 3. Browse a personalized event feed, and follow colleges and organizations.  
> 4. Open an event to see the host, how they were verified and whether it is sponsored.  
> 5. Register and add the event to a calendar, then attend live or watch the recording.  
> 6. Ask follow-up questions on the Q\&A board.

Host flow (colleges, programs, nonprofits)

> 1. Verify the organization with an email on its own domain.  
> 2. Create an event: choose the type and content, and mark any sponsored segment.  
> 3. The event is reviewed before going live.  
> 4. See registrations and attendance after the event.

Facilitator flow (verified mentors)

> 1. Verify with a college email, or a transcript or diploma, and complete training.  
> 2. Receive questions matched to their background.  
> 3. Answer publicly. Answers pass the automated filter before posting.

Event types and topics  
Event types: panels and Q\&As, workshops, info sessions, program sessions and discussion threads. Topics: scholarship support, choosing colleges, senior-year visit opportunities and current students' stories. Events can be targeted by location, first-gen status, identity, academic and extracurricular interests, specific colleges or types of colleges, and interest in scholarships.  
Trust rules

> * No sponsor pitch until the final segment of an event, and it must be labeled.  
> * No information is gated behind signing up for a host's product.  
> * Feed ranking is never for sale. Sponsors buy a labeled slot, not a better position.  
> * Sponsored items are capped at about 1 in every 5 feed items.  
> * Every question and answer passes an automated filter (for example, for personal information) before posting, and flagged items get human review.