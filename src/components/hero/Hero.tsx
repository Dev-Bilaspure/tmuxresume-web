import Link from "next/link";
import { CopyCommand } from "@/components/copy-command/CopyCommand";
import { formatCount, installCommand, repoUrl } from "@/lib/github";
import styles from "./Hero.module.css";

export function Hero({ stars }: { stars: number | null }) {
  return (
    <div className={styles.hero}>
      <div className={styles.copy}>
        <h1 id="hero-title" className={styles.title}>
          Your tmux sessions survive the reboot.
        </h1>
        <p className={styles.lede}>
          tmuxresume saves every session within seconds and brings it back after a restart: windows, panes,
          directories, and the Claude Code, Codex and OpenCode conversations running in them.
        </p>
        <CopyCommand command={installCommand} />
        <div className={styles.links}>
          <a className={styles.star} href={repoUrl}>
            Star on GitHub
            {stars !== null && <span className={styles.count}>{formatCount(stars)}</span>}
          </a>
          <Link className={styles.star} href="/docs">
            Read the docs
          </Link>
        </div>
      </div>
    </div>
  );
}
