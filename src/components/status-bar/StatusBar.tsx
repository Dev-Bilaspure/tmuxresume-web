"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { formatCount, repoUrl } from "@/lib/github";
import { activeIndex, sections, type SectionId } from "@/lib/sections";
import styles from "./StatusBar.module.css";

function useActiveSection(): SectionId {
  const [active, setActive] = useState<SectionId>(sections[0].id);
  useEffect(() => {
    const elements = sections.map(({ id }) => document.getElementById(id));
    let frame = 0;
    const update = () => {
      frame = 0;
      const tops = elements.map((el) => el?.getBoundingClientRect().top ?? Infinity);
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setActive(sections[activeIndex(tops, window.innerHeight, atBottom)].id);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);
  return active;
}

function useClock(): string {
  const [time, setTime] = useState("");
  useEffect(() => {
    const format = new Intl.DateTimeFormat(undefined, { hour: "2-digit", minute: "2-digit", hour12: false });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 15_000);
    return () => clearInterval(timer);
  }, []);
  return time;
}

export function StatusBar({ stars }: { stars: number | null }) {
  const active = useActiveSection();
  const time = useClock();
  const list = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const strip = list.current;
    const current = strip?.querySelector<HTMLElement>("[aria-current]");
    if (!strip || !current) return;
    const left = current.offsetLeft - strip.offsetLeft;
    if (left < strip.scrollLeft || left + current.offsetWidth > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: left - strip.clientWidth / 3, behavior: "smooth" });
    }
  }, [active]);

  return (
    <nav className={styles.bar} aria-label="Sections">
      <span className={styles.session}>[tmuxresume]</span>
      <ol ref={list} className={styles.windows}>
        {sections.map(({ id, window }, i) => (
          <li key={id}>
            <a href={`#${id}`} aria-current={active === id ? "location" : undefined}>
              {i + 1}:{window}
              <span aria-hidden="true">{active === id ? "*" : " "}</span>
            </a>
          </li>
        ))}
      </ol>
      <Link className={styles.github} href="/docs">
        docs
      </Link>
      <a className={styles.github} href={repoUrl}>
        {stars === null ? "GitHub" : `★ ${formatCount(stars)}`}
      </a>
      <time className={styles.clock} aria-hidden="true">
        {time}
      </time>
    </nav>
  );
}
