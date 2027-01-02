"use client";

import Link from "@/components/navigation-link";
import type { ComponentProps } from "react";

// Next handles the top fragment on route changes. Re-selecting the exact URL
// needs an explicit scroll since no route transition takes place.
export function scrollIfAlreadyAtDestination(url: string) {
  if (new URL(url, window.location.href).href !== window.location.href) return false;
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  return true;
}

type PageTopLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
  onSelect?: () => void;
};

export function PageTopLink({ href, onSelect, ...props }: PageTopLinkProps) {
  const destination = `${href}#top`;
  return <Link {...props} href={destination} onNavigate={event => {
    onSelect?.();
    if (scrollIfAlreadyAtDestination(destination)) event.preventDefault();
  }}/>;
}
