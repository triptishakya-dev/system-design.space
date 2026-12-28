import type { Metadata } from 'next';
import { site } from '@/data/site';

export const blogSlugs = ['transactional-outbox','composite-indexes','raft','cache-stampede','idempotency-keys'] as const;
export function pageMetadata({title,description,path,noindex=false,type='website'}:{title:string;description:string;path:string;noindex?:boolean;type?:'website'|'article'}): Metadata {
  const image = { url: path === "/" ? "/social/home" : `/social${path}`, width: 1200, height: 630, alt: `${title} — System Design Space` };
  return {
    title, description, alternates:{canonical:path},
    robots:noindex ? {index:false,follow:true} : undefined,
    openGraph:{type,siteName:site.name,title,description,url:path,images:[image]},
    twitter:{card:'summary_large_image',title,description,images:[image]},
  };
}
export function StructuredData({data}:{data:unknown}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data).replace(/</g,'\\u003c')}}/>;
}
export function BreadcrumbData({items}:{items:readonly {name:string;path:string}[]}) {
  return <StructuredData data={{'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,item:new URL(item.path,site.origin).href}))}}/>;
}
export function ArticleData({title,description,path}:{title:string;description:string;path:string}) {
  return <StructuredData data={{'@context':'https://schema.org','@type':'BlogPosting',headline:title,description,mainEntityOfPage:new URL(path,site.origin).href,author:{'@type':'Organization',name:`${site.name} Editorial`,url:`${site.origin}/editorial`},publisher:{'@type':'Organization',name:site.name,url:site.origin}}}/>;
}
