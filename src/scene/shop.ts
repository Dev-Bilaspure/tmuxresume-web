import { highlight } from "./highlight";
import { box, spread, type Line, type Pane, type Segment, type Session } from "./text";

const cols = 132;
const rows = 38;
const prompt: Segment[] = [["~/code/shop ", "blue"], ["$ ", "saved"]];

const claude: Line[] = [
  ...box(66, [[["*", "violet"], " Claude Code"], [["  ~/code/shop", "dim"]]]),
  "",
  [["> ", "dim"], "checkout returns a 500 when the cart has a discount code"],
  "",
  "● I'll trace how the checkout total is calculated.",
  "",
  [["● ", "saved"], "Read(src/cart.js)"],
  [["  └ Read 48 lines", "dim"]],
  "",
  "● applyDiscount() returns undefined for an expired code, so",
  "  the total becomes NaN and validate() throws.",
  "",
  [["● ", "saved"], "Update(src/cart.js)"],
  [["  └ Updated src/cart.js with 2 additions and 1 removal", "dim"]],
  [["     22 - const discount = applyDiscount(cart.code)", "error"]],
  [["     22 + const discount = applyDiscount(cart.code) ?? 0", "saved"]],
  [["     23 + if (!discount) log.warn(\"expired code\", cart.code)", "saved"]],
  "",
  [["● ", "saved"], "Bash(npm test -- cart)"],
  [["  └ ✓ src/cart.test.js (6 tests)", "dim"]],
  "",
  { text: ["● Checkout now skips an expired code instead of failing."], at: 0.8, step: 0.022 },
  { text: ["  Want me to add a test for expired codes?"], at: 2.2, step: 0.022 },
  "",
  ...box(66, [[["> ", "dim"]]]),
  [["  ? for shortcuts", "dim"]],
];

const code = [
  'import { applyDiscount } from "./discounts.js"',
  'import { log } from "./log.js"',
  "",
  "export function total(cart) {",
  "  const subtotal = cart.items.reduce(",
  "    (sum, item) => sum + item.price * item.qty,",
  "    0,",
  "  )",
  "  const discount = applyDiscount(cart.code) ?? 0",
  '  if (!discount) log.warn("expired code", cart.code)',
  "  return Math.round((subtotal - discount) * 100) / 100",
  "}",
  "",
  "export function validate(order) {",
  "  if (Number.isNaN(order.total)) {",
  '    throw new Error("invalid total")',
  "  }",
  "  return order",
  "}",
];

const firstLine = 14;
const cursorLine = 22;

const editor: Line[] = [
  ...code.map((source, i): Line => {
    const n = firstLine + i;
    return [[`${String(n).padStart(3)}  `, n === cursorLine ? "text" : "dim"], ...highlight(source)];
  }),
  spread([["NORMAL", "saved"], "  src/cart.js"], [["22,3     Top", "dim"]], 65),
];

function request(method: string, path: string, status: number, ms: number): Segment[] {
  return [
    `${method.padEnd(5)}${path.padEnd(18)}`,
    [String(status), status >= 500 ? "error" : "saved"],
    [`${String(ms).padStart(5)}ms`, "dim"],
  ];
}

const server: Line[] = [
  [...prompt, "npm run dev"],
  "",
  [["> shop@1.4.0 dev", "dim"]],
  [["> node --watch server.js", "dim"]],
  "",
  "listening on http://localhost:3000",
  request("GET", "/", 200, 12),
  request("GET", "/cart", 200, 8),
  request("POST", "/checkout", 500, 41),
  [["TypeError: invalid total", "error"]],
  [["    at validate (src/cart.js:29:11)", "dim"]],
  [["    at checkout (src/routes.js:18:5)", "dim"]],
  [["Restarting 'server.js'", "dim"]],
  "listening on http://localhost:3000",
  { text: request("POST", "/checkout", 200, 23), at: 3.2 },
  { text: [...prompt, "npm run dev"], when: "after" },
];

const tests: Line[] = [
  [...prompt, "npx vitest"],
  "",
  [[" ✓ ", "saved"], "src/cart.test.js (6 tests) 14ms"],
  [[" ✓ ", "saved"], "src/discounts.test.js (4 tests) 6ms"],
  [[" ✓ ", "saved"], "src/routes.test.js (9 tests) 31ms"],
  "",
  [[" Test Files  ", "dim"], ["3 passed", "saved"], " (3)"],
  [["      Tests  ", "dim"], ["19 passed", "saved"], " (19)"],
  [["   Duration  ", "dim"], "412ms"],
  "",
  [[" Waiting for file changes...", "dim"]],
];

const db: Line[] = [
  [["shop=# ", "blue"], "select code, expires_at from discounts order by expires_at desc limit 4;"],
  "  code   |     expires_at",
  "---------+---------------------",
  " WINTER  | 2027-01-31 23:59:59",
  " FRIENDS | 2026-12-24 23:59:59",
  " AUTUMN  | 2026-11-30 23:59:59",
  " SUMMER  | 2026-08-31 23:59:59",
  [["(4 rows)", "dim"]],
  "",
  [["shop=# ", "blue"]],
];

const panes: Pane[] = [
  {
    x: 0, y: 37, cols, rows: 1, z: 3, rank: 0, surface: "status", tone: "ink",
    lines: [spread(["[shop] ", "1:code* 2:tests 3:db"], ['"shop" 14:32 15-Dec-26'], cols)],
  },
  { x: 0, y: 0, cols: 66, rows: 37, z: 0, rank: 1, active: true, lines: claude, cursor: { row: 28, col: 4 } },
  { x: 67, y: 0, cols: 65, rows: 20, z: -8, rank: 2, lines: editor },
  {
    x: 67, y: 21, cols: 65, rows: 16, z: -4, rank: 3, lines: server,
    cursor: { row: 15, col: 25, when: "after" },
  },
  { x: 0, y: 0, cols, rows: 37, z: -45, rank: 4, alpha: 0.4, shift: [7, 6], lines: tests },
  { x: 0, y: 0, cols, rows: 37, z: -90, rank: 5, alpha: 0.25, shift: [14, 12], lines: db },
];

export const shop: Session = { cols, rows, cell: { w: 1, h: 2.1 }, panes };

export const command: Session = {
  cols: 24,
  rows: 1,
  cell: shop.cell,
  panes: [{ x: 0, y: 0, cols: 24, rows: 1, z: 0, rank: 0, lines: [{ text: [["$ ", "saved"], "tmuxresume resume shop"], at: 0, step: 1 }] }],
};

export const commandLength = 24;
