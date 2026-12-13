import { CopyCommand } from "@/components/copy-command/CopyCommand";
import { installCommand, repoUrl } from "@/lib/github";
import styles from "./Install.module.css";

const methods = [
  { name: "Homebrew", command: installCommand, note: "macOS and Linux." },
  {
    name: "TPM",
    command: "set -g @plugin 'Dev-Bilaspure/tmuxresume'",
    note: "Add it to your tmux config and press prefix + I. The plugin downloads the release for your system.",
  },
  {
    name: "Go",
    command: "go install github.com/Dev-Bilaspure/tmuxresume/cmd/tmuxresume@latest",
    note: "Builds the latest release from source.",
  },
];

export function Install() {
  return (
    <section id="install" className={styles.install} aria-labelledby="install-title">
      <h2 id="install-title">Install it</h2>
      <ul className={styles.methods}>
        {methods.map(({ name, command, note }) => (
          <li key={name}>
            <h3>{name}</h3>
            <CopyCommand command={command} />
            <p>{note}</p>
          </li>
        ))}
      </ul>
      <p className={styles.then}>
        Then run <code>tmuxresume init</code> once. It adds one line to your tmux config, asks about the two
        opt-in features, and starts recording. Packages for Debian, Fedora and Alpine are on the{" "}
        <a href={`${repoUrl}/releases`}>releases page</a>.
      </p>
    </section>
  );
}
