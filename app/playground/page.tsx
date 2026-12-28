import { pageMetadata } from "@/lib/seo";
import "./playground.css";
import type { Metadata } from "next";
import { Shell } from "@/components/site";
import Playground from "@/components/playground";

export const metadata: Metadata = pageMetadata({title:'System Design Playground',description:'Explore and build system architecture diagrams in the interactive System Design Space playground.',path:'/playground'});

export default function PlaygroundPage() {
  return <Shell><Playground /></Shell>;
}
