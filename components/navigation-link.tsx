import NextLink from "next/link";
import type { ComponentProps } from "react";
import { NavigationPending } from "./navigation-pending";

// Keep Next's prefetching and navigation behavior while providing feedback
// when the destination's fallback has not arrived yet.
export default function NavigationLink({ children, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink {...props}>{children}<NavigationPending /></NextLink>;
}
