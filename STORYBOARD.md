# tmuxresume.vercel.app — storyboard

The site has three parts with different jobs:

| Part | Where | Job |
| --- | --- | --- |
| **The journey** | `/` | make an engineer feel, within seconds, that their work would come back, then get them to install or star |
| **The docs** | `/docs` | the full reference: how to install, use and configure every feature |
| **The guides** | `/guides` | articles written around what people search for, to be found on Google |

Audience: engineers who live in tmux, many running Claude Code, Codex or
OpenCode in their panes. They judge craft, speed and honesty.

The rule for every visual: **space and movement must explain something real
about tmuxresume, with the real numbers.** Depth is time, separation is
structure, particles are your work being saved and restored. Nothing moves
just to look impressive.

---

## 1. Design system

### Colour carries meaning

The same colour means the same thing everywhere, on the journey and in the
docs, so the visuals read without labels.

| Name | Hex | Means |
| --- | --- | --- |
| Night | `#0D1218` | the space everything floats in: deep blue, never flat black |
| Panel | `#141B23` | glass panes, raised surfaces, docs code blocks |
| Saved | `#3FB950` | recorded, safe, restored (the logo's green) |
| Pending | `#E3A33B` | a removal waiting out its 15-second grace |
| Powered off | `#56606B` | gone, dark, not running |
| Text | `#E6EDF3` / `#8B98A5` | primary and secondary text |

Terminal content uses a small syntax palette (blue `#79C0FF`, violet
`#D2A8FF`, green, amber) so it reads as real terminal output. The tmux status
bar is tmux's own green on black.

### Type

- **Mona Sans** (GitHub, open licence) for headings and body; its width axis
  is used deliberately, headlines expanded and tight.
- **Monaspace Neon** (GitHub, open licence) for everything terminal: pane
  contents, commands, the status bar, code in the docs.
- No all-caps labels, no eyebrow text above headings, no single highlighted
  word in a headline.

### Words

Plain, specific, active voice. Buttons say exactly what happens: "Copy
command", "Star on GitHub", "Reboot", "Run tmuxresume resume shop". No
invented numbers ("saves 20 minutes"); steps are counted, timings come from
the code.

---

## 2. The journey (`/`)

One 3D world and one camera for the whole page. Scrolling moves the camera
along a choreographed path; each stop explains one thing. Text sits in plain
HTML above the 3D, so it's instant, readable and searchable.

The session that appears throughout is **shop**: a Claude Code conversation
about a failing checkout (left pane), the editor on `src/cart.js` (top right),
the dev server log with a red `500` on `POST /checkout` (bottom right), and the
status bar `[shop] 1:code* 2:tests 3:db`. Every character is a real glyph on a
monospace grid, like a real terminal, rendered in WebGL.

A tmux status bar fixed at the bottom of the screen is the navigation:
`[tmuxresume] 1:reboot 2:by-hand 3:watcher 4:history 5:agents 6:lab 7:install`,
the current window highlighted as you travel.

Scroll positions below are in viewport heights (vh) and are a starting point
for tuning.

### Stop 1: arrival (0 vh)

**HTML, painted instantly:**

> **Your tmux sessions survive the reboot.**
>
> tmuxresume saves every session within seconds and brings it back after a
> restart: windows, panes, directories, and the Claude Code, Codex and
> OpenCode conversations running in them.
>
> `brew install Dev-Bilaspure/tap/tmuxresume`  [Copy command]  [Star on GitHub]

**3D, fading in once loaded:** the camera starts close on the glowing Claude
pane, as if it were your own screen, then slowly pulls back over three seconds
to reveal the whole session floating in the dark: each pane a slab of glass
with real depth between them, the other windows stacked behind like an
exploded view, light spilling from the text onto the slabs. It is alive: the
cursor blinks, Claude streams a line, a log line arrives. On desktop the
session leans gently toward the pointer.

### Stop 2: the power cut (0 → 150 vh)

Scrolling cuts the power. The status bar clock stops, the light drains out of
the text, and every character lifts off its slab. They become a cloud swirling
around the camera: near ones rushing past, far ones drifting, real parallax.
The camera drifts forward through the debris. The glass slabs fade to dark
outlines, then to nothing.

Caption, small: *Then you restart.*

### Stop 3: one command (150 → 220 vh)

Darkness, with the cloud settled into a faint haze far away. A single command
line hangs in space in front of the camera and types itself as you scroll:
`tmuxresume resume shop`. Enter: a pulse of light runs out from it into the
haze.

### Stop 4: the rebuild (220 → 320 vh)

The characters swarm back along curved paths and land in their exact cells:
the status bar first, then each pane, slabs re-forming beneath them as they
fill. Light returns. In the Claude pane, `claude --resume 4f2a91c7` appears,
then the conversation scrolls back in. The editor reopens on the same file.
The dev server pane shows its previous output, with `npm run dev` typed at the
prompt and the cursor waiting, because tmuxresume never runs commands behind
your back.

Caption: *Exactly as you left it.*

Accuracy: Claude is resumed by its conversation id; the editor is restarted
because editors are on the list of programs safe to start again; the dev
server is typed, not run.

### Stop 5: by hand (320 → 400 vh)

The session turns slowly, dimmed, while an HTML panel compares the two ways to
recover from a reboot.

Left, "Rebuilding by hand", ticking itself off as you scroll:

1. Start tmux and recreate the shop session
2. Recreate the code, tests and db windows
3. Split the panes the way they were
4. `cd` into the right folder in every pane
5. Reopen `src/cart.js` in the editor
6. Find the Claude conversation you were in
7. `claude --resume` it
8. Restart the dev server
9. Remember what you were in the middle of

Right, "With tmuxresume": `tmuxresume resume shop`.

### Stop 6: the watcher (400 → 560 vh)

The camera swings round to the side of the session. Beneath it, a rail of
light runs away into the distance: time. The scroll drives the clock through
40 seconds of the session's life.

- A pulse runs along the rail every **2 seconds**: the watcher checking the
  panes.
- At 0.7 s the session gains a pane. At the next pulse (2 s) a translucent copy
  of the whole session is printed onto the rail: a snapshot, glowing
  **Saved** green. Additions are saved at the next check.
- At 12 s a pane is closed on purpose. It lifts off and hovers as an **amber
  ghost** with a ring counting down 15 seconds. At 27 s the ring closes, the
  ghost fades and a new copy is printed: the close is recorded.
- At 30 s the shutdown begins. Panes peel away at 30.4 s, 30.9 s, 31.3 s and
  31.8 s, each becoming an amber ghost with its own countdown.
- At 33 s a wall of darkness sweeps along the rail: the power goes off. Every
  ghost vanishes with its countdown unfinished. Nothing of the teardown was
  printed.
- The last copy on the rail, the session minus only the pane closed on
  purpose, keeps glowing: the last good state.

HTML caption, updating at each event, then settling on: *Shutting down closes
programs one by one. tmuxresume saves anything you add at the next check, but
holds back a removal until it has lasted 15 seconds. A shutdown never gets
that far, so the last good state survives.*

### Stop 7: history (560 → 680 vh)

The camera turns to look back along the rail. Every saved snapshot stands
behind the session as a layer of glass receding into depth:

- the last **20** snapshots close together;
- the last snapshot of each **hour** for a day, spaced further apart;
- the last snapshot of each **day** for a week, far in the distance.

Scrolling flies the camera back through the layers, and the session morphs
into how it looked at each moment: this morning two windows, at lunch three
panes, now four. An HTML line shows the command for the layer you're passing:
`tmuxresume resume shop --snapshot 20261213T094758.562Z --as shop-morning`.

Caption: *Older snapshots are kept too, so a busy afternoon doesn't push out
yesterday's layout.*

### Stop 8: agents (680 → 760 vh)

The camera returns to the front. The Claude Code, Codex and OpenCode panes fan
out, each tied by a thread of light to a small capsule holding its
conversation, labelled with the id. The threads pull taut and the
conversations flow back into the panes.

| Agent | Restored with | Found by |
| --- | --- | --- |
| Claude Code | `claude --resume <id>` | the session file Claude keeps for each running instance |
| Codex | `codex resume <id>` | the pane title matched against Codex's list of threads |
| OpenCode | `opencode --session <id>` | the pane title looked up in OpenCode's database |

Caption: *When tmuxresume can't tell which conversation a pane had, it opens
the agent's own picker rather than guessing. Flags like `--model` come back
too.*

### Stop 9: the lab (760 → 860 vh)

The 3D world dims and holds still behind a hands-on simulation in plain HTML,
labelled permanently: *Simulation: this runs in your browser, not the real
tmuxresume.*

1. **Close pane**, then **Open picker** (`prefix + R`) and bring it back from
   "Closed recently".
2. **Reboot**, then **Run tmuxresume resume shop**: the Claude pane comes back
   on its conversation.
3. The dev server: `npm run dev` waiting at the prompt.

Works with keyboard and touch.

### Stop 10: every session (860 → 960 vh)

The camera pulls far back. The shop session is one of several floating
together in the dark (shop, web, notes, api), each glowing Saved green.

Then the HTML closing section:

- Install tabs: Homebrew, TPM, packages, `go install`, each with a copy button
  and the one follow-up step, `tmuxresume init`.
- "Compared with tmux-resurrect and tmux-continuum": the honest table,
  including what they do well.
- Links: GitHub (with the star count, fetched at build time), docs, guides.

### Phones, reduced motion and no WebGL

- **Phones:** the same journey with a narrower session (80 columns), fewer
  particles, gentler camera moves and a lighter glow. The lab is full-width.
- **Reduce motion:** no camera flights or particle clouds. Each stop shows its
  key frame, with crossfades between them; captions and diagrams carry the
  same information.
- **No WebGL:** still images of the key frames.
- The 3D canvas is hidden from screen readers; everything it shows is also in
  the HTML.

---

## 3. The docs (`/docs`)

The full reference. Calm, fast and readable: no 3D, but the same colours and
type, so it's one product.

Every page has a sidebar, an on-page table of contents, copy buttons on
commands, and "Edit this page on GitHub". Search runs entirely in the browser
(Pagefind, indexed at build time).

| Section | Pages |
| --- | --- |
| Getting started | Install (Homebrew, TPM, packages, `go install`); First run with `tmuxresume init` |
| Using it | Restoring sessions; The picker; Restore on start; Reopening closed panes and windows |
| Coding agents | Claude Code; Codex; OpenCode: how each is found and resumed, and which flags carry over |
| Features | Pane output; History and snapshots; Commands that wait for Enter |
| Reference | Configuration (every setting); Commands (every command and flag); Environment variables |
| Under the hood | How the watcher works; Why shutdowns don't overwrite your sessions |
| Help | Troubleshooting with `doctor`; FAQ; Moving from tmux-resurrect; Uninstall |

**Pages that can't go stale:** the Commands page is generated from the help
text of the latest release, and the Configuration page from its commented
config template, both at build time.

**Where the truth lives:** the docs become the full reference. The README in
the Go repo becomes the strong overview (what it is, the demo GIF, install,
the essentials, the comparison) with links into the docs for depth. That
change is made in the Go repo once the docs are live.

---

## 4. The guides (`/guides`)

Articles written around one search each, linking into the docs and to the
repo. Published here first; cross-posted to dev.to and Hashnode marked as
copies of the original, so search credit builds up on this site.

First guides:

1. How to restore tmux sessions after a reboot (and your Claude Code
   conversations)
2. A tmux-resurrect alternative: why tmuxresume exists
3. Never lose a Claude Code session in tmux again
4. Why saving tmux on a timer loses your work: the shutdown problem
5. How tmuxresume works out which Codex thread is in which pane

---

## 5. How it's built

- **Next.js** (App Router) exported as static files, **pnpm**, TypeScript.
- **CSS modules** with custom properties: no utility framework, so styles stay
  deliberate and specificity flat.
- **React Three Fiber** on **three.js**, with **postprocessing** for one
  restrained glow pass, and **GSAP ScrollTrigger** tying the camera and scene
  to the scroll.
- **The session renderer:** every character is one instance of a single
  instanced mesh, on a monospace grid, drawn from a glyph atlas built from
  Monaspace at load. The power cut, the cloud and the rebuild run in the
  shader from a few progress values, so they stay smooth on phones. A full
  session is about 4,000 characters; with the history layers, under 20,000.
- **Glass slabs, the rail, threads and capsules** are simple geometry with
  shared materials.
- **One canvas** for the whole homepage, rendering only while on screen and
  while the tab is visible.
- **Docs and guides:** MDX, highlighted at build time, with Pagefind search.
- No README GIF anywhere: every visual is live.
- Hosted on Vercel's free tier at **tmuxresume.vercel.app**.

## 6. Performance budget

Checked by Lighthouse in CI on every pull request; a broken budget fails the
check.

| Measure | Budget |
| --- | --- |
| LCP (the headline is the largest element) | under 1.8 s lab; mobile throttled under 2.5 s |
| CLS | under 0.05 |
| INP | under 150 ms |
| JavaScript before the page is usable | the Next.js and React runtime (about 175 KB compressed) plus under 20 KB of our own; none of it blocks the headline |
| 3D code, loaded after first paint | under 300 KB compressed |
| Docs and guides pages | no 3D code at all |
| Fonts | two subset woff2 files, preloaded, no layout shift |

## 7. Build order

1. Project setup, design tokens, fonts, the status bar, and the static hero
   (fast first paint, all real text).
2. **Prototype: the session renderer, the power cut and the rebuild** (stops
   1 to 4). Reviewed before going further.
3. Stops 5 to 10.
4. Performance, accessibility and reduced-motion pass; Lighthouse in CI.
5. Deploy to tmuxresume.vercel.app.
6. The docs, with the generated reference pages; then the README slims down
   in the Go repo.
7. The guides, one at a time.
