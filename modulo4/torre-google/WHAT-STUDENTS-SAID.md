# What students would say about the Google tower

Two rounds of testing, 27 December 2026. **The participants are simulated**: AI agents, each given a role, that used the
tower in a browser against a practice copy of Google. They found real bugs, but their opinions are a rehearsal, not evidence
of what your 24 people will feel. No one has yet installed it on a real Google account.

| Round | Participants | Findings | What happened with them |
|---|---|---|---|
| 1 | 7: installer, own project, a week by email, own card, sponsor, sceptic, connections | 138 | Nearly all fixed before round 2 |
| 2 | 8: the same roles with new cases, a sales use, and a teaching critic | 149 | Repaired in three passes, each re-checked by separate agents. What stays open is listed at the end |

## The short version

1. **The core idea works for them.** A message arrives, the AI proposes a change quoting the exact sentence, a person approves,
   and the tower updates. Six of the eight in round 2 named this when asked what they
   would take away. The other two, who worked on their own project and as sponsor, named how to ask for a decision well.
2. **Installing it teaches almost nothing.** The installer: «copié sin entender». The teaching critic: the module promises
   to build and the guide teaches to install.
3. **They would use it for one project, with help, and not yet for money, clients or patients.**
4. **Their real work is in WhatsApp, Outlook, Teams, SharePoint and PDFs.** The tower reaches some of that only by a detour.

## Would they use it on Monday? (round 2)

| Role | Answer | What stops them |
|---|---|---|
| Installer, NGO | Only if someone leaves it installed | Fear of the email permission, patient data, WhatsApp, being the only one who understands it |
| Own project | Yes, beside Excel | Did not trust its conclusions yet: a stop condition was hidden by an unrelated decision |
| Week by email, agency | Yes, one project, to empty meeting notes | Dollars and refunds entered wrong, parts of a message left out in silence, lost dates |
| Sales use | Not for sales; yes the recipe | No lost deals, income proposed as spending |
| Sponsor | Yes to read, no to authorise money | A third party's reply was recorded under their name; their condition was lost |
| Sceptic, hospital | No | Diagnoses with names got through, no full erase, no verified identity |
| Connections, logistics | Not with company data | IT blocks forwarding, files live in SharePoint, «Aplazada» entered as done |
| Teaching critic | The tower yes, the module as it is no | Sessions 1–3 should build, not install |

These were said **before** the round-2 repairs. The table at the end says which causes were fixed.

## Questions to expect in class

**Permission and safety**
- Will this delete my email? The permission says «borrar».
- "Google has not verified this app": do I say yes? Will it get me in trouble at work?
- If someone forwards my link, can anyone see the project?
- With the free key, can someone at Google read what we send? What does the one that avoids that cost?
- Who answers for the data: the team, the company, Google, or whoever installed it?

**Installing**
- Do I use my personal Gmail, the work one, or a new one?
- I saved and nothing changed. Aren't saving and publishing the same thing?
- If I close the computer halfway, do I start over?
- If Ana installed it and Ana leaves, do we lose the tower?

**Trusting it**
- How do I know which part of my notes it did not read?
- Where is what we ask the AI written down? Can I change it?
- How often is it wrong?
- If two people give different numbers, which one wins?
- How do I know my card's numbers are right if I can't read code?

**Decisions**
- If I approve with a condition, where does the condition go, and who tells me it was not met?
- How does the tower know it was me who answered?
- Does replying to the email count as an authorisation, yes or no?

**My own job**
- At work everything is Outlook and Teams. Does this help me on Monday or only in the course?
- My team only uses WhatsApp. How does that get in?
- Can the same be done with SharePoint and Copilot, which my company does pay for?

## Needs we had not taken into account

| Need | Who asked | My recommendation |
|---|---|---|
| Real identity and roles: who captures, who approves, who only reads | sponsor, sceptic, sales | Not possible with open links. It is the strongest reason to consider Cloudflare |
| Approval limits by amount, stand-ins, two signatures | sponsor, agency | Teach it; do not build it for January |
| Committed, invoiced and paid money kept apart; spending by line | own project, sponsor, agency | First candidate after the module |
| Dependencies between deliverables | own project | Good team exercise: Module 3 already gives them the map |
| Several projects in one view | agency, connections, earlier PMO role | After the module |
| WhatsApp, PDF, photos, attachments | installer, agency, connections | Say it plainly in session 1; copying the text in is the honest route |
| Writing back to Planner or Jira | connections | After the module |
| One page for the IT department | connections, sceptic | It exists (`PARA-SISTEMAS.md`); hand it out before session 1 |
| Retention periods and an audit log nobody can edit | sceptic, sponsor | Outside this tool; say so |
| What happens when the owner leaves; how to shut it down | installer, critic | Add to session 6 |
| A tested plan B for whoever cannot create the key or authorise | critic | Needed before 18 January |

## What the teaching critic would change

- **Build small first, then install the big one.** In sessions 1–3 each team builds a version of about 40 lines that they do
  read: message → instruction → answer in a fixed format → check → approval → record. Then they install the tower and
  recognise its parts.
- **Put the instruction to the AI at the centre.** It was buried; the guide did not even mention it.
- **Test the AI like a professional:** ten messages with the expected answer, and count the misses.
- **Nobody just watches.** With one operator per team, 18 of 24 people look on. Each person makes a mini version and roles rotate.
- **One sheet of equivalents:** the same drawing in Google, Microsoft 365 and Cloudflare.
- **Grade understanding:** explain the path, show an AI mistake they caught, and take the pattern to another problem.

I agree with these. They change the sessions, so they wait until you choose the platform.

## What was fixed and what was not

**Fixed and re-checked in the practice copy**

| What went wrong | What happens now |
|---|---|
| The "stop the project" alert was silenced by an unrelated decision | Only a decision about that condition, by the person the charter names or their delegate, silences it |
| A third party's reply was recorded under the sponsor's name | The page says who replied and leaves "who decided" blank |
| The sponsor's condition was lost | It is stored with its date and who follows it up, and an alert appears when it is overdue |
| Refunds and income entered as spending; payments overwritten | Each payment is a line, the total is added up, and the page asks which way the money goes |
| Parts of a message ignored in silence | Lines nobody proposed anything for are shown with two buttons |
| Diagnoses with names reached the AI | The message stops until a person confirms, and personal data is masked |
| No way to erase a message | "Forget" removes its text, quotes and approved words |
| Dates and columns lost when pasting a table | The page asks what each unknown column is and remembers it |
| «Aplazada» and similar words entered as done | Unknown states are asked about |
| Two sheet rows deleted each other's proposals | Each keeps its own |
| A broken channel went quiet | Its state shows on the page, the other channels say so, and it retries |
| One person did everything during installation | The guide gives each of four people a job and swaps seats three times |
| Nobody could see what the AI is asked | The page shows it, and the team can add its own instructions |

**Not fixed, on purpose or for lack of time**

| What | Why |
|---|---|
| No login, roles or double signature | Not possible with an open Google link |
| Contracted money not yet paid; spending by line; lost or cancelled deals | New features. First candidates after January |
| WhatsApp, PDF, photos, direct Outlook, Teams and SharePoint | Outside what this platform reads |
| Extra table columns are not kept for a student's own card | New feature |
| Two readings of one email can differ | How the AI works; a person approves |
| Anyone with the team link can erase the project | Same cause as no login. Links can be changed |
| The module teaches installing more than building | Your decision: it changes the sessions |
