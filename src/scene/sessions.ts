import { highlight } from "./highlight";
import type { Vec3 } from "./timeline";
import { box, spread, type Line, type Segment, type Session } from "./text";

const cols = 96;
const rows = 28;

const prompt = (dir: string): Segment[] => [[`${dir} `, "blue"], ["$ ", "saved"]];

function windows(list: string): Segment[] {
  const [first, ...rest] = list.split(" ");
  return [[first, "text"], rest.length ? ` ${rest.join(" ")}` : ""];
}

function mini(name: string, tabs: string, left: Line[], top: Line[], bottom: Line[]): Session {
  return {
    cols,
    rows,
    cell: { w: 1, h: 2.1 },
    panes: [
      {
        x: 0, y: 27, cols, rows: 1, z: 2, rank: 0, surface: "status", tone: "dim",
        lines: [spread([[`[${name}] `, "saved"], ...windows(tabs)], [`"${name}" 14:32`], cols)],
      },
      { x: 0, y: 0, cols: 48, rows: 27, z: 0, rank: 1, active: true, lines: left },
      { x: 49, y: 0, cols: 47, rows: 14, z: -4, rank: 2, lines: top },
      { x: 49, y: 15, cols: 47, rows: 12, z: -2, rank: 3, lines: bottom },
    ],
  };
}

const api = mini(
  "api",
  "1:agent* 2:server 3:load",
  [
    ...box(48, [[[">_", "violet"], " Codex"], [["directory: ~/code/api", "dim"]]]),
    "",
    [["› ", "dim"], "add rate limiting to POST /v1/orders"],
    "",
    [["• ", "saved"], "Explored"],
    [["  └ Read middleware.go, routes.go", "dim"]],
    "",
    "• Added a token bucket per API key in",
    "  middleware/ratelimit.go and applied it",
    "  to the orders routes.",
    "",
    [["• ", "saved"], "Ran go test ./..."],
    [["  └ ok  api/middleware  0.41s", "dim"]],
    [["    ok  api/routes      0.88s", "dim"]],
    "",
    "• Requests over 20 a second now get a 429",
    "  with a Retry-After header.",
    "",
    [["› ", "dim"]],
  ],
  [
    [...prompt("~/code/api"), "go run ./cmd/api"],
    [["14:20:11 ", "dim"], "listening on :8080"],
    [["14:31:02 ", "dim"], "POST /v1/orders ", ["201", "saved"], " 12ms"],
    [["14:31:02 ", "dim"], "POST /v1/orders ", ["201", "saved"], " 9ms"],
    [["14:31:03 ", "dim"], "POST /v1/orders ", ["429", "error"], " 1ms"],
    [["14:31:03 ", "dim"], "POST /v1/orders ", ["429", "error"], " 1ms"],
  ],
  [
    [...prompt("~/code/api"), "./load.sh orders"],
    "Status code distribution:",
    ["  [", ["201", "saved"], "] 120 responses"],
    ["  [", ["429", "error"], "] 80 responses"],
  ],
);

const notes = mini(
  "notes",
  "1:agent* 2:edit",
  [
    [["opencode", "violet"], ["  ~/notes", "dim"]],
    "",
    [["> ", "dim"], "turn yesterday's incident log into a"],
    "  postmortem",
    "",
    [["● ", "saved"], "Read incidents/2026-12-14.md"],
    [["● ", "saved"], "Read checkout/alerts.md"],
    [["● ", "saved"], "Write postmortems/checkout-500s.md"],
    "",
    "The postmortem covers the timeline, the",
    "root cause (expired discount codes) and",
    "three follow-ups with owners.",
    "",
    [["┃ ", "saved"]],
  ],
  [
    [["# Checkout 500s, 14 December", "violet"]],
    "",
    [["## Timeline", "violet"]],
    [["- ", "dim"], "09:12 alerts fire for POST /checkout"],
    [["- ", "dim"], "09:20 traced to expired discount codes"],
    [["- ", "dim"], "09:41 fix deployed, errors stop"],
    "",
    [["## Follow-ups", "violet"]],
    [["- [ ] ", "dim"], "test for expired codes"],
    [["- [ ] ", "dim"], "alert on NaN totals"],
  ],
  [
    [...prompt("~/notes"), "git status --short"],
    [[" M ", "blue"], "incidents/2026-12-14.md"],
    [["?? ", "saved"], "postmortems/checkout-500s.md"],
  ],
);

const infra = mini(
  "infra",
  "1:plan* 2:pods 3:bastion",
  [
    [...prompt("~/infra"), "terraform plan"],
    "",
    "Terraform will perform the following",
    "actions:",
    "",
    [["  # aws_db_instance.shop", "text"], " will be updated"],
    [["  ~ ", "violet"], 'resource "aws_db_instance" "shop" {'],
    [["      ~ ", "violet"], 'instance_class = "db.t4g.medium"'],
    [["                    -> ", "violet"], '"db.t4g.large"'],
    [["        # (24 unchanged attributes hidden)", "dim"]],
    "    }",
    "",
    ["Plan: 0 to add, ", ["1 to change", "violet"], ", 0 to destroy."],
  ],
  [
    [...prompt("~/infra"), "kubectl get pods -n shop"],
    [["NAME                      READY   STATUS", "dim"]],
    ["api-7c9f8d6b5-2xkqp       1/1     ", ["Running", "saved"]],
    ["api-7c9f8d6b5-9lmzt       1/1     ", ["Running", "saved"]],
    ["checkout-5d8b7f9c4-h2v8r  1/1     ", ["Running", "saved"]],
    ["worker-6f4c8d7b9-qq7wn    1/1     ", ["Running", "saved"]],
  ],
  [
    [...prompt("~/infra"), "ssh bastion"],
    [["Last login: Mon Dec 14 18:02 from 10.0.4.17", "dim"]],
    [["bastion ", "blue"], ["$ ", "saved"], "uptime"],
    " 14:32  up 41 days,  load average: 0.21",
  ],
);

const ml = mini(
  "ml",
  "1:train* 2:code 3:gpu",
  [
    [...prompt("~/ml"), "python train.py --epochs 12"],
    "epoch  1/12  loss 2.412  acc 0.318",
    "epoch  2/12  loss 1.876  acc 0.452",
    "epoch  3/12  loss 1.433  acc 0.574",
    "epoch  4/12  loss 1.141  acc 0.661",
    "epoch  5/12  loss 0.968  acc 0.719",
    "epoch  6/12  loss 0.874  acc 0.756",
    "epoch  7/12  loss 0.802  acc 0.781",
    "",
    [["██████████████████", "saved"], ["░░░░░░░░░░░░", "dim"], "  58%  eta 41m"],
  ],
  [
    ...[
      "def train(model, loader, epochs):",
      "    for epoch in range(epochs):",
      "        for batch in loader:",
      "            loss = model.step(batch)",
      "        log(epoch, loss)",
      "    return model",
    ].map(highlight),
  ],
  [
    [...prompt("~/ml"), "gpustat"],
    [["GPU  util  memory", "dim"]],
    ["  0  ", ["97%", "saved"], "   38.1 / 40.0 GiB"],
  ],
);

const dotfiles = mini(
  "dotfiles",
  "1:edit* 2:git",
  [
    [["~/.tmux.conf", "dim"]],
    "",
    ["set -g prefix ", ["C-a", "blue"]],
    ["set -g mouse ", ["on", "blue"]],
    ["set -g base-index ", ["1", "blue"]],
    "",
    ["set -g @plugin ", ["'tmux-plugins/tpm'", "blue"]],
    ["set -g @plugin ", ["'Dev-Bilaspure/tmuxresume'", "blue"]],
    "",
    ["run ", ["'~/.tmux/plugins/tpm/tpm'", "blue"]],
  ],
  [
    [...prompt("~/dotfiles"), "git log --oneline"],
    [["a41c9e2 ", "violet"], "nvim: switch to lazy.nvim"],
    [["7d0b3f1 ", "violet"], "zsh: add fzf history search"],
    [["c92e8aa ", "violet"], "tmux: turn on mouse"],
  ],
  [
    [...prompt("~/dotfiles"), "brew upgrade"],
    [["==> ", "blue"], "Upgrading 2 outdated packages:"],
    "ripgrep 14.1.0 -> 14.1.1",
    "fzf 0.56.3 -> 0.57.0",
  ],
);

export type Placed = { session: Session; position: Vec3 };

export const constellation: Placed[] = [
  { session: api, position: [-185, 55, -150] },
  { session: notes, position: [190, 80, -210] },
  { session: infra, position: [-270, -40, -330] },
  { session: ml, position: [250, -30, -380] },
  { session: dotfiles, position: [-40, 130, -470] },
];
