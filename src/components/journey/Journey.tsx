"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { captionOpacity, journeyProgress } from "@/lib/journey";
import styles from "./Journey.module.css";

type Caption = { at: number; text: string; hidden?: string; detail?: string };
type Chapter = { id: string; travel: number; captions: Caption[] };

const chapters: Chapter[] = [
  {
    id: "reboot",
    travel: 420,
    captions: [
      { at: 0.38, text: "Then you restart." },
      { at: 0.56, text: "One command brings it back.", hidden: "tmuxresume resume shop" },
      {
        at: 0.93,
        text: "Exactly as you left it.",
        detail:
          "Claude Code is back on its conversation, the editor has src/cart.js open again, and npm run dev waits at the prompt, because tmuxresume never runs a command for you.",
      },
    ],
  },
  {
    id: "sessions",
    travel: 340,
    captions: [
      { at: 0.24, text: "Every session." },
      {
        at: 0.52,
        text: "Every agent.",
        detail: "Claude Code, Codex and OpenCode each come back on the conversation they had open.",
      },
      {
        at: 0.82,
        text: "Saved every two seconds.",
        detail: "Quietly, in the background. Nothing to remember, nothing to press.",
      },
    ],
  },
  {
    id: "rewind",
    travel: 380,
    captions: [
      { at: 0.14, text: "Rewind." },
      {
        at: 0.62,
        text: "Back to this morning, or yesterday.",
        detail:
          "tmuxresume keeps older snapshots for a week, the last of each hour for a day and of each day after that, so a busy afternoon never costs you yesterday.",
      },
    ],
  },
];

const softwareRenderer = /swiftshader|llvmpipe|softpipe|software/i;

function hardwareWebGL() {
  try {
    const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const renderer = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !softwareRenderer.test(renderer);
  } catch {
    return false;
  }
}

export function Journey({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const journey = root.current;
    if (!journey) return;
    const sections = [...journey.querySelectorAll<HTMLElement>("[data-chapter]")];
    const lines = [...journey.querySelectorAll<HTMLElement>("[data-at]")];
    let frame = 0;
    const update = () => {
      frame = 0;
      const leave = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.5)));
      journey.style.setProperty("--leave", leave.toFixed(3));
      const progress = journeyProgress(sections);
      for (const line of lines) {
        const opacity = captionOpacity(progress, Number(line.dataset.at));
        line.style.opacity = opacity.toFixed(3);
        line.style.visibility = opacity > 0 ? "visible" : "hidden";
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const still = () => root.current?.setAttribute("data-still", "");
    if (!hardwareWebGL()) {
      still();
      return;
    }
    let cancelled = false;
    let stop: (() => void) | undefined;
    const start = () =>
      import("@/scene/stage").then(({ mountStage }) => {
        const journey = root.current;
        if (cancelled || !canvas.current || !journey) return;
        const sections = [...journey.querySelectorAll<HTMLElement>("[data-chapter]")];
        stop = mountStage(
          canvas.current,
          journey,
          sections,
          () => setReady(true),
          () => {
            setReady(false);
            still();
            setTimeout(() => stop?.());
          },
        );
      });
    let idle = 0;
    const whenIdle = () => {
      if (cancelled) return;
      idle = window.requestIdleCallback?.(start, { timeout: 3000 }) ?? window.setTimeout(start, 300);
    };
    const loaded =
      document.readyState === "complete"
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener("load", resolve, { once: true }));
    Promise.all([loaded, document.fonts.ready]).then(whenIdle);
    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(idle);
      window.clearTimeout(idle);
      stop?.();
    };
  }, []);

  return (
    <div ref={root} className={styles.journey}>
      <div className={styles.stage}>
        <div className={styles.pin}>
          <canvas ref={canvas} className={ready ? styles.ready : undefined} aria-hidden="true" />
          <div className={styles.fog} />
          {chapters.map(({ id, captions }, i) =>
            captions.map(({ at, text, hidden, detail }, j) => (
              <div key={text} className={styles.caption} data-at={i + at}>
                {i > 0 && j === 0 ? (
                  <h2 id={`${id}-title`} className={styles.line}>
                    {text}
                  </h2>
                ) : (
                  <p className={styles.line}>
                    {text}
                    {hidden && <span className="visually-hidden"> {hidden}</span>}
                  </p>
                )}
                {detail && <p className={styles.detail}>{detail}</p>}
              </div>
            )),
          )}
        </div>
      </div>
      {chapters.map(({ id, travel }, i) => (
        <section
          key={id}
          id={id}
          data-chapter
          className={styles.chapter}
          style={{ "--travel": `${travel}svh` } as CSSProperties}
          aria-labelledby={i === 0 ? "hero-title" : `${id}-title`}
        >
          {i === 0 && <div className={styles.intro}>{children}</div>}
        </section>
      ))}
      <div className={styles.tail} />
    </div>
  );
}
