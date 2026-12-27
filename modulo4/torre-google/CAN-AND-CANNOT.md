# What the Google version of the tower can and cannot do

For whoever runs the course. Written 27 December 2026.

**The tower** is a private web page, backed by a Google Sheet and a program that wakes up every five minutes inside one Google account. It reads the project's messages, asks an AI what changed, and proposes updates that a person approves on the page.

**How sure we are of each line**

| Mark | Meaning |
|---|---|
| **T** | Tested. The real code ran against a practice copy of Google that we built. It has never run on real Google. |
| **AI** | Tested with the real Gemini AI and invented data. |
| **D** | Read in the provider's official documentation. Not tried. |
| **?** | Not verified. Must be checked in a real account before class. |

## 1. What it can do

### Take in what happens at work

| It can… | Sure? | Note |
|---|---|---|
| Read emails sent or forwarded to the project's `+torre` address, or labelled `torre` in its Gmail | T | Last 30 days, up to 40 conversations per pass |
| Do it alone, every five minutes, with the page closed | T | Google allows schedules down to one minute (D) |
| Read a Slack channel | T | Needs a Slack app and permission to install it |
| Bring task status from Jira | T | Up to the 100 most recently updated tasks |
| Read a table in another Google Sheet and update deliveries from it | T | Same Google account needs access |
| Accept a table pasted from Excel or Planner (deliveries, risks, assumptions, measurements, money by week) | T | Columns are recognised by their heading; when they are not, the page asks what each column is and remembers it. The preview names the ones it does not use and shows what will be saved. Extra columns are not kept |
| Receive text or rows from any tool that can call a web address (Power Automate, Make, Zapier, a form) | T | Rows can be lists of values or records with named fields. Any tool holding the private address. In Power Automate the generic web call is a premium feature (D); a flow that sends an email is not |
| Receive Teams messages, Planner changes or Excel Online rows through a Power Automate flow that emails the tower | D | Needs a work or school Microsoft account |
| Accept a source the student writes with an AI's help | T | In the file `Fuentes.gs` |
| Accept typing on the page, and direct edits in the Sheet | T | Sheet edits are noticed and logged |
| Load a project from the block of text the team brings from Module 1 | T | Repairs common copy damage |
| Propose new or removed plan tasks when a connected sheet gains or loses rows | T | A person approves; dates before the project started are left out |
| Try a failed channel or source again by itself, and say since when it is down | T | |

### Understand it with AI, without a chatbot

| It can… | Sure? | Note |
|---|---|---|
| Turn a message into proposed changes, each quoting the exact words it relied on | AI | Several proposals per message |
| Propose nine kinds of change: measurement, signal, new risk, risk status, assumption status, change request, delivery progress, decision already taken, expense | AI + T | |
| Reject a proposal whose quote is not in the message, or whose record does not exist | T | Stops most invented facts |
| Show the lines of a message the AI said nothing about, with two buttons: record it as a signal, or mark it as handled | T | Covers most skipped facts, not all |
| Ask before trusting a quote with two figures or two dates | T | |
| Say whether a signal helps or hurts the project, or that it does not know | AI + T | |
| Record each payment separately and add them up; ask when money comes back or comes in instead of going out | T | |
| Show the exact text sent to the AI | T | In Conexiones |
| Follow short instructions the team writes for its own project | T | Up to 2,000 characters, in `Fuentes.gs`. They cannot turn off the checks above |
| Mark doubtful proposals and ask instead of guessing (vague range, unclear unit, "almost done") | T | Doubtful ones need a second look before approval |
| Flag a request that is outside the agreed scope | T | Based on the charter's "out of scope" |
| Ignore instructions hidden inside an email | T | Nothing changes without a person's approval |
| Hide emails, phones, tax and ID numbers and card numbers before text reaches the AI | T | By pattern only; names and amounts are not hidden |
| Stop messages about someone's health until a person confirms | T | Also stops some harmless ones |
| Draft the opening of the weekly summary | AI | A person can edit it before sending |
| Switch to another Gemini model when one is saturated | AI | We saw the largest model time out and this saved the reading |
| Change AI provider by changing the address, key and model list | D | It uses a format many providers accept; only Gemini was tried |

### Answer the four questions

| It can… | Sure? | Note |
|---|---|---|
| **Are we on track?** Colour each indicator against its target, tolerance and limit; compare planned and actual progress and spend; forecast end date and final cost | T | Arithmetic done by rules, never by the AI |
| **What is coming?** Rank risks, show early signals, list assumptions with a due date | T | |
| **What is changing?** Log change requests and their impact; show the plan's original dates next to today's | T | |
| **Who decides?** Write a request with options, recommendation, deadline and what happens without an answer | T | |
| Raise 17 kinds of alert: amber limit, red limit, stop condition, late data, late delivery, forecast moved, closing date moving, money pace, spending above plan, ceiling passed, approved work missing from the plan, risk occurred, assumption false, assumption in doubt, overdue test, signals without a decision, change without an answer | T | One alert per cause; repeats are joined |
| Show grey when data is missing instead of a false green | T | |
| Go back to any past week | T | |

### Act on it

| It can… | Sure? | Note |
|---|---|---|
| Email the team new alerts and pending proposals | T | 7:00–21:00, each once |
| Post alerts to a Teams or Slack channel | T | Teams through its own "Workflows" feature (D) |
| Email the team a digest on Monday and a list of missing data on Thursday | T | |
| Email a decision request; the sponsor answers by replying or pressing an option | T | The option buttons open a pre-written reply; not checked in real Gmail (?) |
| Read that reply, link it to the request and tell the team | T | A person registers the decision |
| Confirm to the sponsor what was registered, and mail the before and after when it is corrected | T | Sent automatically once a person registers or corrects it |
| Say when someone other than the person asked replied, and leave "who decided" blank | T | Compares the sender with the saved contact addresses; it does not prove identity |
| Spot a condition ("solo si…", "siempre que…") and its date in a reply | T | Fixed phrases, not AI; a person confirms or edits it, and can add who follows it up and mark it as met |
| Show replies that arrive after the decision was registered, marked "En disputa" | T | Nothing changes until a person corrects it or marks it as seen |
| Hand a decision to someone else, with its limit, and mail it to them | T | A person does it; the tower never reassigns by itself |
| Keep every reply, receipt and correction of a decision together in its record | T | |
| Silence the "stop the project" alert only when the person named in the charter, or their delegate, decides to continue | T | By the name typed or the saved email address; not proof of identity |
| Mark a message whose sender Gmail could not verify | T | |
| Forget a message on request: its text, its quotes and, if chosen, its words inside approved records | T | The original stays in the mailbox, and Google's version history of the Sheet may still hold it (?) |
| Give the sponsor a read-only link without messages, history or proposals | T | |
| Undo any change, and show who did what, when and from which message | T | |
| Warn when two people change the same thing | T | Nothing is overwritten silently |
| Report which connection broke and how to fix it | T | |

### Be extended by a student

| It can… | Sure? | Note |
|---|---|---|
| Take new cards written with any AI chat | T | A broken card shows its error and the rest keeps working |
| Take new data sources and new alert rules | T | |
| Return to the previous version if a change breaks it | D | Through Google's version list |
| Run on a free Google account and a free AI key | D | Limits in section 3 |

## 2. What it cannot do

### Sources

- Read attachments, photos, PDF, scanned documents, audio or video.
- Read WhatsApp.
- Read Outlook, Teams, Planner, Excel or SharePoint **directly**. All need a forward, a flow or a paste.
- Receive forwarded mail when a company blocks forwarding outside.
- Pick up meeting transcripts by itself. Someone must send the text.
- Read past 12,000 characters of one message. The rest is cut and the page says so.
- Tell you who wrote a Slack message.
- Let you rehearse what happens when a Power Automate flow stops sending. It notices silence, not the cause.
- Write back to Jira, Planner, Excel or the other Sheet. It only reads them.

### AI

- Guarantee the same reading twice. Two readings of one email gave different proposals in testing.
- Update the project alone. That is deliberate: a person always approves.
- Notice what nobody wrote down.
- Hide people's names or amounts, or recognise every kind of personal data.
- Answer free questions. There is no chat inside, also deliberate.
- Ask the sender to clarify a message.
- Learn from the proposals you reject. The team can write an instruction instead.
- Always tell "the committee approved it" from "someone asks for it". In testing the real AI filed approvals as requests; the page warns, and a person corrects it.
- Split one reply between two open requests reliably. It goes by matching words.

### Control and security

- Know who is using it. There is no login: people type their own name.
- Give different permissions to different people, or require two approvals.
- Limit damage from a leaked team link. Whoever holds it can read, change and erase everything until someone presses "Cambiar los enlaces".
- Serve as audit evidence. Anyone who can edit the Sheet can edit the history.
- Record who merely looked.
- Delete old messages on a schedule.
- Ask Google for less than full Gmail access. Use an account made only for the project.
- Work where a company blocks Apps Script or outside AI. The manual mode still needs Apps Script.

### Project management

- Handle several projects in one view.
- Show dependencies, a Gantt chart, or workload per person.
- Break a delivery down by site, region or store.
- Track money by line item, or separate committed, invoiced and paid. Money promised in a signed contract but not yet paid does not count.
- Mark a sale or a delivery as cancelled or lost, with its reason.
- Keep extra columns from your tables (customer, amount, probability) for your own cards.
- Recalculate your own alert rules for past weeks.
- Work by day. Everything is measured in project weeks.
- Approve many proposals in one click.
- Export to PowerPoint, PDF or Power BI. The Sheet can be downloaded, but its cells are text.

### Installation

- Install itself. Someone pastes four files; copying a finished Sheet brings the code but probably not the key, schedule or page (?).
- Update itself. A new version of the kit means pasting again; students' own cards live in separate files and survive.
- Move to another owner. The new owner installs it again.
- Remove Google's "unverified app" warning or the banner above the page (D).

## 3. Limits to plan for

| Limit | Value | Sure? |
|---|---|---|
| AI calls on a free key | 15 per minute per model, seen for real. The daily limit is unknown | AI |
| Messages read per pass | 5 every five minutes | T |
| Emails sent on a free account | 100 recipients a day | D |
| Scheduled run time on a free account | 90 minutes a day, 6 minutes per run. At one pass every five minutes, each pass can average about 18 seconds | D |
| Calls to Google services in one full pass | At most 51; the real duration is unmeasured | T |
| Time to open the page on real Google | Unmeasured | ? |
| Data on a free AI key | Google may use it and people may review it, so use invented data in class | D |
| Age | 18 or older for the AI key | D |

## 4. What must be checked on real Google

1. The full installation, with times.
2. The permission screen and the unverified app warning.
3. That a free account can publish the page to anyone with the link.
4. Opening the page from an account other than the owner's, and with two accounts signed in.
5. The five-minute schedule with real mail, and how long a pass takes.
6. The option buttons in the sponsor's email.
7. The page on a phone.
8. Publishing a new version and going back.
9. One real connection each: Jira, Slack, Teams.
10. Whether the daily AI limit is enough for a team's day.
11. Updating an installed tower to a newer version without losing its data. In the practice copy, a Sheet from an older version gets its missing columns by itself.

## 5. Google Apps Script or Cloudflare

Both use the same Google AI key. The difference is where the program lives.

| | Google Apps Script | Cloudflare |
|---|---|---|
| Read project email | Built in | Needs a domain of your own, or Google credentials you create by hand |
| Email the team or sponsor, free | 100 recipients a day | Only addresses verified in the account; anyone else needs the paid plan (D) |
| Run on a schedule | Every minute at most; 90 minutes a day | Yes, five schedules, 100,000 requests a day (D) |
| Store data | A Sheet everyone can open and understand | A database students cannot see without tools |
| Real login | No | Yes, a code sent by email (D) |
| Permission it needs | Full access to one Gmail account | None to anyone's mailbox |
| Call Jira, Slack, Teams, any AI | Yes | Yes |
| Hide keys | People who can edit the Sheet may see them | Cannot be read back once saved (D) |
| Accounts for a student | One: Google | Two: Cloudflare and Google. GitHub too, for the usual way of publishing |
| Install without a terminal | Yes, paste four files | Partly: an editor on the website; not tried for something this large (?) |
| Public apps, many users, own domain | Poor fit | Good fit |
| Automating Gmail, Sheets, Calendar, Drive | Excellent fit | Poor fit |

**What transfers either way:** scheduled reading, asking an AI for structured data, checking its answer against rules, human approval, logging and undo, webhooks, keys kept out of the page, and connecting tools through their interfaces.

**What does not:** from Apps Script, the names of Google's own functions. From Cloudflare, its database and publishing steps.

**What moving would cost.** The engine, screens, forms and AI logic do not touch Google. Three files do: `hoja.js` (storage), `ciclo.js` (schedule and mail) and `puerta.js` (page access and menu). A Cloudflare version replaces those three. The work already done is not lost.
