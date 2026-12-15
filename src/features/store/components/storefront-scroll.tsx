"use client";

import Link from "next/link";
import { type ReactNode, useEffect } from "react";

type HomeSection = "product-categories" | "featured-products" | "tu-van";

// Keep the target only until the streamed home content mounts.
let pendingSection: HomeSection | undefined;

function scrollToPendingSection() {
  if (!pendingSection) return;
  const target = document.getElementById(pendingSection);
  if (!target) return;
  pendingSection = undefined;
  target.scrollIntoView();
}

export function HomeLink({
  section,
  children,
  className,
  onClick,
}: {
  section?: HomeSection;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  if (!section) {
    return (
      <a href="/" className={className} onClick={onClick}>
        {children}
      </a>
    );
  }

  return (
    <Link
      href="/"
      scroll={false}
      className={className}
      onClick={onClick}
      onNavigate={(event) => {
        pendingSection = section;
        if (window.location.pathname !== "/") return;
        event.preventDefault();
        if (window.location.hash) {
          window.history.replaceState(
            null,
            "",
            window.location.pathname + window.location.search,
          );
        }
        scrollToPendingSection();
      }}
    >
      {children}
    </Link>
  );
}

export function StorefrontScroll() {
  useEffect(() => {
    // Also support previously bookmarked fragment URLs.
    const hash = window.location.hash.slice(1);
    if (
      !pendingSection &&
      (hash === "product-categories" || hash === "featured-products")
    ) {
      pendingSection = hash;
    }
    scrollToPendingSection();
  }, []);

  return null;
}
