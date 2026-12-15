import Image from "next/image";
import Link from "next/link";
import { Search } from "@/components/docs/Search";
import { Sidebar } from "@/components/docs/Sidebar";
import styles from "@/components/docs/Docs.module.css";
import { nav } from "@/lib/docs-nav";
import { repoUrl } from "@/lib/github";

export default function DocsLayout({ children }: LayoutProps<"/docs">) {
  return (
    <div className={styles.docs}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <Image src="/icon.svg" alt="" width={26} height={26} />
          tmuxresume <span>docs</span>
        </Link>
        <div className={styles.actions}>
          <Search />
          <a href={repoUrl} className={styles.github}>
            GitHub
          </a>
        </div>
      </header>
      <details className={styles.menu}>
        <summary>Menu</summary>
        <Sidebar nav={nav} />
      </details>
      <div className={styles.body}>
        <aside className={styles.side}>
          <Sidebar nav={nav} />
        </aside>
        {children}
      </div>
    </div>
  );
}
