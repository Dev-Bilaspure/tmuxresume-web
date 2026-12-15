"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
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
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const router = useRouter();
  const id = useId();

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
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
        if (!current) return;
        setResults(items.map((d) => ({ url: d.url.replace(/\.html$/, "").replace(/(.)\/$/, "$1"), title: d.meta.title, excerpt: d.excerpt })));
        setActive(0);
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

  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [active]);

  function go(result: Result | undefined) {
    if (!result) return;
    dialog.current?.close();
    router.push(result.url);
  }

  function onInputKey(e: KeyboardEvent<HTMLInputElement>) {
    if (!shown.length) return;
    const step = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setActive((current) => (current + step + shown.length) % shown.length);
  }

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
          onSubmit={(e) => {
            e.preventDefault();
            go(shown[active]);
          }}
        >
          <input
            type="search"
            autoFocus
            placeholder="Search the docs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={onInputKey}
            role="combobox"
            aria-label="Search the docs"
            aria-expanded={shown.length > 0}
            aria-controls={`${id}-results`}
            aria-activedescendant={shown.length ? `${id}-${active}` : undefined}
          />
        </form>
        {failed ? (
          <p className={styles.searchEmpty}>Search works on the built site.</p>
        ) : query.trim() && shown.length === 0 ? (
          <p className={styles.searchEmpty}>Nothing matches “{query}”.</p>
        ) : (
          <ul ref={list} id={`${id}-results`} role="listbox" className={styles.searchResults}>
            {shown.map((r, i) => (
              <li key={r.url} id={`${id}-${i}`} role="option" aria-selected={i === active}>
                <a
                  href={r.url}
                  tabIndex={-1}
                  onMouseMove={() => setActive(i)}
                  onClick={(e) => {
                    e.preventDefault();
                    go(r);
                  }}
                >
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
