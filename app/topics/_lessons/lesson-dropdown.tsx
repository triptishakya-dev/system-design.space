"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import styles from "./part-01/how-the-internet-works/scenario-menu.module.css";

export default function LessonDropdown<T extends string>({ label, options, value, onChange }: {
  label: string;
  options: ReadonlyArray<readonly [T, string]>;
  value: T;
  onChange: (value: T) => void;
}) {
  const id = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const selected = options.findIndex(([scenario]) => scenario === value);
  const open = active !== null;

  useEffect(() => {
    if (!open) return;

    function closeOutside(event: PointerEvent) {
      if (event.target instanceof Node && !fieldRef.current?.contains(event.target)) {
        setActive(null);
      }
    }

    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function choose(index: number) {
    onChange(options[index][0]);
    setActive(null);
    triggerRef.current?.focus({ preventScroll: true });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        setActive(active === null ? selected : Math.min(active + 1, options.length - 1));
        break;
      case "ArrowUp":
        event.preventDefault();
        setActive(active === null ? selected : Math.max(active - 1, 0));
        break;
      case "Home":
      case "End":
        if (!open) break;
        event.preventDefault();
        setActive(event.key === "Home" ? 0 : options.length - 1);
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (active === null) setActive(selected);
        else choose(active);
        break;
      case "Escape":
        if (!open) break;
        event.preventDefault();
        event.stopPropagation();
        setActive(null);
        break;
    }
  }

  return <div ref={fieldRef} className={styles.field}>
    <span id={`${id}-label`} className={styles.label}>{label}</span>
    <button
      ref={triggerRef}
      type="button"
      role="combobox"
      className={styles.trigger}
      aria-labelledby={`${id}-label`}
      aria-haspopup="listbox"
      aria-controls={`${id}-options`}
      aria-expanded={open}
      aria-activedescendant={active === null ? undefined : `${id}-option-${active}`}
      onKeyDown={handleKeyDown}
      onBlur={() => setActive(null)}
      onClick={() => {
        triggerRef.current?.focus({ preventScroll: true });
        setActive(open ? null : selected);
      }}
    >
      {options[selected][1]}
      <span className={styles.chevron} aria-hidden="true" />
    </button>
    <ul id={`${id}-options`} role="listbox" aria-labelledby={`${id}-label`} className={styles.options} hidden={!open}>
      {options.map(([scenario, name], index) => <li
        key={scenario}
        id={`${id}-option-${index}`}
        role="option"
        aria-selected={scenario === value}
        data-active={index === active || undefined}
        onPointerDown={event => event.preventDefault()}
        onPointerMove={() => setActive(index)}
        onClick={() => choose(index)}
      >
        {name}
        <span className={styles.check} aria-hidden="true">{scenario === value ? "✓" : ""}</span>
      </li>)}
    </ul>
  </div>;
}
