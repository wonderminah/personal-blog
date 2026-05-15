"use client";

import { useEffect, useState } from "react";

import type { TocEntry } from "@/lib/markdown";

type TocLinksProps = {
  toc: TocEntry[];
};

type TocProps = {
  toc: TocEntry[];
  variant: "mobile" | "desktop";
};

function TocLinks({ activeId, toc }: TocLinksProps & { activeId?: string }) {
  if (toc.length === 0) {
    return <p className="text-foreground/50">No sections yet.</p>;
  }

  return toc.map((entry) => {
    const isActive = entry.id === activeId;

    return (
      <a
        aria-current={isActive ? "true" : undefined}
        key={entry.id}
        className={
          isActive
            ? "font-semibold text-foreground transition-colors"
            : "transition-colors hover:text-foreground"
        }
        data-level={entry.level}
        href={`#${entry.id}`}
      >
        {entry.text}
      </a>
    );
  });
}

export function Toc({ toc, variant }: TocProps) {
  const [activeId, setActiveId] = useState(toc[0]?.id);

  useEffect(() => {
    if (toc.length === 0) {
      return;
    }

    const headings = toc
      .map((entry) => document.getElementById(entry.id))
      .filter((heading): heading is HTMLElement => Boolean(heading));

    if (headings.length === 0) {
      return;
    }

    function updateActiveHeading() {
      const currentHeading = headings
        .filter((heading) => heading.getBoundingClientRect().top <= 140)
        .at(-1);

      setActiveId(currentHeading?.id ?? headings[0].id);
    }

    updateActiveHeading();
    window.addEventListener("scroll", updateActiveHeading, { passive: true });
    window.addEventListener("resize", updateActiveHeading);

    return () => {
      window.removeEventListener("scroll", updateActiveHeading);
      window.removeEventListener("resize", updateActiveHeading);
    };
  }, [toc]);

  if (variant === "mobile") {
    return (
      <details className="mb-8 rounded-md bg-foreground/[.04] px-4 py-3 text-sm xl:hidden">
        <summary className="cursor-pointer font-medium">On this page</summary>
        <nav className="mt-3 flex flex-col gap-2 text-foreground/70">
          <TocLinks activeId={activeId} toc={toc} />
        </nav>
      </details>
    );
  }

  return (
    <aside className="hidden xl:block">
      <nav className="sticky top-24 flex flex-col gap-3 text-sm text-foreground/70">
        <p className="font-medium text-foreground">On this page</p>
        <TocLinks activeId={activeId} toc={toc} />
      </nav>
    </aside>
  );
}
