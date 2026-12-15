import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const [bin, configSource, out = "src/content/reference.json"] = process.argv.slice(2);
if (!bin || !configSource) {
  console.error("usage: node scripts/reference.mjs <tmuxresume binary> <internal/config/config.go> [out]");
  process.exit(2);
}

const run = (...args) => execFileSync(bin, args, { encoding: "utf8", env: { ...process.env, NO_COLOR: "1" } }).trimEnd();

const root = run("--help");
const listed = root.split("Available Commands:")[1]?.split(/\n\s*\n/)[0] ?? "";
const commands = [...listed.matchAll(/^\s{2}(\S+)\s+(.+)$/gm)]
  .map(([, name, summary]) => ({ name, summary: summary.trim() }))
  .filter(({ name }) => name !== "help")
  .map((command) => ({ ...command, help: run(command.name, "--help") }));

const template = readFileSync(configSource, "utf8").match(/const Template = `([\s\S]*?)`/)?.[1];
if (!template) throw new Error(`no Template constant in ${configSource}`);

const reference = {
  version: run("--version").split(/\s+/).find((word) => /^v?\d+\.\d+\.\d+/.test(word)) ?? run("--version"),
  root: { name: "tmuxresume", help: root },
  commands,
  template: template.trimEnd(),
};
writeFileSync(out, JSON.stringify(reference, null, 2) + "\n");
console.log(`wrote ${out}: ${reference.version}, ${commands.length} commands`);
