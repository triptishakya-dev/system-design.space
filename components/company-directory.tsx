"use client";

import { HeroSocialLinks } from "@/components/hero-social-links";
import { site } from "@/data/site";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "@/components/navigation-link";
import { companyPrep, companyTracks, type CompanyPrep } from "@/data/companies";
import { HomeChatbot } from "./home-chatbot";
import { NavSymbol } from "./nav-symbol";
import hero from "./home-hero.module.css";
import styles from "./company-directory.module.css";

const difficultyNames = { EASY: "Easy", MED: "Medium", HARD: "Hard" };

function topicHref(topic: string) {
  if (/algorithm|graph|coding/i.test(topic)) return null;
  if (/load balanc/i.test(topic)) return "/topics/load-balancing";
  return "/academy";
}

function CompanyMark({ company }: { company: CompanyPrep }) {
  return <span className={styles.mark} data-company={company.id}>
    <Image src={company.logo} alt="" width={64} height={48}/>
  </span>;
}

function CompanyHero() {
  return <section className={hero.hero} aria-labelledby="companies-title">
    <div className={hero.wrap}>
      <nav className={styles.crumbs} aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><span aria-current="page">Companies</span></nav>
      <div className={hero.layout}>
        <div className={hero.copy}>
          <span className={hero.eyebrow}>Interview prep</span>
          <h1 id="companies-title">Know the company.<br/><em>Show how you think.</em></h1>
          <p>Prepare for engineering interviews with company-specific guides, practice questions, and sourced information about interview processes.</p>
          <div className={hero.actions}><a href="#co-discovery-title">Explore company guides <NavSymbol name="arrow"/></a></div>
          <HeroSocialLinks/>
          <div className={hero.trust}>{companyPrep.length} company guides · Free to explore</div>
        </div>
        <div className={styles.art} aria-hidden="true">
          <div className={styles.orbit}/>
          <div className={styles.book}><small>{site.name}</small><b>Interview<br/>Playbook</b><NavSymbol name="book"/></div>
          <span className={styles.coding}><NavSymbol name="code"/>Coding</span>
          <span className={styles.design}><NavSymbol name="network"/>System design</span>
          <span className={styles.behavioral}><NavSymbol name="cluster"/>Behavioral</span>
        </div>
      </div>
    </div>
  </section>;
}

function RoundMap({ company }: { company: CompanyPrep }) {
  return <section className={styles.panel} aria-labelledby="round-heading">
    <div className={styles.panelTitle}><h3 id="round-heading">Illustrative preparation areas</h3><small>Examples, not a fixed interview sequence</small></div>
    <ol className={styles.rounds}>{company.rounds.map((round, index) => <li key={round.name}>
      <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <div><h4>{round.name}</h4><p>{round.focus}</p><small>{round.level}</small></div>
    </li>)}</ol>
  </section>;
}

export default function CompanyDirectory() {
  const [query, setQuery] = useState("");
  const [track, setTrack] = useState("All");
  const [difficulty, setDifficulty] = useState("All levels");
  const [selectedId, setSelectedId] = useState(companyPrep[0].id);
  const heading = useRef<HTMLHeadingElement>(null);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    let frame = 0;
    function openLinkedGuide() {
      const id = window.location.hash.slice(1).replace(/^company-/, "");
      if (!window.location.hash.startsWith("#company-") || !companyPrep.some(company => company.id === id)) return;
      setQuery("");
      setTrack("All");
      setDifficulty("All levels");
      setSelectedId(id);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          heading.current?.focus({ preventScroll: true });
          heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
        });
      });
    }
    frame = requestAnimationFrame(openLinkedGuide);
    window.addEventListener("hashchange", openLinkedGuide);
    return () => { cancelAnimationFrame(frame); window.removeEventListener("hashchange", openLinkedGuide); };
  }, []);
  const term = query.trim().toLowerCase();
  const visible = companyPrep.filter(company =>
    (track === "All" || company.focus.includes(track)) &&
    (difficulty === "All levels" || company.difficulty === difficulty) &&
    [company.name, company.sector, company.summary, ...company.focus].join(" ").toLowerCase().includes(term)
  );
  const selected = visible.find(company => company.id === selectedId) ?? visible[0];

  function resetFilters() {
    setQuery("");
    setTrack("All");
    setDifficulty("All levels");
    search.current?.focus();
  }

  return <div className={`companies-page ${styles.page}`}>
    <CompanyHero/>
    <div className={styles.wrap}>
      <section className={styles.section} aria-labelledby="co-discovery-title">
        <div className={styles.sectionHead}>
          <div><span className={styles.label}>Company directory</span>
            <h2 id="co-discovery-title">Pick a team to prepare for.</h2>
            <p>Search by company, filter by interview focus, then open a research-backed preparation guide.</p>
          </div>
          <small role="status">{visible.length} of {companyPrep.length} guides</small>
        </div>
        <div className={styles.tools}>
          <label className={styles.search}><NavSymbol name="search"/><input ref={search} type="search" aria-label="Search companies" placeholder="Search companies or focus areas" value={query} onChange={event => setQuery(event.target.value)}/></label>
          <label className={styles.level}>Practice difficulty
            <select aria-label="Filter by practice difficulty" value={difficulty} onChange={event => setDifficulty(event.target.value)}>
              <option>All levels</option>{Object.entries(difficultyNames).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
            </select>
          </label>
        </div>
        <div className={styles.filters} role="group" aria-label="Filter companies by focus">
          {companyTracks.map(item => <button key={item} type="button" aria-pressed={track === item} onClick={() => setTrack(item)}>{item}</button>)}
        </div>
        <div className={styles.grid}>
          {visible.map(company => <Link href={`/companies/${company.id}`} id={`company-${company.id}`} key={company.id} className={styles.card}>
            <span className={styles.cardTop}><CompanyMark company={company}/><span className={styles.badge} data-level={company.difficulty}>{difficultyNames[company.difficulty]}</span></span>
            <strong>{company.name}</strong><span className={styles.sector}>{company.sector}</span>
            <span className={styles.summary}>{company.summary}</span>
            <span className={styles.tags}>{company.focus.map(tag => <span key={tag}>{tag}</span>)}</span>
            <span className={styles.cardFoot}><small>Engineering preparation</small><span>Open guide →</span></span>
          </Link>)}
          {!selected && <div className={styles.empty}><p>No company guides match those filters.</p><button onClick={resetFilters}>Reset filters</button></div>}
        </div>
      </section>
      {selected && <section className={styles.section} id="co-guide" aria-labelledby="co-detail-title">
        <div className={styles.detailHead}><CompanyMark company={selected}/>
          <div><span className={styles.label}>Guide preview</span><h2 id="co-detail-title" ref={heading} tabIndex={-1}>{selected.name}</h2><span className={styles.sector}>{selected.sector}</span></div>
          <span className={styles.badge} data-level={selected.difficulty}>{difficultyNames[selected.difficulty]}</span>
        </div>
        <p className={styles.intro}>{selected.summary}</p>
        <div className={styles.detailGrid}>
          <RoundMap company={selected}/>
          <aside className={styles.aside} aria-label="Interview practice">
            <section className={styles.panel}><div className={styles.panelTitle}><h3>Practice prompts</h3></div>
              <ol className={styles.questions}>{selected.questions.map(question => <li key={question}>{question}</li>)}</ol>
            </section>
            <section className={styles.panel}><div className={styles.panelTitle}><h3>Focused prep</h3></div>
              <div className={styles.links}>{selected.topics.map(topic => { const href = topicHref(topic); return href ? <Link key={topic} href={href}>{topic}<NavSymbol name="arrow"/></Link> : <span key={topic}>{topic}</span>; })}</div>
              <div className={styles.signal}><span className={styles.label}>What to show</span><p>{selected.signal}</p></div>
            </section>
          </aside>
        </div>
        <p className={styles.disclaimer}>These are illustrative preparation areas and practice prompts, not a promised interview sequence. <Link href={`/companies/${selected.id}`}>Read the full guide and sources →</Link></p>
      </section>}
      <section className={styles.closing}><div><h2>Prep with purpose</h2><p>Use the round map as a starting point. Practice explaining your assumptions, choices, and trade-offs out loud.</p></div><Link href="/academy">Explore system design <NavSymbol name="arrow"/></Link></section>
    </div>
    <HomeChatbot/>
  </div>;
}
