import { notFound } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  TrendingUp,
  Ruler,
  CalendarClock,
  Building2,
  ShieldAlert,
  FileText,
  Download,
  Check,
  ArrowLeft,
} from "lucide-react";
import { projects, getProject, documents as mockDocuments, type Project } from "@/lib/data";
import { toman, faPercent, faNum } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/Button";
import { Badge, ProgressBar } from "@/components/ui/primitives";
import { ProjectGallery } from "@/components/ProjectGallery";
import { ProjectCard } from "@/components/ProjectCard";
import { Tabs } from "@/components/Tabs";
import { LineChart } from "@/components/charts";
import { BreadcrumbSchema, ProjectSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";
import { getPublicProjectDetail, listPublicProjects } from "@/lib/api/server";
import { mapProject, mapProjectCard } from "@/lib/api/mappers";

interface DetailData {
  project: Project;
  docs: { title: string; file?: string | null }[];
  similar: Project[];
}

/** Real project detail from the backend, with a mock fallback for the seedless dev phase. */
async function loadDetail(idOrSlug: string): Promise<DetailData | null> {
  try {
    const d = await getPublicProjectDetail(idOrSlug);
    return {
      project: mapProject(d.project),
      docs: d.documents.map((x) => ({ title: x.title, file: x.file })),
      similar: d.similarProjects.map(mapProjectCard),
    };
  } catch {
    const mock = getProject(idOrSlug);
    if (!mock) return null;
    const similar = projects
      .filter((p) => p.id !== mock.id && p.district === mock.district)
      .concat(projects.filter((p) => p.id !== mock.id))
      .slice(0, 3);
    return { project: mock, docs: mockDocuments.map((x) => ({ title: x.title })), similar };
  }
}

// Pre-render real public project slugs from the backend (unknown slugs still
// render on-demand). Empty list if the backend is unavailable at build time.
export async function generateStaticParams() {
  try {
    const data = await listPublicProjects({ page: 1, page_size: 100 });
    return data.items.map((p) => ({ id: p.slug }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: { id: string } }) {
  const detail = await loadDetail(params.id);
  if (!detail) return buildMetadata({ title: "پروژه یافت نشد", noIndex: true });
  const { project } = detail;
  return buildMetadata({
    title: project.title,
    description: (project.description || project.title).slice(0, 160),
    path: `/projects/${project.id}`,
    ogImage: project.image,
  });
}

const projection = [
  { month: "۱۴۰۳", value: 100 },
  { month: "۱۴۰۴", value: 133 },
  { month: "۱۴۰۵", value: 176 },
  { month: "۱۴۰۶", value: 232 },
  { month: "۱۴۰۷", value: 305 },
];

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-3 last:border-0">
      <span className="text-[13px] text-muted">{label}</span>
      <span className={`text-[14px] font-bold tnum ${accent ? "text-success" : "text-foreground"}`}>{value}</span>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const detail = await loadDetail(params.id);
  if (!detail) notFound();
  const { project, docs, similar } = detail;

  return (
    <div className="container-x py-8 sm:py-10">
      <ProjectSchema project={project} />
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "پروژه‌ها", path: "/projects" },
          { name: project.title, path: `/projects/${project.id}` },
        ]}
      />
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-[13px] text-muted">
        <Link href="/" className="hover:text-foreground">خانه</Link>
        <span>/</span>
        <Link href="/projects" className="hover:text-foreground">پروژه‌ها</Link>
        <span>/</span>
        <span className="text-foreground">{project.title}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-10">
        {/* Left/main */}
        <div>
          <ProjectGallery images={project.gallery} title={project.title} />

          <div className="mt-8">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-[26px] font-extrabold tracking-tight text-foreground sm:text-[32px]">{project.title}</h1>
              <Badge tone={project.status === "completed" ? "muted" : project.status === "new" ? "new" : "success"}>
                {project.status === "completed" ? "تکمیل شده" : project.status === "new" ? "جدید" : "در حال تأمین"}
              </Badge>
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[14px] text-muted">
              <MapPin className="h-4 w-4" strokeWidth={1.7} /> {project.location} · {project.type}
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-8">
            <Tabs
              tabs={[
                {
                  label: "معرفی پروژه",
                  content: (
                    <div className="space-y-6">
                      <p className="text-[15px] leading-8 text-muted">{project.description}</p>
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {[
                          { icon: <Building2 className="h-4 w-4" />, l: "نوع پروژه", v: project.type },
                          { icon: <Ruler className="h-4 w-4" />, l: "متراژ کل", v: `${faNum(project.totalMeters)} متر` },
                          { icon: <CalendarClock className="h-4 w-4" />, l: "تکمیل", v: project.completion },
                          { icon: <TrendingUp className="h-4 w-4" />, l: "بازده", v: faPercent(project.expectedReturn) },
                        ].map((s) => (
                          <div key={s.l} className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
                            <span className="text-muted">{s.icon}</span>
                            <div className="mt-2 text-[12px] text-muted">{s.l}</div>
                            <div className="mt-0.5 text-[14px] font-bold text-foreground">{s.v}</div>
                          </div>
                        ))}
                      </div>
                      {/* Map placeholder */}
                      <div className="overflow-hidden rounded-[var(--radius-md)] border border-border">
                        <div className="flex h-56 items-center justify-center bg-surface-warm text-muted">
                          <div className="text-center">
                            <MapPin className="mx-auto h-7 w-7" strokeWidth={1.5} />
                            <p className="mt-2 text-[13px]">موقعیت پروژه روی نقشه — {project.location}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  label: "اطلاعات مالی",
                  content: (
                    <div className="space-y-6">
                      <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                        <h4 className="mb-3 text-[14px] font-bold text-foreground">پیش‌بینی رشد ارزش هر متر (شاخص ۱۰۰)</h4>
                        <LineChart data={projection} height={200} />
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                          <Stat label="قیمت هر متر" value={toman(project.pricePerMeter)} />
                          <Stat label="حداقل سرمایه‌گذاری" value={toman(project.minInvest)} />
                          <Stat label="بازده مورد انتظار" value={faPercent(project.expectedReturn)} accent />
                        </div>
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                          <Stat label="درصد تأمین سرمایه" value={faPercent(project.funding)} />
                          <Stat label="پیشرفت ساخت" value={faPercent(project.construction)} />
                          <Stat label="تعداد سرمایه‌گذاران" value={faNum(project.investors)} />
                        </div>
                      </div>
                    </div>
                  ),
                },
                {
                  label: "اسناد و مجوزها",
                  content: (
                    <div className="divide-y divide-border rounded-[var(--radius-md)] border border-border bg-surface px-5">
                      {docs.length === 0 && (
                        <p className="py-6 text-center text-[13px] text-muted">سند عمومی برای این پروژه ثبت نشده است.</p>
                      )}
                      {docs.map((d, i) => (
                        <div key={i} className="flex items-center justify-between py-4">
                          <div className="flex items-center gap-3">
                            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-border bg-surface-soft text-muted">
                              <FileText className="h-4 w-4" strokeWidth={1.7} />
                            </span>
                            <span className="text-[13.5px] font-medium text-foreground">{d.title}</span>
                          </div>
                          {d.file ? (
                            <a
                              href={d.file}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-foreground hover:bg-surface-soft"
                            >
                              <Download className="h-3.5 w-3.5" strokeWidth={1.8} /> دانلود
                            </a>
                          ) : (
                            <button className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-foreground hover:bg-surface-soft">
                              <Download className="h-3.5 w-3.5" strokeWidth={1.8} /> دانلود
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  label: "گزارش پیشرفت",
                  content: (
                    <div className="space-y-4">
                      {[
                        { t: "تکمیل اسکلت و سفت‌کاری", p: 100 },
                        { t: "نازک‌کاری و تأسیسات", p: project.construction },
                        { t: "نمای ساختمان و محوطه", p: Math.max(0, project.construction - 25) },
                      ].map((s) => (
                        <div key={s.t} className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
                          <div className="mb-2 flex items-center justify-between text-[13.5px]">
                            <span className="font-medium text-foreground">{s.t}</span>
                            <span className="font-bold text-foreground tnum">{faPercent(s.p)}</span>
                          </div>
                          <ProgressBar value={s.p} />
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  label: "پرسش‌ها",
                  content: (
                    <div className="space-y-4 text-[14px] leading-7 text-muted">
                      <p><span className="font-bold text-foreground">آیا مالکیت در سند ثبت می‌شود؟ </span> بله، مالکیت متری شما به‌صورت رسمی و قانونی ثبت می‌شود.</p>
                      <p><span className="font-bold text-foreground">سود چگونه پرداخت می‌شود؟ </span> از محل رشد ارزش ملک و درآمد اجاره، به‌صورت دوره‌ای به کیف پول شما واریز می‌شود.</p>
                    </div>
                  ),
                },
              ]}
            />
          </div>

          {/* Risk note */}
          <div className="mt-8 flex items-start gap-3 rounded-[var(--radius-md)] border border-amber-200 bg-amber-50/60 p-4">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" strokeWidth={1.7} />
            <p className="text-[13px] leading-6 text-amber-800">
              توجه: ارزش املاک ممکن است در کوتاه‌مدت نوسان داشته باشد. سرمایه‌گذاری در این پروژه با درنظر گرفتن افق زمانی میان‌مدت تا بلندمدت توصیه می‌شود.
            </p>
          </div>
        </div>

        {/* Right: investment summary (sticky) */}
        <aside className="lg:sticky lg:top-[88px] lg:h-fit">
          <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-6 shadow-card">
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] text-muted">قیمت هر متر</span>
              <span className="text-[22px] font-extrabold text-foreground tnum">{toman(project.pricePerMeter)}</span>
            </div>

            <div className="mt-5 space-y-1">
              <Stat label="حداقل سرمایه‌گذاری" value={toman(project.minInvest)} />
              <Stat label="بازده مورد انتظار" value={`${faPercent(project.expectedReturn)} سالانه`} accent />
              <Stat label="زمان تکمیل" value={project.completion} />
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between text-[12.5px]">
                <span className="text-muted">تأمین سرمایه</span>
                <span className="font-semibold text-foreground tnum">{faPercent(project.funding)}</span>
              </div>
              <ProgressBar value={project.funding} />
              <div className="mt-4 flex items-center justify-between text-[12.5px]">
                <span className="text-muted">پیشرفت ساخت</span>
                <span className="font-semibold text-foreground tnum">{faPercent(project.construction)}</span>
              </div>
              <ProgressBar value={project.construction} className="mt-2" />
            </div>

            <div className="mt-6 space-y-2">
              <ButtonLink href={`/invest/${project.id}`} size="lg" className="w-full">
                سرمایه‌گذاری در این پروژه
              </ButtonLink>
              <p className="flex items-center justify-center gap-1.5 text-center text-[12px] text-muted">
                <Check className="h-3.5 w-3.5 text-success" strokeWidth={2} /> مالکیت رسمی و قابل ثبت در سند
              </p>
            </div>
          </div>
        </aside>
      </div>

      {/* Similar projects */}
      <section className="mt-16">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-[20px] font-extrabold text-foreground">پروژه‌های مشابه</h2>
          <Link href="/projects" className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-foreground hover:text-muted">
            همه پروژه‌ها <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {similar.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
