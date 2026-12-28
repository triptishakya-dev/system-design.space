export const navigation = [
  { label: "Home", href: "/", terms: "overview", icon: "home" },
  { label: "System Design", href: "/academy", terms: "academy topics sharding caching", icon: "layers" },
  { label: "Companies", href: "/companies", terms: "interview preparation Google Amazon Meta Uber Atlassian Flipkart", icon: "building" },
  { label: "Playground", href: "/playground", terms: "URL Shortener architecture canvas simulation", icon: "canvas" },
  { label: "Blogs", href: "/blog", terms: "blog engineering journal articles", icon: "book" },
  { label: "Reels", href: "/reels", terms: "short videos explainers", icon: "play" },
] as const;

export const learningPath = "/learning-paths";

export const searchPages = [
  { label: "Load Balancing", href: "/topics/load-balancing", terms: "Academy round robin traffic routing servers" },
  { label: "Learning Paths", href: learningPath, terms: "curriculum guided study" },
  { label: "The Transactional Outbox", href: "/blog/transactional-outbox", terms: "Blogs database transactions messaging events" },
  { label: "Beginner to Advanced System Design", href: learningPath + "/beginner-to-advanced", terms: "Learning path foundations architecture" },
  ...navigation.map(page => ({ ...page, label: page.href === "/academy" ? "System Design Academy" : page.label })),
];

export function activeSection(pathname: string) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (/^\/(topics|learning-paths)(\/|$)/.test(path)) return "/academy";
  return navigation.find(({ href }) => path === href || path.startsWith(href + "/"))?.href;
}

export const homeAnnouncement = {
  enabled: true,
  text: "Build a URL shortener in the Playground",
  href: "/playground",
};
