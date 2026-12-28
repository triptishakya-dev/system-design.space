import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { Shell } from "@/components/site";
import BlogListing from "@/components/blog-listing";

export const metadata: Metadata = pageMetadata({title:'System Design Blog',description:'Read detailed engineering articles about databases, distributed systems, caching, idempotency and system architecture.',path:'/blog'});

export default function Blog() {
  return <Shell><BlogListing/></Shell>;
}
