"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { docHref, type DocSection } from "@/lib/docs-nav";
import styles from "./Docs.module.css";

export function Sidebar({ nav }: { nav: DocSection[] }) {
  const pathname = usePathname().replace(/\/$/, "") || "/";
  return (
    <nav aria-label="Docs" className={styles.sidebar}>
      {nav.map((section) => (
        <div key={section.title} className={styles.group}>
          <p>{section.title}</p>
          <ul>
            {section.pages.map(({ slug, title }) => {
              const href = docHref(slug);
              return (
                <li key={slug}>
                  <Link href={href} aria-current={pathname === href ? "page" : undefined}>
                    {title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
