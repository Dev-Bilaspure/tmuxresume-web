import { Hero } from "@/components/hero/Hero";
import { Install } from "@/components/install/Install";
import { Reboot } from "@/components/reboot/Reboot";
import { StatusBar } from "@/components/status-bar/StatusBar";
import { starCount } from "@/lib/github";
import styles from "./page.module.css";

const upcoming = [
  { id: "by-hand", title: "Rebuilding by hand", line: "Nine steps after every reboot, or one command." },
  { id: "watcher", title: "It never saves the shutdown", line: "Additions are saved at the next check; a removal waits 15 seconds first." },
  { id: "history", title: "Older snapshots, kept", line: "The last 20, the last of each hour for a day, and of each day for a week." },
  { id: "agents", title: "Your conversations come back", line: "Claude Code, Codex and OpenCode, each on the conversation it had open." },
  { id: "lab", title: "Try it", line: "Close a pane, reboot, and restore, in a simulation in your browser." },
];

export default async function Home() {
  const stars = await starCount();
  return (
    <>
      <main>
        <Reboot>
          <Hero stars={stars} />
        </Reboot>
        {upcoming.map(({ id, title, line }) => (
          <section key={id} id={id} className={styles.section} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{title}</h2>
            <p>{line}</p>
          </section>
        ))}
        <Install />
      </main>
      <StatusBar stars={stars} />
    </>
  );
}
