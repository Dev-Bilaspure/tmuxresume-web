export type DocLink = { slug: string; title: string };
export type DocSection = { title: string; pages: DocLink[] };

export const nav: DocSection[] = [
  {
    title: "Getting started",
    pages: [
      { slug: "", title: "Introduction" },
      { slug: "install", title: "Install" },
      { slug: "first-run", title: "First run" },
    ],
  },
  {
    title: "Using it",
    pages: [
      { slug: "after-a-reboot", title: "After a reboot" },
      { slug: "picker", title: "The picker" },
      { slug: "reopen", title: "Reopening what you closed" },
      { slug: "choosing-sessions", title: "Choosing what's recorded" },
      { slug: "completion", title: "Shell completion" },
    ],
  },
  {
    title: "Coding agents",
    pages: [
      { slug: "agents", title: "How agents come back" },
      { slug: "agents/claude-code", title: "Claude Code" },
      { slug: "agents/codex", title: "Codex" },
      { slug: "agents/opencode", title: "OpenCode" },
    ],
  },
  {
    title: "Features",
    pages: [
      { slug: "what-comes-back", title: "What comes back" },
      { slug: "pane-output", title: "Pane output" },
      { slug: "history", title: "History and snapshots" },
    ],
  },
  {
    title: "Reference",
    pages: [
      { slug: "reference/commands", title: "Commands" },
      { slug: "reference/configuration", title: "Configuration" },
    ],
  },
  {
    title: "Under the hood",
    pages: [
      { slug: "how-it-works", title: "How it works" },
      { slug: "testing", title: "How it's tested" },
    ],
  },
  {
    title: "Help",
    pages: [
      { slug: "troubleshooting", title: "Troubleshooting" },
      { slug: "faq", title: "FAQ" },
      { slug: "tmux-resurrect", title: "Moving from tmux-resurrect" },
      { slug: "uninstall", title: "Uninstall" },
      { slug: "contributing", title: "Contributing" },
    ],
  },
];

export const pages = nav.flatMap((section) => section.pages.map((page) => ({ ...page, section: section.title })));

export const docHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");

export const sourcePath = (slug: string) => `src/content/docs/${slug || "index"}.mdx`;
