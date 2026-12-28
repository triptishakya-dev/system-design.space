"use client";

import Image from "next/image";
import { PageTopLink } from "./page-top-link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { activeSection, homeAnnouncement, learningPath, navigation } from "@/data/navigation";
import { site } from "@/data/site";
import { NavSearch } from "./nav-search";
import { NavSymbol, StratumMark } from "./nav-symbol";
import styles from "./header.module.css";

function Navigation({ path, close }: { path: string; close?: () => void }) {
  const active = activeSection(path);
  return <nav aria-label={close ? "Mobile navigation" : "Main navigation"} className={styles.nav}>
    {navigation.map(({ href, label, icon }) => <PageTopLink key={href} href={href} onSelect={close}
      aria-current={active === href ? (path === href ? "page" : "location") : undefined}>
      {href === "/reels"
        ? <Image src="/logo/icons8-instagram-reels-50.png" alt="" width={16} height={16} unoptimized/>
        : <NavSymbol name={icon}/>}
      {label}
    </PageTopLink>)}
  </nav>;
}
function StartLearning({ close }: { close?: () => void }) {
  return <PageTopLink href={learningPath} onSelect={close} className={styles.cta}><span>Start Learning</span><NavSymbol name="arrow"/></PageTopLink>;
}

export function Header() {
  const path = usePathname();
  const drawer = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);
  useEffect(() => {
    if (!open) return;
    const media = matchMedia("(min-width: 1061px)");
    const onResize = () => { if (media.matches) drawer.current?.close(); };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    media.addEventListener("change", onResize);
    return () => { document.body.style.overflow = overflow; media.removeEventListener("change", onResize); };
  }, [open]);
  const close = () => drawer.current?.close();
  return <>
    <header className={styles.header} data-scrolled={scrolled} data-accent-cta={path === "/" || path === "/academy" || path === "/companies" || path === "/playground" || path === "/blog" || path === "/blog/transactional-outbox" || path === "/reels" || path === "/topics/load-balancing" || path === learningPath || path.startsWith(learningPath + "/")}>
      <div className={styles.bar}>
        <PageTopLink href="/" className={styles.brand} aria-label={`${site.name} home`}><StratumMark/>{site.name}</PageTopLink>
        <div className={styles.desktop}><Navigation path={path}/></div>
        <div className={styles.actions}><NavSearch key={path}/><StartLearning/>
          <button className={styles.toggle} aria-label="Open navigation menu" aria-haspopup="dialog" aria-expanded={open} aria-controls="navigation-drawer"
            onClick={() => { drawer.current?.showModal(); setOpen(true); }}><NavSymbol name="menu"/></button>
        </div>
      </div>
      <dialog ref={drawer} id="navigation-drawer" className={styles.drawer} aria-labelledby="nav-menu-heading"
        onClose={() => setOpen(false)} onClick={e => {
          if (e.target === drawer.current && e.clientX < drawer.current.getBoundingClientRect().left) close();
        }}>
        <div className={styles.drawerHead}><strong id="nav-menu-heading">Navigation</strong><button aria-label="Close menu" onClick={close}><NavSymbol name="close"/></button></div>
        <Navigation path={path} close={close}/><StartLearning close={close}/>
      </dialog>
    </header>
    {path === "/" && homeAnnouncement.enabled && <PageTopLink href={homeAnnouncement.href} className={styles.announcement}>
      <b>New</b><span>{homeAnnouncement.text}</span><NavSymbol name="arrow"/>
    </PageTopLink>}
  </>;
}
