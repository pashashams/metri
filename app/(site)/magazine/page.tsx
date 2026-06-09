import Link from "next/link";
import { Search, Clock, ArrowLeft, Tag } from "lucide-react";
import { articles, magazineCategories } from "@/lib/data";
import { faNum } from "@/lib/utils";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { Badge } from "@/components/ui/primitives";
import { BreadcrumbSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "مجله",
  description:
    "تحلیل بازار مسکن، راهنمای سرمایه‌گذاری و آموزش مالکیت متری؛ همه در مجله ملک متری.",
  path: "/magazine",
});

export default function MagazinePage() {
  const [featured, ...rest] = articles;

  return (
    <div className="container-x py-12 sm:py-16">
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "مجله", path: "/magazine" },
        ]}
      />
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-[30px] font-extrabold tracking-tight text-foreground sm:text-[36px]">مجله ملک متری</h1>
          <p className="mt-3 text-[15px] leading-7 text-muted">
            تحلیل بازار مسکن، راهنمای سرمایه‌گذاری و آموزش مالکیت متری؛ همه در یک‌جا.
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
          <input className="input rounded-full pr-10" placeholder="جستجو در مقالات..." />
        </div>
      </div>

      {/* Categories */}
      <div className="mt-8 flex flex-wrap gap-2">
        {magazineCategories.map((c, i) => (
          <button key={c} className={`chip ${i === 0 ? "border-foreground bg-surface-soft font-semibold" : ""}`}>{c}</button>
        ))}
      </div>

      {/* Featured */}
      <Link
        href={`/magazine`}
        className="group mt-10 grid overflow-hidden rounded-[var(--radius-xl)] border border-border bg-surface shadow-card lg:grid-cols-2"
      >
        <PropertyImage src={featured.image} alt={featured.title} className="aspect-[16/10] w-full lg:aspect-auto lg:h-full" imgClassName="group-hover:scale-[1.03]" />
        <div className="flex flex-col justify-center p-7 sm:p-10">
          <div className="flex items-center gap-3">
            <Badge tone="new">مطلب ویژه</Badge>
            <span className="text-[12.5px] text-muted">{featured.category}</span>
          </div>
          <h2 className="mt-4 text-[24px] font-extrabold leading-snug tracking-tight text-foreground sm:text-[28px]">{featured.title}</h2>
          <p className="mt-3 text-[14.5px] leading-7 text-muted">{featured.excerpt}</p>
          <div className="mt-5 flex items-center gap-4 text-[12.5px] text-muted tnum">
            <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" strokeWidth={1.7} /> {faNum(featured.readTime)} دقیقه مطالعه</span>
            <span>{featured.date}</span>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-foreground transition-colors group-hover:text-muted">
            ادامه مطلب <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
          </span>
        </div>
      </Link>

      {/* Grid */}
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {rest.map((a) => (
          <Link
            key={a.id}
            href="/magazine"
            className="group flex flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
          >
            <PropertyImage src={a.image} alt={a.title} className="aspect-[16/10] w-full" imgClassName="group-hover:scale-[1.04]" />
            <div className="flex flex-1 flex-col p-5">
              <span className="text-[12px] font-medium text-muted">{a.category}</span>
              <h3 className="mt-2 text-[16px] font-bold leading-7 text-foreground">{a.title}</h3>
              <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-muted">{a.excerpt}</p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {a.tags.map((t) => (
                  <span key={t} className="inline-flex items-center gap-1 rounded-full bg-surface-soft px-2.5 py-1 text-[11px] text-muted">
                    <Tag className="h-2.5 w-2.5" strokeWidth={1.8} /> {t}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-[12px] text-muted tnum">
                <span className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" strokeWidth={1.7} /> {faNum(a.readTime)} دقیقه</span>
                <span>{a.date}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
