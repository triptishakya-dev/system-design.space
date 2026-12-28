import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import { Shell } from "@/components/site";
import AcademyExplorer from "@/components/academy-explorer";

export const metadata: Metadata = pageMetadata({title:'System Design Academy',description:'Explore system design lessons, architecture examples, interactive exercises and interview questions from fundamentals to advanced topics.',path:'/academy'});

export default function Academy(){return <Shell><AcademyExplorer/></Shell>}
