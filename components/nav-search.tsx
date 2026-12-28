"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { site } from "@/data/site";
import { learningPath, searchPages } from "@/data/navigation";
import { scrollIfAlreadyAtDestination } from "./page-top-link";
import { NavSymbol } from "./nav-symbol";
import styles from "./header.module.css";

const suggestedPaths = ["/academy", learningPath, "/topics/load-balancing", "/playground"];
const suggestions = searchPages
  .filter(page => suggestedPaths.includes(page.href))
  .sort((a, b) => suggestedPaths.indexOf(a.href) - suggestedPaths.indexOf(b.href));

function findPages(query: string) {
  const phrase = query.trim().toLowerCase();
  if (!phrase) return suggestions;
  const words = phrase.split(/\s+/);
  return searchPages.flatMap(page => {
    const title = page.label.toLowerCase();
    const text = title + " " + page.terms.toLowerCase();
    if (!words.every(word => text.includes(word))) return [];
    const score = words.filter(word => title.includes(word)).length
      + Number(title.startsWith(phrase)) + Number(title === phrase);
    return [{ page, score }];
  }).sort((a, b) => b.score - a.score).slice(0, 6).map(match => match.page);
}

export function NavSearch() {
  const router = useRouter();
  const id = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const options = useRef<HTMLUListElement>(null);
  const results = findPages(query);

  // Mobile keyboards can resize the visual viewport independently of the layout viewport.
  useEffect(() => {
    const viewport = window.visualViewport;
    const panel = dialog.current;
    if (!open || !viewport || !panel) return;
    function fitViewport() {
      if (!viewport || !panel) return;
      panel.style.setProperty("--search-height", viewport.height + "px");
      panel.style.setProperty("--search-top", viewport.offsetTop + "px");
    }
    fitViewport();
    const list = options.current;
    const resize = new ResizeObserver(() => {
      list?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest", behavior: "instant" });
    });
    if (list) resize.observe(list);
    viewport.addEventListener("resize", fitViewport);
    viewport.addEventListener("scroll", fitViewport);
    return () => {
      resize.disconnect();
      viewport.removeEventListener("resize", fitViewport);
      viewport.removeEventListener("scroll", fitViewport);
      panel.style.removeProperty("--search-height");
      panel.style.removeProperty("--search-top");
    };
  }, [open]);

  function updateQuery(value: string) {
    setQuery(value);
    setSelected(0);
    if (options.current) options.current.scrollTop = 0;
  }

  function go(href: string) {
    dialog.current?.close();
    const destination = `${href}#top`;
    if (!scrollIfAlreadyAtDestination(destination)) router.push(destination);
  }

  return <>
    <button ref={trigger} type="button" className={styles.iconButton} aria-label={`Search ${site.name}`} title={`Search ${site.name}`}
      aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={() => {
        dialog.current?.showModal();
        input.current?.focus({ preventScroll: true });
        setOpen(true);
      }}>
      <NavSymbol name="search"/>
    </button>
    <dialog ref={dialog} id={id} className={styles.panel} aria-label={`Search ${site.name}`}
      onClose={() => { setOpen(false); updateQuery(""); trigger.current?.focus({ preventScroll: true }); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
          event.currentTarget.close();
        }
      }}
      onKeyDown={event => {
        if (event.key !== "Tab") return;
        if (event.shiftKey && event.target === input.current) {
          event.preventDefault();
          closeButton.current?.focus();
        } else if (!event.shiftKey && event.target === closeButton.current) {
          event.preventDefault();
          input.current?.focus();
        }
      }}>
      <div className={styles.searchRow}>
        <div className={styles.field}><NavSymbol name="search"/>
          <input ref={input} role="combobox" aria-label="Search pages and topics" aria-expanded={open}
            aria-autocomplete="list" aria-controls={id + "-results"} autoComplete="off"
            aria-activedescendant={results.length ? id + "-option-" + selected : undefined}
            placeholder="Search pages and topics…" value={query}
            onChange={e => updateQuery(e.target.value)}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing || !results.length) return;
              if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                event.preventDefault();
                const next = (selected + (event.key === "ArrowDown" ? 1 : -1) + results.length) % results.length;
                setSelected(next);
                options.current?.children[next]?.scrollIntoView({ block: "nearest", behavior: "instant" });
              } else if (event.key === "Enter") {
                event.preventDefault();
                go(results[selected].href);
              }
            }}/>
          {query && <button type="button" className={styles.clear} onClick={() => { updateQuery(""); input.current?.focus(); }}>Clear</button>}
        </div>
        <button ref={closeButton} type="button" className={styles.iconButton} aria-label="Close search" onClick={() => dialog.current?.close()}><NavSymbol name="close"/></button>
      </div>
      <small className={styles.caption}>{query.trim() ? "Results" : "Suggested pages"}</small>
      <ul ref={options} id={id + "-results"} role="listbox" aria-label="Page results" className={styles.results}>
        {results.map((page, i) => <li key={page.href} id={id + "-option-" + i} role="option" aria-selected={i === selected}
          onPointerMove={event => { if (event.pointerType === "mouse") setSelected(i); }}
          onMouseDown={event => event.preventDefault()} onClick={() => go(page.href)}>
          {page.label}<NavSymbol name="arrow"/>
        </li>)}
      </ul>
      {!results.length && <p role="status">No matching pages. Try “caching” or “load balancing”.</p>}
    </dialog>
  </>;
}
