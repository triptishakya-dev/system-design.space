import { NextResponse, type NextRequest } from 'next/server';
import { academyTopics } from './data/system-design-curriculum';
import { companyPrep } from './data/companies';

// Resolve missing slugs before streaming starts, so their first response is a 404.
const topics = new Set(academyTopics.map(topic => topic.slug));
const companies = new Set(companyPrep.map(company => company.id));
export function proxy(request: NextRequest) {
  const [,group,slug] = request.nextUrl.pathname.split('/');
  const valid = group === 'topics' ? topics.has(slug as (typeof academyTopics)[number]['slug'])
    : group === 'companies' ? companies.has(slug)
    : group === 'learning-paths' ? slug === 'beginner-to-advanced' : true;
  if (!valid) return NextResponse.rewrite(new URL('/__missing-page', request.url));
  return NextResponse.next();
}
export const config = { matcher: ['/topics/:slug', '/companies/:slug', '/learning-paths/:slug'] };
