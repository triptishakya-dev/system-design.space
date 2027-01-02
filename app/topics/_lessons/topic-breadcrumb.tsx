import Link from "@/components/navigation-link";
import { BreadcrumbData } from "@/lib/seo";
import { curriculumParts } from "@/data/system-design-curriculum";
import type { AcademyTopic } from "@/data/system-design-curriculum";
import styles from "../[slug]/topic.module.css";

export function TopicBreadcrumb({ topic }: { topic: AcademyTopic }) {
  const partIndex = curriculumParts.findIndex(part => part.name === topic.part) + 1;
  const partPath = `/academy#curriculum-part-${partIndex}`;
  return <><BreadcrumbData items={[{name:"Home",path:"/"},{name:"System Design Academy",path:"/academy"},{name:topic.part,path:partPath},{name:topic.title,path:`/topics/${topic.slug}`}]}/><nav className={styles.crumbs} aria-label="Breadcrumb">
    <Link href="/">Home</Link><span aria-hidden="true">/</span>
    <Link href="/academy">System Design Academy</Link><span aria-hidden="true">/</span>
    <Link href={partPath}>{topic.part}</Link><span aria-hidden="true">/</span>
    <span aria-current="page">{topic.title}</span>
  </nav></>;
}
