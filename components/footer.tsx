import Image from "next/image";
import Link from "@/components/navigation-link";
import { site } from "@/data/site";
import { HeroSocialLinks } from "./hero-social-links";
import { StratumMark } from "./nav-symbol";
import styles from "./footer.module.css";

const columns = [
  { title: "Explore", links: [["System Design", "/academy"], ["Companies", "/companies"], ["Playground", "/playground"]] },
  { title: "Learn", links: [["Learning paths", "/learning-paths"], ["Load balancing", "/topics/load-balancing"], ["Engineering blog", "/blog"], ["Reels", "/reels"], ["All topics", "/academy"], ["Editorial approach", "/editorial"]] },
  { title: "Get started", links: [["Browse the Academy", "/academy"], ["Build an architecture", "/playground"], ["Choose a learning path", "/learning-paths"]] },
] as const;

export function Footer() {
  return <footer className={styles.footer}>
    <div className={styles.inner}>
      <div className={styles.main}>
        <div className={styles.about}>
          <Link className={styles.brand} href="/"><StratumMark/>{site.name}</Link>
          <p>{site.description}</p>
          <HeroSocialLinks/>
          <small><i aria-hidden="true"/>{site.tagline}</small>
        </div>
        {columns.map(({ title, links }) => <nav aria-label={title + " footer links"} key={title} className={styles.column}>
          <h2>{title}</h2>
          {links.map(([label, href]) => <Link key={label} href={href}>{label}{title === "Get started" && <span aria-hidden="true">↗</span>}</Link>)}
        </nav>)}
      </div>
      <div className={styles.bottom}>
        <nav className={styles.profiles} aria-label="Team profiles">
          <a href="https://github.com/niks-nikhil-anand" rel="me" aria-label="Nikhil Anand on GitHub" data-tooltip="Nikhil Anand · GitHub">
            <Image src="/logo/github (2).png" width={24} height={24} alt="" />
          </a>
          <a href="https://www.linkedin.com/in/nikhilanand86/" rel="me" aria-label="Nikhil Anand on LinkedIn" data-tooltip="Nikhil Anand · LinkedIn">
            <Image src="/logo/linkedin (2).png" width={24} height={24} alt="" />
          </a>
          <a href="https://github.com/triptishakya-dev" rel="me" aria-label="Tripti Shakya on GitHub" data-tooltip="Tripti Shakya · GitHub">
            <Image src="/logo/github (2).png" width={24} height={24} alt="" />
          </a>
          <a href="https://www.linkedin.com/in/tripti-shakya-602097281/" rel="me" aria-label="Tripti Shakya on LinkedIn" data-tooltip="Tripti Shakya · LinkedIn">
            <Image src="/logo/linkedin (2).png" width={24} height={24} alt="" />
          </a>
        </nav>
        <div className={styles.credit}>
          <p>Made by <strong>Nikhil Anand and Tripti Shakya</strong>.</p>
          <small>© 2026 Nikhil Anand. All rights reserved.</small>
        </div>
        <a href="#">Back to top <span aria-hidden="true">↑</span></a>
      </div>
    </div>
  </footer>;
}
