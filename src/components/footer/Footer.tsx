import { author } from "@/lib/author";
import { repoUrl } from "@/lib/github";
import styles from "./Footer.module.css";

const links = [
  { label: "Docs", href: "/docs" },
  { label: "GitHub", href: repoUrl },
  { label: "Releases", href: `${repoUrl}/releases` },
  { label: "Report a bug", href: `${repoUrl}/issues/new/choose` },
  { label: "README", href: `${repoUrl}#readme` },
];

const icons: Record<string, string> = {
  GitHub:
    "M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17 4.4 18 4.7 18 4.7c.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3",
  X: "M18.9 1.2h3.7l-8 9.2 9.4 12.4h-7.4l-5.8-7.6-6.6 7.6H.5l8.6-9.8L.1 1.2h7.6l5.2 6.9 6-6.9Zm-1.3 19.4h2L6.5 3.3H4.3l13.3 17.3Z",
  LinkedIn:
    "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.7-1.9 3.4-1.9 3.6 0 4.3 2.4 4.3 5.5v6.3ZM5.3 7.4a2.1 2.1 0 1 1 0-4.1 2.1 2.1 0 0 1 0 4.1ZM7.1 20.5H3.6V9h3.5v11.5ZM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0Z",
};

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.credit}>
        <p>Built by {author.name}</p>
        <ul aria-label={`${author.name} elsewhere`}>
          {author.profiles.map(({ label, href }) => (
            <li key={label}>
              <a href={href} rel="me noopener" target="_blank" aria-label={`${author.name} on ${label}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={icons[label]} />
                </svg>
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.project}>
        <nav aria-label="Project">
          <ul>
            {links.map(({ label, href }) => (
              <li key={label}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <p>Free and open source under the MIT licence.</p>
      </div>
    </footer>
  );
}
