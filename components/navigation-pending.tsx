"use client";

import { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";
import styles from "./navigation-pending.module.css";

export function NavigationPending() {
  const { pending } = useLinkStatus();
  return pending ? createPortal(<span className={styles.pending} role="status"><span className={styles.label}>Loading page…</span></span>, document.body) : null;
}
