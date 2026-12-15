import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { components } from "@/components/docs/mdx";
import styles from "@/components/docs/Docs.module.css";
import prose from "@/components/docs/Prose.module.css";
import { loadDoc } from "@/lib/docs";
import { docHref, pages, sourcePath } from "@/lib/docs-nav";

const webRepo = "https://github.com/Dev-Bilaspure/tmuxresume-web";

export function generateStaticParams() {
  return pages.map(({ slug }) => ({ slug: slug ? slug.split("/") : [] }));
}

function find(slug: string[] | undefined) {
  const key = (slug ?? []).join("/");
  const index = pages.findIndex((page) => page.slug === key);
  return index === -1 ? undefined : { key, index };
}

export async function generateMetadata({ params }: PageProps<"/docs/[[...slug]]">): Promise<Metadata> {
  const found = find((await params).slug);
  if (!found) return {};
  const doc = await loadDoc(found.key);
  return {
    title: found.key ? doc.title : { absolute: "tmuxresume docs" },
    description: doc.description,
    alternates: { canonical: docHref(found.key) },
    openGraph: { title: doc.title, description: doc.description, url: docHref(found.key) },
  };
}

export default async function DocPage({ params }: PageProps<"/docs/[[...slug]]">) {
  const found = find((await params).slug);
  if (!found) notFound();
  const doc = await loadDoc(found.key);
  const page = pages[found.index];
  const previous = pages[found.index - 1];
  const next = pages[found.index + 1];
  const { Content } = doc;

  return (
    <>
      <article className={styles.article} data-pagefind-body>
        <p className={styles.section} data-pagefind-ignore>
          {page.section}
        </p>
        <h1>{doc.title}</h1>
        <div className={prose.prose}>
          <Content components={components} />
        </div>
        <footer className={styles.pager} data-pagefind-ignore>
          <a href={`${webRepo}/edit/main/${sourcePath(found.key)}`} className={styles.edit}>
            Edit this page on GitHub
          </a>
          <nav aria-label="Previous and next">
            {previous && (
              <Link href={docHref(previous.slug)} rel="prev">
                <span>Previous</span>
                {previous.title}
              </Link>
            )}
            {next && (
              <Link href={docHref(next.slug)} rel="next" className={styles.next}>
                <span>Next</span>
                {next.title}
              </Link>
            )}
          </nav>
        </footer>
      </article>
      {doc.headings.length > 1 && (
        <nav aria-label="On this page" className={styles.toc}>
          <p>On this page</p>
          <ul>
            {doc.headings.map((h) => (
              <li key={h.id} className={h.depth === 3 ? styles.sub : undefined}>
                <a href={`#${h.id}`}>{h.text}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}
