"use client";

import Link from "@/components/navigation-link";
import { useEffect, useRef, useState } from "react";
import styles from "./lesson.module.css";

export default function LessonContents({ sections }: {
  sections: ReadonlyArray<readonly [id: string, label: string]>;
}) {
  const [activeId, setActiveId] = useState(sections[0][0]);
  const links = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const main = links.current?.closest("main");
    if (!main) return;

    const targets = sections.flatMap(([id]) => {
      const target = main.querySelector<HTMLElement>(`#${CSS.escape(id)}`);
      return target ? [target] : [];
    });
    const first = targets[0];
    if (!first) return;

    let frame: number | null = null;
    function update() {
      frame = null;
      // Fragment navigation adds the page header's scroll padding to the lesson's margin.
      const headerOffset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
      const anchorLine = headerOffset + parseFloat(getComputedStyle(first).scrollMarginTop) + 2;
      let current = first;
      for (const target of targets) {
        if (target.getBoundingClientRect().top > anchorLine) break;
        current = target;
      }
      setActiveId(current.id);
    }

    function schedule() {
      if (frame === null) frame = window.requestAnimationFrame(update);
    }

    const resizeObserver = new ResizeObserver(schedule);
    resizeObserver.observe(main);
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      if (frame !== null) window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [sections]);

  useEffect(() => {
    function revealActiveLink() {
      const row = links.current;
      const active = row?.querySelector('[aria-current="location"]');
      if (!row || !active) return;

      const link = active.getBoundingClientRect();
      const inset = 4;
      if (row.scrollWidth > row.clientWidth) {
        const track = row.getBoundingClientRect();
        if (link.left < track.left + inset) {
          row.scrollLeft += link.left - track.left - inset;
        } else if (link.right > track.right - inset) {
          row.scrollLeft += link.right - track.right + inset;
        }
      }

      const nav = row.parentElement;
      if (nav && nav.scrollHeight > nav.clientHeight) {
        const track = nav.getBoundingClientRect();
        if (link.top < track.top + inset) {
          nav.scrollTop += link.top - track.top - inset;
        } else if (link.bottom > track.bottom - inset) {
          nav.scrollTop += link.bottom - track.bottom + inset;
        }
      }
    }
    revealActiveLink();
    window.addEventListener("resize", revealActiveLink);
    return () => window.removeEventListener("resize", revealActiveLink);
  }, [activeId]);

  return <aside className={styles.sidebar}>
    <nav aria-label="Lesson sections">
      <h2>On this page</h2>
      <div ref={links} className={styles.contentsLinks}>
        {sections.map(([id, label]) => <Link key={id} href={`#${id}`} prefetch={false}
          aria-current={id === activeId ? "location" : undefined}>{label}</Link>)}
      </div>
    </nav>
  </aside>;
}
