"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./Reboot.module.css";

const captions = [
  { at: 0.38, text: "Then you restart." },
  { at: 0.57, text: "One command:", hidden: "tmuxresume resume shop" },
  {
    at: 1,
    low: true,
    text: "Exactly as you left it.",
    detail:
      "Claude Code is back on its conversation, the editor has src/cart.js open again, and npm run dev waits at the prompt, because tmuxresume never runs a command for you.",
  },
];

function supportsWebGL() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

export function Reboot({ children }: { children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!supportsWebGL()) return;
    let cancelled = false;
    let stop: (() => void) | undefined;
    const start = () =>
      import("@/scene/stage").then(({ mountStage }) => {
        if (cancelled || !canvas.current || !root.current) return;
        stop = mountStage(canvas.current, root.current, () => setReady(true));
      });
    const idle = window.requestIdleCallback?.(start, { timeout: 1500 }) ?? window.setTimeout(start, 300);
    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(idle);
      window.clearTimeout(idle);
      stop?.();
    };
  }, []);

  return (
    <section id="reboot" ref={root} className={styles.reboot} aria-labelledby="hero-title">
      <div className={styles.stage}>
        <canvas ref={canvas} className={ready ? styles.ready : undefined} aria-hidden="true" />
      </div>
      <div className={styles.story}>
        {children}
        {captions.map(({ at, text, hidden, detail, low }) => (
          <div key={text} className={low ? `${styles.caption} ${styles.low}` : styles.caption} style={{ "--at": at } as CSSProperties}>
            <p className={styles.line}>
              {text}
              {hidden && <span className="visually-hidden"> {hidden}</span>}
            </p>
            {detail && <p className={styles.detail}>{detail}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}
