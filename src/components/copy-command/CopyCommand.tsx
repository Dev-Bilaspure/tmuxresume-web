"use client";

import { useState } from "react";
import styles from "./CopyCommand.module.css";

export function CopyCommand({ command }: { command: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className={styles.command}>
      <code>
        <span className={styles.prompt} aria-hidden="true">
          $
        </span>
        {command}
      </code>
      <button type="button" className={styles.copy} onClick={copy}>
        {copied ? "Copied" : "Copy command"}
      </button>
    </div>
  );
}
