import { CopyCommand } from "@/components/copy-command/CopyCommand";
import { formatCount, installCommand, repoUrl } from "@/lib/github";
import styles from "./Hero.module.css";

export function Hero({ stars }: { stars: number | null }) {
  return (
    <section id="reboot" className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.copy}>
        <h1 id="hero-title" className={styles.title}>
          Your tmux sessions survive the reboot.
        </h1>
        <p className={styles.lede}>
          tmuxresume saves every session within seconds and brings it back after a restart: windows, panes,
          directories, and the Claude Code, Codex and OpenCode conversations running in them.
        </p>
        <CopyCommand command={installCommand} />
        <a className={styles.star} href={repoUrl}>
          Star on GitHub
          {stars !== null && <span className={styles.count}>{formatCount(stars)}</span>}
        </a>
      </div>
    </section>
  );
}
