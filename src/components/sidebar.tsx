import Link from "next/link";

import type { SidebarSection } from "@/lib/categories";

type SidebarProps = {
  sections: SidebarSection[];
};

export function Sidebar({ sections }: SidebarProps) {
  return (
    <aside className="hidden lg:block">
      <nav className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-6 overflow-y-auto pr-2 text-sm">
        {sections.map((section) => (
          <section key={section.title}>
            <Link
              className="block border-b border-foreground/10 pb-2 text-sm font-bold tracking-normal text-foreground/65 transition-colors hover:text-foreground"
              href={section.href}
            >
              {section.title}
            </Link>
            <div className="mt-2 flex flex-col gap-1 text-sm leading-tight text-foreground/65">
              {section.items.map((link) => (
                <Link key={link.href} className="transition-colors hover:text-foreground" href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          </section>
        ))}
      </nav>
    </aside>
  );
}
