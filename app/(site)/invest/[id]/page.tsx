import { notFound } from "next/navigation";
import { getProject, type Project } from "@/lib/data";
import { InvestFlow } from "@/components/InvestFlow";
import { getPublicProjectDetail, listPublicProjects } from "@/lib/api/server";
import { mapProject } from "@/lib/api/mappers";
import { buildMetadata } from "@/lib/seo/metadata";

// Transactional flow — keep out of the index while still giving the tab a
// meaningful, project-specific title.
export async function generateMetadata({ params }: { params: { id: string } }) {
  const target = await loadInvestTarget(params.id);
  const title = target ? `سرمایه‌گذاری در ${target.project.title}` : "سرمایه‌گذاری";
  return buildMetadata({ title, noIndex: true });
}

export async function generateStaticParams() {
  try {
    const data = await listPublicProjects({ page: 1, page_size: 100 });
    return data.items.map((p) => ({ id: p.slug }));
  } catch {
    return [];
  }
}

/** Returns the display project plus the backend Property Project name (if real). */
async function loadInvestTarget(idOrSlug: string): Promise<{ project: Project; projectName?: string } | null> {
  try {
    const d = await getPublicProjectDetail(idOrSlug);
    return { project: mapProject(d.project), projectName: d.project.name };
  } catch {
    const mock = getProject(idOrSlug);
    return mock ? { project: mock } : null;
  }
}

export default async function InvestPage({ params }: { params: { id: string } }) {
  const target = await loadInvestTarget(params.id);
  if (!target) notFound();
  const { project, projectName } = target;

  return (
    <div className="container-x py-8 sm:py-12">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-[26px] font-extrabold tracking-tight text-foreground sm:text-[30px]">
          سرمایه‌گذاری در {project.title}
        </h1>
        <p className="mt-2 text-[14.5px] leading-7 text-muted">
          مراحل زیر را برای تکمیل سرمایه‌گذاری متری خود دنبال کنید. تمامی مراحل امن و شفاف است.
        </p>
      </div>
      <InvestFlow project={project} projectName={projectName} />
    </div>
  );
}
