import { readFile } from "node:fs/promises";
import path from "node:path";
import { evaluate } from "@mdx-js/mdx";
import matter from "gray-matter";
import type { MDXContent } from "mdx/types";
import { cache } from "react";
import * as runtime from "react/jsx-runtime";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import reference from "@/content/reference.json";
import { sourcePath } from "./docs-nav";

export type Heading = { id: string; text: string; depth: 2 | 3 };

type HastNode = { type: string; tagName?: string; value?: string; properties?: { id?: string }; children?: HastNode[] };

const textOf = (node: HastNode): string =>
  node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");

function collectHeadings(into: Heading[]) {
  return () => (tree: HastNode) => {
    const walk = (node: HastNode) => {
      if (node.type === "element" && (node.tagName === "h2" || node.tagName === "h3") && node.properties?.id) {
        into.push({ id: node.properties.id, text: textOf(node), depth: node.tagName === "h2" ? 2 : 3 });
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

const fence = (lang: string, body: string) => `\`\`\`${lang}\n${body}\n\`\`\``;

const generated: Record<string, () => string> = {
  version: () => reference.version,
  root: () => fence("text", reference.root.help),
  commands: () =>
    reference.commands
      .map(({ name, summary, help }) => `### tmuxresume ${name}\n\n${summary}.\n\n${fence("text", help)}`)
      .join("\n\n"),
  template: () => fence("toml", reference.template),
};

export function expand(source: string): string {
  return source.replace(/\{\/\* reference:(\w+) \*\/\}/g, (marker, name: string) => {
    const render = generated[name];
    if (!render) throw new Error(`unknown reference marker ${marker}`);
    return render();
  });
}

export type Doc = {
  slug: string;
  title: string;
  description: string;
  headings: Heading[];
  Content: MDXContent;
};

export const loadDoc = cache(async (slug: string): Promise<Doc> => {
  const raw = await readFile(path.join(process.cwd(), sourcePath(slug)), "utf8");
  const { data, content } = matter(raw);
  const headings: Heading[] = [];
  const { default: Content } = await evaluate(expand(content), {
    ...runtime,
    remarkPlugins: [remarkGfm],
    rehypePlugins: [
      rehypeSlug,
      [rehypePrettyCode, { theme: "github-dark-default", keepBackground: false }],
      collectHeadings(headings),
    ],
  });
  return { slug, title: String(data.title), description: String(data.description), headings, Content };
});
