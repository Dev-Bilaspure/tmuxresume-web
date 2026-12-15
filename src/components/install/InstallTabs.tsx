"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { CopyCommand } from "@/components/copy-command/CopyCommand";
import styles from "./Install.module.css";

export type Method = { name: string; command: string; note: React.ReactNode };

export function InstallTabs({ methods }: { methods: Method[] }) {
  const [active, setActive] = useState(0);
  const id = useId();

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    const next = (active + step + methods.length) % methods.length;
    setActive(next);
    document.getElementById(`${id}-tab-${next}`)?.focus();
  }

  const method = methods[active];
  return (
    <div className={styles.tabs}>
      <div role="tablist" aria-label="Install with" className={styles.tablist} onKeyDown={onKey}>
        {methods.map(({ name }, i) => (
          <button
            key={name}
            id={`${id}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-controls={`${id}-panel`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            {name}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${active}`} className={styles.panel}>
        <CopyCommand command={method.command} />
        <p>{method.note}</p>
      </div>
    </div>
  );
}
