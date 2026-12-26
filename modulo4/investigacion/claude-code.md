# Claude Code for non-technical builders: latest advice (checked 26 Dec 2026)

## Sources
"Mirror" = the author's own X text, retrieved through api.fxtwitter.com because x.com blocks fetching.

| Key | Who, what, date | URL | Type |
|---|---|---|---|
| B-Dec | Boris Cherny, X thread and replies, 23 Dec 2026 | https://x.com/bcherny/status/2135821781680509089 | primary, mirror |
| B-Jan | Boris Cherny, X thread, 2 Jan 2026 | https://x.com/bcherny/status/2007179832300581177 | primary, mirror |
| TQ-X | Thariq Shihipar, X, 28 Dec 2025 | https://x.com/trq212/status/2005315275026260309 | primary, mirror |
| TQ | Thariq Shihipar, context engineering, 24 Jul 2026 | https://claude.dev/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models/ | primary |
| LH | Lydia Hallie, "Rethinking Claude Code best practices", 16 Dec 2026 | https://claude.dev/blog/rethinking-claude-code-best-practices/ | primary |
| AO-V | Addy Osmani, verification, 16 Nov 2026 | https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/ | primary |
| AO-O | Addy Osmani, Opus 5.6, 21 Dec 2026 | https://claude.dev/blog/getting-the-most-out-of-opus-5-6/ | primary |
| DOC | Claude Code docs, best practices (undated) | https://code.claude.com/docs/en/best-practices | primary |

## 1. The 12 habits that matter most

**1. Give Claude a way to check its work.** Have it run the app like a user and show proof.
"It's super important that Claude has a way to test its work end-to-end" (B-Dec).
*3 min:* ask for a feature, then "open the app, try it, send me a screenshot". Break it on purpose and repeat.

**2. Say what "done" looks like before building.** Write pass/fail checks in plain words, including what could look fine and be wrong.
"Give Claude something it can run that comes back pass or fail." (DOC; LH says the same).
*3 min:* turn "make a risk list" into three checks ("a risk with no owner shows red").

**3. Let Claude interview you, then build from the written spec in a new session.**
"start with a minimal spec or prompt and ask Claude to interview you using the AskUserQuestionTool" (TQ-X).
*3 min:* live, answer two of Claude's multiple-choice questions and open SPEC.md.

**4. Look at a plan before anything big or unclear.**
"A good plan is really important!" (B-Jan). Now situational: see section 2.
*3 min:* switch to Plan mode, read the plan, change one line, approve.

**5. Give the goal, not the steps, and aim bigger.**
"just give Claude a high level prompt the way you would a coworker." (B-Dec).
*3 min:* compare a ten-step prompt with goal, reason, limits and done.

**6. Show, don't describe.** Attach sketches, screenshots or an HTML mockup.
"Give it the sketch, photo or screenshot directly instead of describing it." (AO-O). "a HTML mockup of a design will generally produce better results than a description of the design or a screenshot." (TQ).
*3 min:* photograph a paper dashboard sketch and attach it.

**7. Keep CLAUDE.md (the project's standing notes) tiny.**
"Keep your CLAUDE.md lightweight and briefly describe what your repo is for, but spend most of the tokens on gotchas inside of the codebase." (TQ).
*3 min:* for each line ask "could Claude see this by itself?" Delete if yes.

**8. Restart instead of arguing.**
"after two failed corrections run `/clear` and write a better prompt instead of a third." (DOC). Also press Esc when it drifts; `/rewind` undoes Claude's file edits (not changes made by shell commands).
*3 min:* "two strikes, new chat".

**9. Use auto mode, but hard-block what you cannot undo.**
"I use auto mode for everything" (B-Dec). "if Claude gets this wrong once, can you take it back?" (LH). The docs warn auto mode "does not guarantee safety" (https://code.claude.com/docs/en/permission-modes).
*3 min:* sort six actions into "undoable" and "not". LH reports a study of 1,053 testers: about 14% caught a planted dangerous command; auto mode blocked 89%.

**10. Turn a repeated procedure into a skill**, starting with `verify`.
"The best way to do this is to create a skill called \"verify\" with instructions." (B-Dec).
*3 min:* ask Claude to write it, then run `/verify`.

**11. Treat the first result as a draft and get fresh eyes.**
"When you think you're done, treat that as your first draft. Have a fresh subagent critique it like a picky expert would, and then take another full pass." (AO-O, a prompt credited to Alex Albert). Limit the rounds; DOC: "A reviewer that's asked to find problems will always find *something*."
*3 min:* run one critique, pick two findings, ignore the rest.

**12. After a miss, ask what was missing.**
"what is the context Claude would have needed to do this better?" (B-Dec). Save the answer in CLAUDE.md, a docs file or a skill.
*3 min:* use it as the closing ritual of every class.

## 2. What changed in 2026 (a 2025 course would teach these wrongly)

| Old | Now |
|---|---|
| Long CLAUDE.md with folder tour, ALL CAPS | Remove code descriptions, "be thorough", all-caps; give the reason for each rule (LH) |
| Approve every step, or skip permissions | Auto mode is the default since August in the terminal and VS Code (LH, DOC); check the selector elsewhere |
| "Keep going", "think harder" | Set effort level; medium is the default on Opus 5.6 (AO-O, DOC) |
| Small hand-held steps | "give Claude big tasks and let it run", behind checks (LH) |
| Verifier and specialist subagents (B-Jan) | "I don’t use separate agents anymore. Let Claude figure it out." (B-Dec reply, https://x.com/bcherny/status/2135829829660647748). Docs and AO-O still use them for fresh-context review |
| Terminal tabs | Boris: "I don't use CLI much anymore"; he works in Projects in the desktop app, run in the cloud (B-Dec). Projects are beta, still rolling out (LH) |
| Plan mode for most sessions (B-Jan) | Still documented; less emphasized for current models |
| `#` to save memory in CLAUDE.md | Auto memory (TQ) |
| Manage context constantly | Less pressing with 1M context and auto-compaction; `/clear` between tasks still helps (DOC) |

Boris's most radical line: "Start by deleting your CLAUDE.md’s and other scaffolding, and turning off graph MCPs. Then see how the latest model does. Introduce it back bit by bit" (reply, https://x.com/bcherny/status/2135852965693190250). `/doctor` and `/context` help prune.

## 3. The first big prompt

1. **Interview first** (TQ-X, DOC). The docs' example: "I want to add rate limiting to the public API but haven't thought it through yet. Interview me until you could write the spec, then write it to SPEC.md."
2. **Build in a fresh session.** "so the build begins with a clean context and a written definition of done." (DOC)
3. **Put in the spec:** who and why; screens with a mockup; sample data; out of scope; edge cases; done checks; what it may touch; what needs your OK.
4. **Ask for ambition explicitly.** "One phrase that does still help is `be ambitious`." (DOC)
5. **Give the reason and the edge cases, not a pile of prohibitions.** Cat Wu: "when you’re prompting these models, you should always think: are there edge cases to the instruction that I’m giving it?" (fireside, third-party write-up, 21 Jul 2026, https://simonwillison.net/2026/Jul/21/cat-and-thariq/; secondary).
6. **For unattended work** (LH): "You're done when scripts/check.sh passes [...]", plus make small decisions yourself and say what blocks you.
7. **Expect a follow-up.** "Plan on sending a follow-up message" (AO-O), with specific improvements, not "improve it".

Anthropic's long-run harness work also expands a 1-4 sentence prompt into a full spec with a planner agent, and finds agents praise their own work too readily (24 Mar 2026, https://www.anthropic.com/engineering/harness-design-long-running-apps; primary).

## 4. CLAUDE.md, memory, skills, hooks, subagents

| Tool | Use it for | Limits and notes |
|---|---|---|
| CLAUDE.md | What Claude cannot see: purpose, gotchas, how to run and check | "target under 200 lines per CLAUDE.md file". It is context, not enforcement. AGENTS.md is read when there is no CLAUDE.md |
| Auto memory | Notes Claude keeps itself | First 200 lines or 25KB of MEMORY.md load each session |
| Skill (`.claude/skills/<name>/SKILL.md`) | Repeated procedures, or CLAUDE.md sections that grew into procedures | "Keep `SKILL.md` under 500 lines." Description cut at 1,536 characters: key use first |
| Hook / deny rule | Rules with no exceptions | "keep the enforced set small." (DOC) |
| Subagent | Noisy research, parallel work, independent review | Costs tokens; "not a smarter answer" (DOC) |

Memory: https://code.claude.com/docs/en/memory. Skills: https://code.claude.com/docs/en/skills (both primary, undated).

## 5. Teaching non-technical people

I found no Anthropic course or guide specifically for non-technical people building apps. Nearest (https://anthropic.skilljar.com): Claude Code 101 (developer-oriented, assumes editor/command line), Claude 101, Introduction to Claude Cowork, AI Fluency. Thariq, on non-technical staff using Claude Tag: "They’re not programmers, but Claude is a programmer" (secondary write-up above).

Course implications (my judgement, not Anthropic's):
- Teach in the desktop app's Code tab: no terminal or Node install needed; paid plan (Pro or higher) required; it has a preview pane (https://code.claude.com/docs/en/desktop-quickstart).
- Do not depend on Projects (beta).
- Watch usage limits: AO-O advises Pro users to start with a simple task.
- Engineering parts of LH (CI, CODEOWNERS, sandbox) are too much; keep checks, a verify skill and "what can't be undone".

## 6. Could not verify

- No transcript for Boris's YC Startup Library talk (https://www.ycombinator.com/library/UN-boris-cherny-we-cut-80-of-claude-code-s-prompt).
- "Delete your CLAUDE.md every six months" and "you don't need plan mode" surfaced only in search summaries: do not quote.
- Lydia Hallie's linked talk not watched; the 24 Nov shipping guide not read.
- Boris's text came through a third-party mirror; recheck on X before putting quotes on slides.
- Docs pages carry no date; features and menus change fast, so rehearse on the student plan and operating system.
