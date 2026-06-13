import { notFound } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  TrendingUp,
  Ruler,
  CalendarClock,
  Building2,
  HardHat,
  Wallet,
  Layers,
  FileText,
  Download,
  Check,
  ArrowLeft,
  XCircle,
  DoorOpen,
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
import { RISK_LEVELS, NOT_GUARANTEED, type RiskLevel } from "@/lib/content/risks";
import { EXIT_MODELS, EXIT_MODELS_NOTE } from "@/lib/content/exit-models";

interface ReportItem {
  title: string;
  type: string;
  period?: string | null;
  summary?: string | null;
  file?: string | null;
  publishedAt?: string | null;
}

interface DetailData {
  project: Project;
  docs: { title: string; file?: string | null }[];
  reports: ReportItem[];
  similar: Project[];
}

/** Real project detail from the backend, with a mock fallback for the seedless dev phase. */
async function loadDetail(idOrSlug: string): Promise<DetailData | null> {
  try {
    const d = await getPublicProjectDetail(idOrSlug);
    return {
      project: mapProject(d.project),
      docs: d.documents.map((x) => ({ title: x.title, file: x.file })),
      reports: d.reports.map((r) => ({
        title: r.reportTitle,
        type: r.reportType,
        period: r.reportPeriod,
        summary: r.summary,
        file: r.file,
        publishedAt: r.publishedAt,
      })),
      similar: d.similarProjects.map(mapProjectCard),
    };
  } catch {
    const mock = getProject(idOrSlug);
    if (!mock) return null;
    const similar = projects
      .filter((p) => p.id !== mock.id && p.district === mock.district)
      .concat(projects.filter((p) => p.id !== mock.id))
      .slice(0, 3);
    return {
      project: mock,
      docs: mockDocuments.map((x) => ({ title: x.title })),
      reports: [],
      similar,
    };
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

const DASH = "—";

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-3 last:border-0">
      <span className="text-[13px] text-muted">{label}</span>
      <span className={`text-[14px] font-bold tnum ${accent ? "text-success" : "text-foreground"}`}>{value}</span>
    </div>
  );
}

const RISK_DOT: Record<RiskLevel, string> = {
  low: "bg-success",
  medium: "bg-gold",
  high: "bg-danger",
};

function RiskPill({ level }: { level: RiskLevel }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[12px] font-medium text-foreground">
      <span className={`h-2 w-2 rounded-full ${RISK_DOT[level]}`} />
      {RISK_LEVELS[level].label}
    </span>
  );
}

/** Dossier fact tile — shows a labeled figure with a graceful em-dash fallback. */
function Fact({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
      <span className="text-muted">{icon}</span>
      <div className="mt-2 text-[12px] text-muted">{label}</div>
      <div className="mt-0.5 text-[14px] font-bold text-foreground tnum">{value}</div>
    </div>
  );
}

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const detail = await loadDetail(params.id);
  if (!detail) notFound();
  const { project, docs, reports, similar } = detail;
  const risk: RiskLevel = project.riskLevel ?? "medium";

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
              <RiskPill level={risk} />
            </div>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px] text-muted">
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" strokeWidth={1.7} /> {project.location} · {project.type}
              </span>
              {project.developerName && (
                <span className="flex items-center gap-1.5">
                  <Building2 className="h-4 w-4" strokeWidth={1.7} /> مجری: {project.developerName}
                </span>
              )}
            </div>
          </div>

          {/* Dossier facts — the investment summary at a glance */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Fact icon={<Wallet className="h-4 w-4" />} label="قیمت هر متر" value={toman(project.pricePerMeter)} />
            <Fact icon={<Ruler className="h-4 w-4" />} label="حداقل سرمایه‌گذاری" value={toman(project.minInvest)} />
            <Fact
              icon={<Layers className="h-4 w-4" />}
              label="ارزش کل پروژه"
              value={project.fundingTargetAmount ? toman(project.fundingTargetAmount) : DASH}
            />
            <Fact
              icon={<Ruler className="h-4 w-4" />}
              label="متر قابل‌عرضه"
              value={project.totalMeters ? `${faNum(project.totalMeters)} متر` : DASH}
            />
            <Fact icon={<TrendingUp className="h-4 w-4" />} label="بازده مورد انتظار" value={faPercent(project.expectedReturn)} />
            <Fact icon={<CalendarClock className="h-4 w-4" />} label="زمان تکمیل" value={project.completion || DASH} />
          </div>

          {/* Tabs */}
          <div className="mt-8">
            <Tabs
              tabs={[
                {
                  label: "معرفی پروژه",
                  content: (
                    <div className="space-y-6">
                      <p className="text-[15px] leading-8 text-muted">
                        {project.description || "توضیحات این پروژه به‌زودی منتشر می‌شود."}
                      </p>
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        {[
                          { icon: <Building2 className="h-4 w-4" />, l: "نوع پروژه", v: project.type },
                          { icon: <Ruler className="h-4 w-4" />, l: "متراژ کل", v: project.totalMeters ? `${faNum(project.totalMeters)} متر` : DASH },
                          { icon: <CalendarClock className="h-4 w-4" />, l: "تاریخ شروع", v: project.startDate || DASH },
                          { icon: <CalendarClock className="h-4 w-4" />, l: "تکمیل", v: project.completion || DASH },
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
                        <p className="mt-3 text-[12px] leading-6 text-muted">
                          این نمودار صرفاً یک پیش‌بینی است و تضمینی برای بازده آینده محسوب نمی‌شود.
                        </p>
                      </div>
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                          <Stat label="قیمت هر متر" value={toman(project.pricePerMeter)} />
                          <Stat label="حداقل سرمایه‌گذاری" value={toman(project.minInvest)} />
                          <Stat
                            label="ارزش کل پروژه"
                            value={project.fundingTargetAmount ? toman(project.fundingTargetAmount) : DASH}
                          />
                          <Stat label="بازده مورد انتظار" value={faPercent(project.expectedReturn)} accent />
                        </div>
                        <div className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                          <Stat label="درصد تأمین سرمایه" value={faPercent(project.funding)} />
                          <Stat
                            label="مبلغ تأمین‌شده"
                            value={project.fundedAmount ? toman(project.fundedAmount) : DASH}
                          />
                          <Stat label="پیشرفت ساخت" value={faPercent(project.construction)} />
                          <Stat label="متر قابل‌عرضه" value={project.totalMeters ? `${faNum(project.totalMeters)} متر` : DASH} />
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
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-muted">
                              به‌زودی
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  ),
                },
                {
                  label: "گزارش‌ها",
                  content: (
                    <div className="space-y-4">
                      {reports.length === 0 ? (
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
                          <p className="text-center text-[12.5px] text-muted">
                            گزارش رسمی منتشرشده‌ای برای این پروژه ثبت نشده است. نمودار بالا وضعیت کلی پیشرفت ساخت را نشان می‌دهد.
                          </p>
                        </div>
                      ) : (
                        reports.map((r, i) => (
                          <div key={i} className="rounded-[var(--radius-md)] border border-border bg-surface p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div>
                                <h4 className="text-[14.5px] font-bold text-foreground">{r.title}</h4>
                                <p className="mt-1 text-[12px] text-muted">
                                  {r.type}
                                  {r.period ? ` · ${r.period}` : ""}
                                  {r.publishedAt ? ` · ${r.publishedAt}` : ""}
                                </p>
                              </div>
                              {r.file && (
                                <a
                                  href={r.file}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-[12px] text-foreground hover:bg-surface-soft"
                                >
                                  <Download className="h-3.5 w-3.5" strokeWidth={1.8} /> دانلود
                                </a>
                              )}
                            </div>
                            {r.summary && <p className="mt-3 text-[13px] leading-7 text-muted">{r.summary}</p>}
                          </div>
                        ))
                      )}
                    </div>
                  ),
                },
              ]}
            />
          </div>

          {/* Exit model — general, informational (not a per-project guarantee) */}
          <section className="mt-10">
            <div className="flex items-center gap-2.5">
              <DoorOpen className="h-5 w-5 text-gold" strokeWidth={1.7} />
              <h2 className="text-[17px] font-extrabold text-foreground">مدل خروج از سرمایه‌گذاری</h2>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {EXIT_MODELS.map((m) => (
                <div key={m.key} className="rounded-[var(--radius-md)] border border-border bg-surface p-4">
                  <h3 className="text-[13.5px] font-bold text-foreground">{m.title}</h3>
                  <p className="mt-1.5 text-[12.5px] leading-6 text-muted">{m.description}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[12.5px] leading-6 text-muted">{EXIT_MODELS_NOTE}</p>
          </section>

          {/* Risk & disclosures — structured, always visible */}
          <section className="mt-10 rounded-[var(--radius-lg)] border border-warning-border/60 bg-warning-bg p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-[17px] font-extrabold text-foreground">ریسک و افشای اطلاعات</h2>
              <RiskPill level={risk} />
            </div>
            <p className="mt-3 text-[13.5px] leading-7 text-muted">{RISK_LEVELS[risk].description}</p>
            <div className="mt-5">
              <h3 className="text-[13.5px] font-bold text-foreground">چه چیزی تضمین نمی‌شود؟</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {NOT_GUARANTEED.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] leading-6 text-foreground">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-danger" strokeWidth={1.8} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <Link
              href="/risks"
              className="mt-5 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-foreground transition-colors hover:text-gold"
            >
              مطالعهٔ کامل ریسک‌ها و شفافیت
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            </Link>
          </section>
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
              <Stat label="زمان تکمیل" value={project.completion || DASH} />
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

            <div className="mt-5 flex items-center justify-between rounded-[var(--radius-sm)] border border-border bg-surface-soft px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 text-[12.5px] text-muted">
                <HardHat className="h-4 w-4" strokeWidth={1.7} /> سطح ریسک
              </span>
              <RiskPill level={risk} />
            </div>

            <div className="mt-6 space-y-2">
              <ButtonLink href={`/invest/${project.id}`} size="lg" className="w-full">
                سرمایه‌گذاری در این پروژه
              </ButtonLink>
              <p className="flex items-center justify-center gap-1.5 text-center text-[12px] text-muted">
                <Check className="h-3.5 w-3.5 text-success" strokeWidth={2} /> مالکیت رسمی و قابل ثبت در سند
              </p>
              <p className="text-center text-[11.5px] leading-5 text-muted-foreground">
                نقدشوندگی فوری یا بازده تضمین‌شده وجود ندارد.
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
