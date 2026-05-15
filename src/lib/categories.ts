export type SidebarLink = {
  href: string;
  label: string;
};

export type SidebarSection = {
  href: string;
  items: SidebarLink[];
  title: string;
};

export type CategoryBreadcrumbItem = {
  href?: string;
  label: string;
};

export const categorySidebars = {
  it: [
    {
      href: "/it/web",
      title: "WEB",
      items: [
        { href: "/it/web/google-search-console", label: "Google Search Console" },
        { href: "/it/web/google-analytics", label: "Google Analytics" },
        { href: "/it/web/seo", label: "SEO" },
      ],
    },
    {
      href: "/it/frontend",
      title: "FRONTEND",
      items: [
        { href: "/it/frontend/html", label: "HTML" },
        { href: "/it/frontend/css", label: "CSS" },
        { href: "/it/frontend/javascript", label: "Javascript" },
        { href: "/it/frontend/react", label: "React" },
      ],
    },
    {
      href: "/it/backend",
      title: "BACKEND",
      items: [
        { href: "/it/backend/java", label: "Java" },
        { href: "/it/backend/php", label: "PHP" },
        { href: "/it/backend/python", label: "Python" },
        { href: "/it/backend/shell", label: "Shell" },
      ],
    },
    {
      href: "/it/devops-infra",
      title: "DEVOPS/INFRA",
      items: [
        { href: "/it/devops-infra/git", label: "Git" },
        { href: "/it/devops-infra/jenkins", label: "Jenkins" },
        { href: "/it/devops-infra/docker", label: "Docker" },
        { href: "/it/devops-infra/ansible", label: "Ansible" },
        { href: "/it/devops-infra/grafana", label: "Grafana" },
      ],
    },
    {
      href: "/it/ide-tools",
      title: "IDE/TOOLS",
      items: [
        { href: "/it/ide-tools/visual-studio-code", label: "Visual Studio Code" },
        { href: "/it/ide-tools/postman", label: "Postman" },
        { href: "/it/ide-tools/selenium", label: "Selenium" },
      ],
    },
  ],
  nonIt: [
    {
      href: "/non-it/finance",
      title: "재테크",
      items: [
        { href: "/non-it/finance/tax-return", label: "확정신고" },
        { href: "/non-it/finance/tax-saving-strategy", label: "절세전략" },
      ],
    },
    {
      href: "/non-it/pregnancy-childbirth-parenting",
      title: "임신・출산・육아",
      items: [
        { href: "/non-it/pregnancy-childbirth-parenting/pregnancy", label: "임신준비" },
        { href: "/non-it/pregnancy-childbirth-parenting/childbirth", label: "출산과정" },
        { href: "/non-it/pregnancy-childbirth-parenting/parenting", label: "육아일기" },
      ],
    },
  ],
} satisfies Record<string, SidebarSection[]>;

export function getCategoryLabel(href: string) {
  if (href === "/it") {
    return "IT";
  }

  if (href === "/non-it") {
    return "NON-IT";
  }

  for (const sections of Object.values(categorySidebars)) {
    for (const section of sections) {
      if (section.href === href) {
        return section.title;
      }

      const item = section.items.find((link) => link.href === href);
      if (item) {
        return item.label;
      }
    }
  }

  return href.split("/").at(-1) ?? href;
}

export function getCategoryBreadcrumbs(href?: string): CategoryBreadcrumbItem[] {
  if (!href) {
    return [];
  }

  if (href === "/it") {
    return [{ label: "IT" }];
  }

  if (href === "/non-it") {
    return [{ label: "NON-IT" }];
  }

  const root = href.startsWith("/non-it") ? { href: "/non-it", label: "NON-IT" } : { href: "/it", label: "IT" };
  const sections = href.startsWith("/non-it") ? categorySidebars.nonIt : categorySidebars.it;

  for (const section of sections) {
    if (section.href === href) {
      return [root, { href: section.href, label: section.title }];
    }

    const item = section.items.find((link) => link.href === href);
    if (item) {
      return [root, { href: section.href, label: section.title }, { href: item.href, label: item.label }];
    }
  }

  return [root, { label: getCategoryLabel(href) }];
}

export function getCategoryPaths(section: keyof typeof categorySidebars) {
  return categorySidebars[section].flatMap((sidebarSection) => [
    sidebarSection.href.split("/").filter(Boolean).slice(1),
    ...sidebarSection.items.map((item) => item.href.split("/").filter(Boolean).slice(1)),
  ]);
}

export function getSidebarSectionsForCategory(category?: string) {
  if (category?.startsWith("/non-it/")) {
    return categorySidebars.nonIt;
  }

  if (category?.startsWith("/it/")) {
    return categorySidebars.it;
  }

  return [];
}
