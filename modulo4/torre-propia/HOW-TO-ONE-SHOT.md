# How a team learns to build a tower like ours in a few prompts

We spent days getting to a good control tower. This page works backwards from it: what the AI had to be told, what the folder around it had to hold, and which of that is a skill students can use on another problem.

**The folder in this directory is our answer key and backup. It is not the lesson.** Handing it over with a prompt to paste teaches little. Writing one is the skill.

## 1. What we measured

Six sessions with no memory of the project each received different material and built a tower. We then ran each tower with a real AI (Gemini) on a practice copy of Google, with invented data.

- **Core path:** ten steps, from an email arriving to a person approving and the number changing, including an AI outage.
- **Ten messages:** how many the tower's AI read exactly as expected. This moves by one to three messages between runs of the same tower.

| What the builder received | Time to build | Core path | Ten messages |
|---|---|---|---|
| One paragraph, first version | 15 min | 10 of 10 | 8 and 9 |
| One paragraph, second version | 20 min | 9 of 10 | 8, 10 and 10 |
| A request written by a simulated student with the eight-part card | 20 min | 10 of 10 | 7 and 7 |
| That student's request, with Claude first helping write the folder | 15 + 32 min | 9 of 10 | 10 |
| Our full folder, earlier version | 22 min | 10 of 10 | 6 to 8 |
| Our full folder, final version | 28 min | 10 of 10 | 5, then 7 after a fix |

The missing step in both 9s is the same: the tower never emailed the team that something was waiting for approval. All six also received our list of tab and function names and our ten example messages, so "one paragraph" is not a cold start.

**Correction.** We earlier reported that the one-paragraph tower passed 15 of 72 checks. That was our error: the practice AI understood only one request format, so a tower that chose another format failed about twenty checks at once. Measured fairly, it works.

**What this means**

- A clear request plus names and examples is enough to get the core working in about 20 minutes. Students can reach it with their own words.
- Our full folder did not make the AI read messages better. What it gives is control: the tower uses the rules, wording and screens we decided, and the same checks can be run on every version.
- The missing email was found by running the tower, not by reading the code. That is why testing is a skill of its own.

## 2. Seven principles

| Principle | The question to ask on any project | What we saw |
|---|---|---|
| 1. Decide before you ask | What would the AI have to guess here? | Two towers never told the team there was something to approve. |
| 2. Get one real case working first | What happens to one message, from start to finish? | We measured this path first, because it is what makes it a tower. All six builds completed at least nine of its ten steps. |
| 3. Split the work | What does the AI propose, the code calculate, a person decide? | The AI missed one to five messages in ten in most runs. Nothing wrong was saved, because a person approves. |
| 4. Teach with examples and count the misses | What is the right answer for these ten real messages? | The AI wrote "14.5%" where a number was needed. We only saw it by comparing answers. One added sentence fixed it. |
| 5. Research the place before building | What is odd about where this will live? | See section 5. It made no difference on practice Google. We expect it to matter on real Google, and have not tested that. |
| 6. Break it on purpose | What if the AI is down, or the message lies? | Builders found the visual faults only by using the page after every check had passed. |
| 7. Fix the folder, not only the chat | Where do I write this so it does not happen again? | The "14.5%" sentence now lives in the folder, with its own check. |

## 3. What a request has to say

Eight parts. Each one takes a decision the AI would otherwise guess.

| Part | Question it answers | In our request |
|---|---|---|
| Result | What happens without anyone asking? For whom? | "Every five minutes it reads what arrived… on Monday it sends the sponsor a summary." |
| One full case | What happens to one real message, step by step? | Message → AI proposes with the exact quote → a person approves → the number and color change |
| Who decides | What does the AI propose, the code calculate, a person approve? | "Only then is it saved." |
| Never | Which five failures would be serious? | A lost message. An invented number. A failure nobody sees. |
| Names and examples | Where is the data, and what is the right answer? | "Names are already decided in `referencia`." |
| The place | Where will it live, and what is odd about that place? | A Google sheet; its oddities are in one file |
| If something is missing | Ask, stop or choose? | "Choose the simplest, write it in MEMORIA.md, continue." |
| Done | What must be seen working? | "The check has no failures and you used the page on a computer and on a phone." |

It also sets the order: **one message working from start to finish first, then everything else.**

The full prompt is in `carpeta/prompts.md`, number 2. The student version of this table, with an example from another project, is `tarjeta-del-pedido.md`.

## 4. What goes in the folder

| Piece | File | What belongs there | What does not |
|---|---|---|---|
| Harness | `CLAUDE.md` (one page) | What this is, what to read and when, the rules that are never broken, how to finish | Details. A long file gets skimmed. |
| Memory | `MEMORIA.md` | What we decided, what already failed, what is missing. Starts empty; Claude writes it. | Anything already in another file |
| Specification | `SPEC.md` | The path, the screens, what is out, and what must be seen working. The interview fills in the team's part. | How to program it |
| Context: data | `referencia/datos.md` | Every tab, column and function name | |
| Context: rules | `referencia/reglas.md` | When each color and alert appears | |
| Context: the AI | `referencia/ia.md` | The instruction, the answer format, and what the code checks before believing it | |
| Context: platform | `referencia/plataforma-google.md` | What Google does differently from what you expect | The only file that changes if we move to Cloudflare |
| Examples | `Ejemplo.gs` | A complete project and ten messages with the expected answer | |
| Repeated work | five skills | Interview, build, check, paste into Google, add something | Things done once |
| Limits | `.claude/settings.json` | Claude cannot edit the rules or the check to make them pass | |
| Proof | `prueba/` | A practice Google, a practice AI that can fail, and the check | |

Students write the specification, data, rules and examples for their own project, and start `CLAUDE.md` and `MEMORIA.md` nearly empty. The practice Google and the check are equipment: we lend them.

**Connectors.** Claude needs none to build. The tower itself needs three permissions: read the mailbox, write the sheet, call the AI with the team's key. The key goes in the sheet's menu, never in the chat.

## 5. The things that cost us days

These are the surprises now written in the folder. Without them, each one looks like a bug with no cause.

- Google turns "1-I2" into a date and "=" into a formula, even from an email.
- The web page returns nothing at all if one date slips into the answer.
- The page keeps running the last *published* version, not the last saved one.
- Two runs can overlap and read the same message twice.
- The free AI refuses or fails some calls every day. Without a second and third model, messages wait.
- The AI misses decisions phrased without the word "decide", and risks mentioned in passing. Two sentences in the instruction fixed both in our retests.
- A check can pass completely while the page hides a failure. Someone has to use the page.

## 6. What this does not prove

- **Real Google.** No tower built this way has been installed in a real Google account.
- **Real people.** The student was simulated. We do not know how long a team takes to write its request, rules and examples in class.
- **Another problem.** All builds were control towers. We have not tested the seven principles on a different kind of project.
- **Consistency.** Each kind of material was built once or twice, so small differences between rows mean little.
- **A known gap in ours.** With an empty sheet, "¿Qué cambia?" and "¿Quién decide?" show green. The overall state is gray.
