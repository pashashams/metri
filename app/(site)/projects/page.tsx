import { projects as mockProjects, type Project } from "@/lib/data";
import { SearchFilterBar } from "@/components/SearchFilterBar";
import { ProjectsExplorer } from "@/components/ProjectsExplorer";
import { BreadcrumbSchema, CollectionSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";
import { listPublicProjects } from "@/lib/api/server";
import { mapProjectCard } from "@/lib/api/mappers";

export const metadata = buildMetadata({
  title: "پروژه‌های سرمایه‌گذاری",
  description:
    "پروژه‌های معتبر ساختمانی را بررسی کنید و متناسب با بودجه و هدف خود، سرمایه‌گذاری متری انجام دهید.",
  path: "/projects",
});

async function loadProjects(): Promise<Project[]> {
  try {
    const data = await listPublicProjects({ page: 1, page_size: 60 });
    if (data.items.length) return data.items.map(mapProjectCard);
  } catch {
    /* fall through to mock fallback */
  }
  return mockProjects;
}

export default async function ProjectsPage() {
  const projects = await loadProjects();
  return (
    <div className="container-x py-10 sm:py-14">
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "پروژه‌ها", path: "/projects" },
        ]}
      />
      <CollectionSchema
        name="پروژه‌های سرمایه‌گذاری"
        path="/projects"
        description="فهرست پروژه‌های سرمایه‌گذاری متری ملک متری."
        items={projects.map((p) => ({ name: p.title, path: `/projects/${p.id}` }))}
      />
      <div className="max-w-2xl">
        <h1 className="text-[28px] font-extrabold tracking-tight text-foreground sm:text-[34px]">
          پروژه‌های سرمایه‌گذاری
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">
          پروژه‌های معتبر ساختمانی را بررسی کنید و متناسب با بودجه و هدف خود،
          سرمایه‌گذاری متری انجام دهید.
        </p>
      </div>

      <div className="mt-8">
        <SearchFilterBar withTitle={false} />
      </div>

      <div className="mt-10">
        <ProjectsExplorer projects={projects} />
      </div>
    </div>
  );
}
