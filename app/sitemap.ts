import type { MetadataRoute } from 'next';
import { academyTopics } from '@/data/system-design-curriculum';
import { companyPrep } from '@/data/companies';
import { site } from '@/data/site';
import { blogSlugs } from '@/lib/seo';
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/academy', '/companies', '/playground', '/blog', '/reels', '/learning-paths', '/learning-paths/beginner-to-advanced', '/editorial',
    ...academyTopics.map(topic => `/topics/${topic.slug}`),
    ...companyPrep.map(company => `/companies/${company.id}`), ...blogSlugs.map(slug => `/blog/${slug}`)];
  return paths.map(path => ({url:new URL(path,site.origin).href}));
}
