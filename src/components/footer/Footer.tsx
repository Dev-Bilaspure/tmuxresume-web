import { repoUrl } from "@/lib/github";
import styles from "./Footer.module.css";

const links = [
  { label: "GitHub", href: repoUrl },
  { label: "Releases", href: `${repoUrl}/releases` },
  { label: "Report a bug", href: `${repoUrl}/issues/new/choose` },
  { label: "README", href: `${repoUrl}#readme` },
];

export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>tmuxresume is free and open source under the MIT licence.</p>
      <nav aria-label="Project">
        <ul>
          {links.map(({ label, href }) => (
            <li key={label}>
              <a href={href}>{label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </footer>
  );
}
