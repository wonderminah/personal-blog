import Link from "next/link";

import type { CategoryPostCounts } from "@/lib/category-counts";
import type { SidebarSection } from "@/lib/categories";

type SidebarProps = {
  counts?: CategoryPostCounts;
  sections: SidebarSection[];
};

function Count({ count }: { count?: number }) {
  if (!count) {
    return null;
  }

  return <span className="text-xs font-normal text-foreground/35">{count}</span>;
}

export function Sidebar({ counts = {}, sections }: SidebarProps) {
  return (
    <aside className="hidden lg:block">
      <nav className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-6 overflow-y-auto pr-2 text-sm">
        {sections.map((section) => (
          <section key={section.title}>
            <Link
              className="flex items-center justify-between gap-3 border-b border-foreground/10 pb-2 text-sm font-bold tracking-normal text-foreground/65 transition-colors hover:text-foreground"
              href={section.href}
            >
              <span>{section.title}</span>
              <Count count={counts[section.href]} />
            </Link>
            <div className="mt-2 flex flex-col gap-1 text-sm leading-tight text-foreground/65">
              {section.items.map((link) => (
                <Link
                  key={link.href}
                  className="flex items-center justify-between gap-3 transition-colors hover:text-foreground"
                  href={link.href}
                >
                  <span>{link.label}</span>
                  <Count count={counts[link.href]} />
                </Link>
              ))}
            </div>
          </section>
        ))}
      </nav>
    </aside>
  );
}
