import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import LoadBalancingLesson from "../_lessons/part-02/load-balancing/lesson";

export const metadata: Metadata = pageMetadata({title:'Load Balancing',description:'Learn load balancing algorithms, health checks, routing, failure handling and L4 versus L7 trade-offs with interactive examples.',path:'/topics/load-balancing'});

export default function LoadBalancingPage() {
  return <LoadBalancingLesson />;
}
