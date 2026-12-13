export const repo = "Dev-Bilaspure/tmuxresume";
export const repoUrl = `https://github.com/${repo}`;
export const installCommand = "brew install Dev-Bilaspure/tap/tmuxresume";

export async function starCount(): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return null;
    const { stargazers_count } = (await res.json()) as { stargazers_count: number };
    return stargazers_count;
  } catch {
    return null;
  }
}

export function formatCount(n: number): string {
  if (n < 1000) return String(n);
  const k = n / 1000;
  return `${k < 10 ? k.toFixed(1).replace(/\.0$/, "") : Math.round(k)}k`;
}
