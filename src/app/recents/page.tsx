import { PostListByCategory } from "@/components/post-list-by-category";
import { getAllMarkdownPosts, getPostDateTimeValue, type MarkdownPostSummary } from "@/lib/markdown";

type ArchiveYear = {
  months: {
    month: string;
    posts: MarkdownPostSummary[];
  }[];
  year: string;
};

function getMonthId(year: string, month: string) {
  return `archive-${year}-${month}`;
}

function getArchiveYears(posts: MarkdownPostSummary[]): ArchiveYear[] {
  const archive = new Map<string, Map<string, MarkdownPostSummary[]>>();

  for (const post of posts) {
    if (!post.date) {
      continue;
    }

    const [year, month] = post.date.split("-");
    if (!year || !month) {
      continue;
    }

    const months = archive.get(year) ?? new Map<string, MarkdownPostSummary[]>();
    months.set(month, [...(months.get(month) ?? []), post]);
    archive.set(year, months);
  }

  return [...archive.entries()]
    .sort(([yearA], [yearB]) => yearB.localeCompare(yearA))
    .map(([year, months]) => ({
      months: [...months.entries()]
        .sort(([monthA], [monthB]) => monthB.localeCompare(monthA))
        .map(([month, monthPosts]) => ({
          month,
          posts: monthPosts.sort((postA, postB) => getPostDateTimeValue(postB.date) - getPostDateTimeValue(postA.date)),
        })),
      year,
    }));
}

function RecentArchiveSidebar({ years }: { years: ArchiveYear[] }) {
  return (
    <aside className="hidden lg:block">
      <nav className="sticky top-24 flex max-h-[calc(100vh-7rem)] flex-col gap-6 overflow-y-auto pr-2 text-sm">
        {years.map(({ months, year }) => (
          <section key={year}>
            <p className="border-b border-foreground/10 pb-2 text-sm font-bold tracking-normal text-foreground/65">
              {year}
            </p>
            <div className="mt-2 flex flex-col gap-1 text-sm leading-tight text-foreground/65">
              {months.map(({ month }) => (
                <a className="transition-colors hover:text-foreground" href={`#${getMonthId(year, month)}`} key={month}>
                  {Number(month)}
                </a>
              ))}
            </div>
          </section>
        ))}
      </nav>
    </aside>
  );
}

export default async function RecentsPage() {
  const posts = (await getAllMarkdownPosts()).filter((post) => post.category);
  const years = getArchiveYears(posts);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-8 lg:grid-cols-[200px_minmax(0,1fr)]">
      <RecentArchiveSidebar years={years} />

      <section className="min-w-0">
        <h1 className="mb-8 text-2xl font-bold tracking-normal">Recent Posts</h1>

        <div className="space-y-14">
          {years.map(({ months, year }) => (
            <section key={year}>
              <h2 className="mb-8 border-b border-foreground/10 pb-3 text-2xl font-bold tracking-normal">{year}</h2>

              <div className="space-y-12">
                {months.map(({ month, posts: monthPosts }) => (
                  <section id={getMonthId(year, month)} key={month} className="scroll-mt-24">
                    <h3 className="mb-6 text-xl font-semibold tracking-normal">{Number(month)}월</h3>
                    <PostListByCategory posts={monthPosts} />
                  </section>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </div>
  );
}
