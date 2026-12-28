import { ImageResponse } from 'next/og';
import { academyTopics } from '@/data/system-design-curriculum';
import { companyPrep } from '@/data/companies';

const pages: Record<string, string> = {
  home: 'System Design Space',
  editorial: 'About the Editorial Team',
  academy: 'System Design Academy',
  companies: 'Company Interview Preparation',
  playground: 'System Design Playground',
  blog: 'System Design Blog',
  reels: 'Engineering Reels',
  'learning-paths': 'System Design Learning Paths',
  'learning-paths/beginner-to-advanced': 'Beginner to Advanced System Design',
  'blog/transactional-outbox': 'The transactional outbox, without the hand-waving',
  'blog/composite-indexes': 'Composite indexes: the column order actually matters',
  'blog/raft': 'Raft in 12 diagrams',
  'blog/cache-stampede': 'Why your cache stampede happened at 9:00 sharp',
  'blog/idempotency-keys': 'Idempotency keys, explained with a payment retry',
  ...Object.fromEntries(academyTopics.map(topic => [`topics/${topic.slug}`, topic.title])),
  ...Object.fromEntries(companyPrep.map(company => [`companies/${company.id}`, `${company.name} Engineering Interview Preparation`])),
};

export async function GET(_request: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = path.join('/');
  const title = pages[key];
  if (!title) return new Response('Not found', { status: 404 });
  const category = key.startsWith('topics/') ? 'SYSTEM DESIGN ACADEMY' : key.startsWith('blog/') ? 'ENGINEERING ARTICLES' : key.startsWith('companies/') ? 'INTERVIEW PREPARATION' : 'SYSTEM DESIGN SPACE';
  return new ImageResponse(<div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '80px 90px', background: 'linear-gradient(135deg,#0b0c18,#242044)', color: '#f4f1ff' }}>
    <div style={{ display: 'flex', color: '#c8b8ff', fontSize: 27, letterSpacing: 3 }}>{category}</div>
    <div style={{ display: 'flex', fontSize: title.length > 45 ? 58 : 70, fontWeight: 700, lineHeight: 1.15, marginTop: 32 }}>{title}</div>
    <div style={{ display: 'flex', fontSize: 27, marginTop: 36, color: '#c9c9e3' }}>SYSTEM DESIGN SPACE · Understand. Design. Scale.</div>
  </div>, { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=3600, s-maxage=86400' } });
}
