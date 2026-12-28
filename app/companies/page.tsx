import { pageMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import { Shell } from "@/components/site";
import CompanyDirectory from "@/components/company-directory";

export const metadata: Metadata = pageMetadata({title:'Company Interview Preparation',description:'Explore engineering interview preparation guides and practice questions for Google, Amazon, Flipkart, Atlassian, Meta and Uber.',path:'/companies'});

export default function CompaniesPage() {
  return <Shell><CompanyDirectory /></Shell>;
}
