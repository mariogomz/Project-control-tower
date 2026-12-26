# Platform facts: Claude Code desktop on Pro (official pages, checked 26 Dec 2026)

Status: **C** confirmed · **X** contradictory between official pages (or risk) · **NF** not found.
Nothing was live-tested. Short URLs: `CC/` = https://code.claude.com/docs/en/ · `SC/` = https://support.claude.com/en/articles/

## Bottom line

1. Building locally in the Code tab works on Pro, with no Node, CLI or terminal.
2. **The "teammates use it with saved, shared data" step is not safe on Pro.** Link visitors can read but not write. Invited "Editor" writing data is undocumented. Test with two real Pro accounts before designing around it.

## 1. Code tab, installs, preview

| Item | St | Quote | Source |
|---|---|---|---|
| Included in Pro | C | "You need a Pro, Max, Ultra, Team, or Enterprise subscription" | CC/desktop-quickstart |
| No Node/CLI | C | "you don't need to install Node.js or the CLI to use the Code tab." | same |
| Git | C | Only for worktrees: "Sessions that run in their own worktree need Git." Old Windows builds (<1.49585.0) asked for it always: update. "Most Macs include Git by default." | CC/desktop |
| Git for Windows | C | "recommended... If Git for Windows is not installed, Claude Code uses PowerShell" | CC/setup |
| Python | NF | Desktop pages never say it is bundled or required. Anything run with `python3` needs it installed; assume students don't have it. | |
| Preview pane | C | "click a link to an HTML, PDF, or video file in Claude's reply to open it in the Browser pane." "Claude can start a dev server" (server needs its runtime installed) | CC/desktop |

## 2. Artifacts

| Item | St | Quote / fact | Source |
|---|---|---|---|
| Publish from Claude Code on Pro | C | "Artifacts are available on Pro, Max, Ultra, Team, and Enterprise plans and require a session signed in with /login." Private until shared. | CC/artifacts |
| Shared data | C for claude.ai; NF for Claude Code docs | "Storage is either personal or shared"; "Shared storage: Everyone sees and works with the same data." 100 MB, 25,000 documents. Claude Code docs name only connector calls and downloads as runtime capabilities, and say "For an internal tool that needs a backend, deploy it on your own infrastructure" | SC/17153992; CC/artifacts |
| File uploads | C, limited | "The artifact's owner and people in your organization who can edit it can upload." 20 MB/file, 5,000 files, 1 GB. Invited Editors: "only images and videos" | SC/17153992; SC/9547008 |
| Ask Claude in page | C | "usage counts against each person's own plan limits". Viewers must sign in | SC/17153992 |
| Connectors in page | C | "the call uses the account of the person viewing the page" | CC/artifacts |
| Page limits | C | External `fetch` fails (strict CSP); scripts from 6 CDNs; page ≤23 MiB | CC/artifacts |
| Share options on Pro | X | Help: "'Only people invited' or 'Anyone with the link'... invite them by email" (beta; up to 50 outside people; Viewer/Commenter/Editor). Code docs list only public links for Pro: "On Team and Enterprise plans, you can make someone an editor" | SC/9547008; CC/artifacts |
| Link visitors | C | "can read it once they sign in to Claude, but they can't change it." Connectors and Claude features "don't work for them". "On Pro... 'outside your organization' means anyone other than you." | SC/9547008 |
| Invited Editor on Pro | X | "Everything in Commenter, plus make changes", yet the data-writing role "Contributor (Team and Enterprise plans only) Change the artifact's data". Claude features "may not work for them"; "parts that use your connectors don't." | SC/9547008 |
| Invite mechanics | C | Each invitation accepted by one person; recipient needs a Claude account | SC/9547008 |

## 3. Connectors

| Item | St | Quote | Source |
|---|---|---|---|
| How to turn on | C | "Click + next to the prompt box... to add connectors"; or Customize/Plugins > Connectors | CC/desktop |
| Gmail, Calendar, Drive | C | "available for all users on Claude and Claude Desktop". Company Google admin may block. Drive: "Claude can change only files it created." | SC/10166901 |
| Slack, Notion, Atlassian (Jira) | C availability; NF vendor tier | "Web connectors are available for all users". Whether each needs a paid vendor plan or workspace-admin approval: not stated on pages checked | SC/11176164; claude.com/connectors/{slack,notion,atlassian} |

## 4. Limits

| Item | St | Quote / fact | Source |
|---|---|---|---|
| Time limits | C | "a five-hour limit and a weekly usage limit". $20/month. Shared across chat and Code. No published message counts | SC/8325606; SC/11145838 |
| See usage | C | "Click the usage ring"; Settings > Usage; `/status` | CC/desktop; SC/11145838 |
| Default model | C | Default for "Pro, Max, Ultra, Team, and Anthropic API" is "Opus 5.6". Consider switching to Sonnet to save quota (our inference) | CC/model-config |
| Hit mid-class | C | Wait for reset; enable usage credits (billed at API rates); upgrade; use a free "limit reset" if offered. Wrap-up allowance on Pro "up to once per weekly usage period" | SC/11145838; SC/12429409; SC/17007452 |

## 5. Sharing a login

**C, forbidden.** "You may not share your Account login information... You also may not make your Account available to anyone else." (anthropic.com/legal/consumer-terms). One Pro seat per student; no team logins.

## 6. Scheduled tasks

| Item | St | Quote | Source |
|---|---|---|---|
| Local weekly task | C | "only fires while the app is open and your computer is awake". Missed: "exactly one catch-up run" (7-day window) | CC/desktop-scheduled-tasks |
| Cloud routine | C | "available on Pro..."; research preview; runs on a fresh clone (files must be in GitHub); uses quota | CC/routines |

## 7. CLAUDE.md, memory, skills, plugins

| Item | St | Fact | Source |
|---|---|---|---|
| CLAUDE.md in folder | C | Read at every session start; desktop shows Instructions and Memory | CC/memory; CC/desktop |
| AGENTS.md | C | Read when there is no CLAUDE.md in or above the folder (v2.1.277+) | CC/memory |
| Auto memory / MEMORY.md | C, not portable | Lives in `~/.claude/projects/<project>/memory/`, outside the project folder, so a zip won't carry it | CC/memory |
| Project skills | C | `.claude/skills/<name>/SKILL.md` in the folder; type `/` to see them. `.agents/skills/` (our kit) is **NF** as a Claude Code location | CC/skills; CC/desktop |
| Plugins | C | Install from the + menu without a terminal. Custom plugin/skill ZIP can be uploaded to the claude.ai account on Pro and syncs to Claude Code | CC/desktop; SC/13837440; SC/12512180 |
| Folder-bundled plugin | C | Needs the workspace trust dialog accepted | CC/skills |

Recommendation: hand out a zip of a folder containing CLAUDE.md and `.claude/skills/`.

## 8. Modes (exact names)

**C:** "Manual", "Accept edits", "Plan", "Auto", "Bypass permissions" (the last needs a Settings toggle). Selector is under the prompt box or in the + menu. "If you pick Plan, it applies to this session only." Auto needs a recent model. Which mode a fresh desktop install starts in: **NF**; have students check the selector. (CC/desktop)

## 9. No install possible

| Option | St | Fact | Source |
|---|---|---|---|
| Claude Code web (claude.ai/code) | C | "Cloud sessions are available on Pro..." but the documented path is "Connect a GitHub repository"; no access to local folder | CC/web-quickstart |
| Phone (Claude app, Code tab) | C | Drives cloud sessions or a session on your own computer | CC/mobile |
| Artifact built in claude.ai chat | C | Browser only; supports storage; same Pro sharing limits | SC/17153992 |

## Live tests to run before finalising

1. Two Pro accounts: publish from Code tab a page with shared storage; invite the second as Editor, then Viewer, then public link. Who can write?
2. Same page: does the second person's upload and "ask Claude" work?
3. Clean Windows laptop without Git/Python/Node: open folder, preview, publish.
