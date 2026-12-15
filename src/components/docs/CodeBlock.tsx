"use client";

import { useRef, useState, type ComponentProps } from "react";
import styles from "./Prose.module.css";

export function CodeBlock(props: ComponentProps<"pre">) {
  const pre = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  async function copy() {
    const text = pre.current?.innerText.replace(/^\$ /gm, "") ?? "";
    await navigator.clipboard.writeText(text.trimEnd());
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className={styles.code}>
      <pre ref={pre} {...props} />
      <button type="button" className={styles.copy} onClick={copy} data-pagefind-ignore>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}
