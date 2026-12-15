import type { Segment } from "./text";

const keywords = new Set([
  "import", "from", "export", "function", "const", "let", "return", "if", "throw", "new", "def", "for", "in",
]);

const token = /(\/\/.*$)|("(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/g;

export function highlight(code: string): Segment[] {
  const out: Segment[] = [];
  let last = 0;
  for (const match of code.matchAll(token)) {
    const [text, comment, string, number, word] = match;
    const tone = comment ? "dim" : string || number ? "blue" : keywords.has(word) ? "violet" : null;
    if (!tone) continue;
    if (match.index > last) out.push(code.slice(last, match.index));
    out.push([text, tone]);
    last = match.index + text.length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}
