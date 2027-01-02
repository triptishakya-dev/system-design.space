import { Shell } from "@/components/site";
import styles from "./page-skeleton.module.css";

type Variant = "home" | "listing" | "article" | "guide" | "lesson" | "playground" | "reels";

function Lines({ count = 3 }: { count?: number }) {
  return <div className={styles.lines}>{Array.from({ length: count }, (_, index) => <span className={styles.line} key={index} />)}</div>;
}

function Cards({ reels = false }: { reels?: boolean }) {
  return <div className={`${styles.cards} ${reels ? styles.reelsCards : ""}`}>{Array.from({ length: reels ? 4 : 3 }, (_, index) => <div className={`${styles.card} ${reels ? styles.reelCard : ""}`} key={index}>{reels ? <span className={styles.reelPoster} /> : <span className={styles.icon} />}<Lines /></div>)}</div>;
}

export function PageSkeleton({ variant, label }: { variant: Variant; label: string }) {
  const isDetail = variant === "article" || variant === "guide" || variant === "lesson";
  return <Shell><div className={styles.page}>
    <div role="status" className={styles.srOnly}>Loading {label}…</div>
    <div className={styles.wrap} aria-hidden="true">
      {isDetail && <span className={`${styles.bar} ${styles.breadcrumb}`} />}
      <div className={`${styles.hero} ${variant === "home" ? styles.homeHero : ""}`}>
        <div className={styles.heroCopy}>
          <span className={`${styles.bar} ${styles.eyebrow}`} />
          <span className={`${styles.bar} ${styles.title}`} />
          <span className={`${styles.bar} ${styles.titleShort}`} />
          <Lines count={2} />
          {!isDetail && <span className={`${styles.bar} ${styles.button}`} />}
        </div>
        {(variant === "home" || variant === "playground") && <div className={styles.heroPanel}><Lines /><div className={styles.canvasNodes}><span /><span /><span /></div></div>}
      </div>
      {variant === "playground" ? <div className={styles.playground}><div className={styles.toolbar}><span /><span /><span /></div><div className={styles.canvasNodes}><span /><span /><span /></div></div>
        : isDetail ? <div className={styles.detail}><aside className={styles.sidebar}><Lines count={5} /></aside><div className={styles.content}><span className={`${styles.bar} ${styles.sectionTitle}`} /><Lines count={4} /><div className={styles.detailPanel}><Lines count={3} /></div><Lines count={3} /></div></div>
        : <section className={styles.section}><span className={`${styles.bar} ${styles.sectionTitle}`} /><Cards reels={variant === "reels"} /></section>}
    </div>
  </div></Shell>;
}
