import { CopyCommand } from "@/components/copy-command/CopyCommand";
import { installCommand, repoUrl } from "@/lib/github";
import { InstallTabs, type Method } from "./InstallTabs";
import styles from "./Install.module.css";

const methods: Method[] = [
  { name: "Homebrew", command: installCommand, note: "macOS and Linux." },
  {
    name: "TPM",
    command: "set -g @plugin 'Dev-Bilaspure/tmuxresume'",
    note: "Add it to your tmux config and press prefix + I. The plugin downloads the release for your system.",
  },
  {
    name: "Packages",
    command: "sudo apt install ./tmuxresume_*_linux_amd64.deb",
    note: (
      <>
        Download the .deb, .rpm or .apk for your system from the <a href={`${repoUrl}/releases`}>releases page</a>,
        then install it with your package manager.
      </>
    ),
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
      <div className={styles.pitch}>
        <h2 id="install-title">Never rebuild a session by hand again.</h2>
        <p>
          Install it, run one command, and every tmux session is recorded from then on. It&apos;s a single binary
          that runs on your machine and never touches the network.
        </p>
      </div>
      <div className={styles.steps}>
        <InstallTabs methods={methods} />
        <div className={styles.panel}>
          <h3>Then</h3>
          <CopyCommand command="tmuxresume init" />
          <p>It adds one line to your tmux config, asks about two optional features, and starts recording.</p>
        </div>
      </div>
    </section>
  );
}
