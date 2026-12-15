"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./Docs.module.css";

type Result = { url: string; title: string; excerpt: string };
type Pagefind = {
  search: (query: string) => Promise<{
    results: { data: () => Promise<{ url: string; meta: { title: string }; excerpt: string }> }[];
  }>;
};

const indexUrl = "/pagefind/pagefind.js";
let pagefind: Promise<Pagefind> | undefined;
const loadPagefind = () =>
  (pagefind ??= import(/* webpackIgnore: true */ /* turbopackIgnore: true */ indexUrl) as Promise<Pagefind>);

export function Search() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !isTyping(e.target))) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!query.trim()) return;
    let current = true;
    loadPagefind()
      .then((index) => index.search(query))
      .then((found) => Promise.all(found.results.slice(0, 8).map((r) => r.data())))
      .then((items) => {
        if (current) setResults(items.map((d) => ({ url: d.url.replace(/\.html$/, ""), title: d.meta.title, excerpt: d.excerpt })));
      })
      .catch(() => current && setFailed(true));
    return () => {
      current = false;
    };
  }, [query]);

  function open() {
    dialog.current?.showModal();
    loadPagefind().catch(() => setFailed(true));
  }

  const shown = query.trim() ? results : [];

  return (
    <>
      <button type="button" className={styles.searchButton} onClick={open}>
        Search docs <kbd>⌘K</kbd>
      </button>
      <dialog
        ref={dialog}
        className={styles.searchDialog}
        aria-label="Search the docs"
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
      >
        <form
          method="dialog"
          onSubmit={(e) => {
            if (!shown[0]) return e.preventDefault();
            window.location.href = shown[0].url;
          }}
        >
          <input
            type="search"
            autoFocus
            placeholder="Search the docs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search the docs"
          />
        </form>
        {failed ? (
          <p className={styles.searchEmpty}>Search works on the built site.</p>
        ) : query.trim() && shown.length === 0 ? (
          <p className={styles.searchEmpty}>Nothing matches “{query}”.</p>
        ) : (
          <ul className={styles.searchResults}>
            {shown.map((r) => (
              <li key={r.url}>
                <a href={r.url}>
                  <strong>{r.title}</strong>
                  <span dangerouslySetInnerHTML={{ __html: r.excerpt }} />
                </a>
              </li>
            ))}
          </ul>
        )}
      </dialog>
    </>
  );
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName));
}
