import { pageMetadata } from "@/lib/seo";
import { HeroSocialLinks } from "@/components/hero-social-links";
import { site } from "@/data/site";
import type { Metadata } from "next";
import { HomeChatbot } from "@/components/home-chatbot";
import hero from "@/components/home-hero.module.css";
import { reels } from "@/components/reels-data";
import { Shell } from "@/components/site";
import { ReelsLibrary } from "./reels-library";
import styles from "./reels.module.css";

export const metadata: Metadata = pageMetadata({title:'Engineering Reels',description:'Browse short engineering videos about system design, architecture and interview preparation.',path:'/reels'});

export default function ReelsPage() {
  return <Shell>
    <div className={`reels-page ${styles.page}`}>
      <section className={hero.hero} aria-labelledby="reels-title">
        <div className={hero.wrap}>
          <div className={hero.copy}>
            <span className={hero.eyebrow}><span aria-hidden="true">▶</span> {site.name} Reels</span>
            <h1 id="reels-title">Big ideas. <em>Short watch.</em></h1>
            <p>System design and engineering, distilled into quick videos from creators worth learning from.</p>
            <div className={styles.count}>{reels.length} verified videos</div>
            <HeroSocialLinks/>
          </div>
        </div>
      </section>
      <ReelsLibrary/>
      <HomeChatbot/>
    </div>
  </Shell>;
}
