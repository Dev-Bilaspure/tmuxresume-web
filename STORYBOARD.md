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
| Night | `#0A0E13` | the space everything floats in: deep blue, never flat black |
| Panel | `#141B23` | glass panes and docs code blocks |
| Raised | `#18212B` | status bars and raised surfaces |
| Saved | `#3FB950` | recorded, safe, restored (the logo's green) |
| Pending | `#E3A33B` | a removal waiting out its 15-second grace |
| Powered off | `#56606B` | gone, dark, not running |
| Text | `#E6EDF3` / `#8B98A5` | primary and secondary text |

Terminal content uses a small syntax palette (blue `#79C0FF`, violet
`#D2A8FF`, green, red) so it reads as real terminal output. Status bars are
tmux-dark: raised night with the session name in green.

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

The landing page is for the "wow": an engineer should *feel* that their work
comes back, not read how. Mechanics (the 2-second check, the 15-second grace,
retention tiers in detail) belong in the docs.

One 3D world, one pinned canvas, one camera. Scrolling flies the camera
through three chapters. Captions are plain HTML, so they're instant, readable
and searchable, and they work like film subtitles: a fixed band near the
bottom, fading in and out with the story, over a soft floor fog. The camera
frames every captioned moment with the scene above that band, so text never
sits on top of terminal text. Every character in the scene is a real
glyph on a monospace grid.

The scene lives in a room: a deep night backdrop with a soft light that dies
when the power is cut, dust drifting in the depth for parallax, a glossy floor
that reflects the session, and a restrained glow on lit text.

The navigation is a tmux status bar fixed at the bottom:
`[tmuxresume] 1:reboot 2:sessions 3:rewind 4:install`.

### Chapter 1: reboot

The session **shop** (Claude Code on a failing checkout, the editor on
`src/cart.js`, the dev server with a red `500`) floats as panes of glass at
different depths, the other windows stacked behind.

1. **Arrival.** The camera pulls back from a close-up of the Claude pane to
   reveal the whole session to the right of the headline. It's alive: Claude
   finishes its reply, a request lands in the log, the cursor blinks, the
   session leans toward the pointer.
2. **The headline fades** while the camera holds, then the session glides to
   the centre.
3. **Power cut.** The lights flicker and die, the room goes dark, and every
   character tumbles off its pane into a slowly swirling cloud. *Then you
   restart.*
4. **One command.** `tmuxresume resume shop` types itself in the dark; a ring
   of light pulses out.
5. **Rebuild.** The characters fly home on curved paths, status bar first,
   glass re-forming beneath them, and a sweep of light crosses the panes as
   the power returns. `npm run dev` waits at the prompt. *Exactly as you left
   it.*

### Chapter 2: sessions

The camera pulls far back and up: shop is one of several sessions floating in
the dark (api with Codex, notes with OpenCode, infra, ml, dotfiles), lighting
up one by one. Every two seconds a ring of green light ripples out across the
floor and each session's glass flashes as it passes: the watcher saving.

Captions: *Every session.* / *Every agent.* / *Saved every two seconds.*

### Chapter 3: rewind

The camera swings to the side: behind shop stand its past states as glass
layers receding into the dark, labelled *now*, *10 minutes ago*, *1 hour ago*,
*this morning*, *yesterday*. Scrolling flies the camera back through them, each
layer fading as you pass through it.

Captions: *Rewind.* / *Back to this morning, or yesterday.*

### Then: install

Install commands, the comparison with tmux-resurrect, and links, on a plain
section that covers the scene.

### Phones, reduced motion and no WebGL

- **Phones:** the same flight with the camera further back, fewer dust
  particles, lighter glow, and a veil behind the headline.
- **Reduce motion:** no flights, cloud or flicker; each chapter shows its key
  frame with crossfades.
- **No WebGL:** still images of the key frames.
- The canvas is hidden from screen readers; every point it makes is in the
  captions.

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

1. ~~Project setup, tokens, fonts, status bar, static hero.~~
2. ~~The reboot chapter.~~
3. ~~The sessions and rewind chapters, atmosphere and glow.~~
4. ~~The install section's finish: comparison, links, a closing moment.~~
5. ~~Phones, reduced motion, no WebGL; Lighthouse in CI.~~
6. ~~Deploy to tmuxresume.vercel.app.~~
7. The docs, once the landing page is solid; then the README slims down in
   the Go repo.
8. The guides, one at a time.
