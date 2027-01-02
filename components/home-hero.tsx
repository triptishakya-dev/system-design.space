import { HeroSocialLinks } from "@/components/hero-social-links";
import Link from "@/components/navigation-link";
import styles from "./home-hero.module.css";

const paths = {
  network: "M12 8v4M5 15v-3h14v3M9 3h6v5H9zM2 15h6v6H2zM16 15h6v6h-6z",
  stack: "m12 2 9 5-9 5-9-5zm-9 10 9 5 9-5M3 17l9 5 9-5",
  pattern: "M3 3h7v7H3zm11 11h7v7h-7zM6 10v7h8m0-11h6m-3-3v6",
  scale: "M3 20h18M5 17v-4m5 4v-6m5 6V9M3 9l5-4 4 2 8-5m-5 0h5v5",
  bolt: "m14 2-11 12h8l-1 8 11-13h-8z",
  terminal: "M2 4h20v16H2zM6 9l3 3-3 3m6 0h5",
  diagram: "M2 4h20v13H2zm6 17h8m-4-4v4M6 13l4-4 4 2 4-4",
  book: "M12 6Q7 2 2 4v15q5-2 10 1 5-3 10-1V4q-5-2-10 2zm0 0v14",
};
type IconName = keyof typeof paths;
function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}

const cards = [
  ["network", "System Architecture"], ["stack", "Distributed Systems"],
  ["pattern", "Design Patterns"], ["scale", "Scalability"],
] as const;
const features = [
  ["bolt", "Interactive Learning", "Learn by doing."],
  ["terminal", "Hands-on Practice", "Solve real problems."],
  ["diagram", "Visual Explanations", "See it, understand it."],
  ["stack", "Real-World Projects", "Build with confidence."],
  ["book", "Expert Content", "Curated engineering knowledge."],
] as const;

const layers = ["Distributed Systems", "Database Engineering", "Application Architecture", "System Design"];
// Draw the rounded diamond in its own plane, then tilt the whole plane into view.
const face = "M-159 11 Q-170 0 -159 -11 L-12 -157 Q0 -169 12 -157 L159 -11 Q170 0 159 11 L12 157 Q0 169 -12 157 Z";

function ArchitectureStack() {
  return <figure className={styles.scene} aria-label="Four engineering layers, from distributed systems to system design">
    <svg viewBox="0 0 580 420" aria-hidden="true" className={styles.blueprint}>
      <defs>
        <linearGradient id="plate" x1="0" y1="0" x2="1" y2=".65" gradientUnits="objectBoundingBox">
          <stop stopColor="#975bff"/><stop offset=".38" stopColor="#4942c7"/><stop offset=".78" stopColor="#19419e"/><stop offset="1" stopColor="#46c8ff"/>
        </linearGradient>
        <linearGradient id="rim"><stop stopColor="#dcb5ff"/><stop offset=".47" stopColor="#766aff"/><stop offset="1" stopColor="#94edff"/></linearGradient>
        <radialGradient id="pool"><stop stopColor="#9a9dff" stopOpacity=".82"/><stop offset=".24" stopColor="#5763ff" stopOpacity=".44"/><stop offset="1" stopColor="#4440dc" stopOpacity="0"/></radialGradient>
        <path id="hero-plate-face" d={face}/>
        <g id="hero-orbit" fill="none">
          <ellipse cx="291" cy="213" rx="255" ry="72" stroke="#7176ed" strokeOpacity=".48" strokeWidth=".85"/>
          <g className={styles.orbitLight} strokeLinecap="round">
            <ellipse cx="291" cy="213" rx="255" ry="72" pathLength="100" stroke="#88abff" strokeWidth="2" strokeDasharray="7 93"/>
            <ellipse cx="291" cy="213" rx="255" ry="72" pathLength="100" stroke="#c4f5ff" strokeWidth="3" strokeDasharray=".12 99.88"/>
          </g>
        </g>
        <clipPath id="hero-far-orbit"><rect width="580" height="213"/></clipPath>
        <clipPath id="hero-near-orbit"><rect x="0" y="213" width="580" height="100"/></clipPath>
      </defs>
      <ellipse cx="292" cy="347" rx="157" ry="38" fill="url(#pool)"/>
      <g fill="none" stroke="#7176ed" strokeWidth=".85" opacity=".48">
        <ellipse cx="292" cy="347" rx="78" ry="17"/><ellipse cx="292" cy="347" rx="116" ry="26"/>
      </g>
      <g transform="rotate(-9 291 213)"><use href="#hero-orbit" clipPath="url(#hero-far-orbit)"/></g>
      <g>
        {layers.map((layer, i) => <g key={layer} transform={`translate(290 ${149 + (3 - i) * 30}) scale(1 .52)`}>
          <title>{layer}</title>
          <g transform="translate(0 17)">
            <g className={styles.plateTurn}>
              <use href="#hero-plate-face" fill="#212978" stroke="url(#rim)" strokeWidth="2.6"/>
            </g>
          </g>
          <g className={styles.plateTurn}>
            <use href="#hero-plate-face" fill="url(#plate)" fillOpacity={i === 3 ? 1 : .86} stroke="url(#rim)" strokeWidth="3"/>
            <use href="#hero-plate-face" transform="scale(.9)" stroke="#ccd0ff" strokeOpacity=".33" fill="none"/>
          </g>
        </g>)}
        <g transform="translate(289 146) rotate(-6)" fill="white" textAnchor="middle">
          <text fontSize="35" fontFamily="monospace" fontWeight="700">&lt;/&gt;</text>
          <text y="18" fontSize="12" letterSpacing="1.4">SYSTEM DESIGN</text>
        </g>
      </g>
      <g transform="rotate(-9 291 213)"><use href="#hero-orbit" clipPath="url(#hero-near-orbit)"/></g>
    </svg>
    {cards.map(([icon, label]) => <span key={label} className={styles.card}><Icon name={icon}/><span>{label}</span></span>)}
  </figure>;
}

export default function HomeHero() {
  return <section className={styles.hero} aria-labelledby="home-hero-title">
    <div className={styles.wrap}>
      <div className={styles.layout}>
        <div className={styles.copy}>
          <div className={styles.eyebrow}><span aria-hidden="true">✦</span> The complete system design platform</div>
          <h1 id="home-hero-title">Stop Memorizing<br/>Architecture.<br/><em>Start Understanding It.</em></h1>
          <p>Explore system design, software architecture, and real-world engineering through interactive lessons, visual explanations, and hands-on practice.</p>
          <div className={styles.actions}>
            <Link href="/academy">Explore the Academy <span aria-hidden="true">→</span></Link>
            <Link href="/playground">Open the Playground <span aria-hidden="true">→</span></Link>
          </div>
          <HeroSocialLinks/>
          <div className={styles.trust}><span className={styles.avatars} aria-hidden="true"><i/><i/><i/></span>Built for developers who want to understand systems deeply.</div>
        </div>
        <ArchitectureStack/>
      </div>
      <ul className={styles.features}>{features.map(([icon, title, detail]) => <li key={title}><Icon name={icon}/><div><strong>{title}</strong><small>{detail}</small></div></li>)}</ul>
    </div>
  </section>;
}
