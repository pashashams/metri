import Link from "next/link";
import { MapPin, TrendingUp, ArrowLeft } from "lucide-react";
import type { Project } from "@/lib/data";
import { faPercent, toman, shortToman } from "@/lib/utils";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { Badge, ProgressBar } from "@/components/ui/primitives";
import { RiskBadge } from "@/components/ui/RiskBadge";

/**
 * Homepage variant of ProjectCard. Same Project shape and same /projects/[id]
 * link as the shared card, but tuned for the formal investment direction:
 * a gold ownership hairline, stronger financial number hierarchy, and the
 * minimum-investment figure (more useful than the investor count, which is 0
 * for backend-sourced cards). The shared ProjectCard on /projects is untouched.
 */
export function HomeProjectCard({ project }: { project: Project }) {
  const hasMinInvest = project.minInvest > 0;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-gold-line hover:shadow-soft"
    >
      <div className="relative">
        <PropertyImage
          src={project.image}
          alt={project.title}
          className="aspect-[16/11] w-full"
          imgClassName="group-hover:scale-[1.04]"
        />
        {project.badge && (
          <span className="absolute right-3 top-3">
            <Badge tone={project.status === "new" ? "new" : "neutral"} className="backdrop-blur">
              {project.badge}
            </Badge>
          </span>
        )}
        {project.riskLevel && (
          <span className="absolute left-3 top-3">
            <RiskBadge level={project.riskLevel} className="backdrop-blur" />
          </span>
        )}
        {/* gold ownership hairline */}
        <span className="absolute inset-x-0 bottom-0 h-[2px] bg-gold/70" aria-hidden />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[17px] font-bold leading-6 text-foreground">{project.title}</h3>
        <div className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
          {project.location}
        </div>

        {/* financial figures */}
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-[12px] border border-border bg-surface-soft p-3.5">
            <div className="text-[12px] text-muted">قیمت هر متر</div>
            <div className="mt-1.5 text-[15.5px] font-extrabold text-foreground tnum">
              {toman(project.pricePerMeter)}
            </div>
          </div>
          <div className="rounded-[12px] border border-border bg-surface-soft p-3.5">
            <div className="text-[12px] text-muted">بازده سالانه</div>
            <div className="mt-1.5 inline-flex items-center gap-1 text-[15.5px] font-extrabold text-success tnum">
              <TrendingUp className="h-4 w-4" strokeWidth={2} />
              {faPercent(project.expectedReturn)}
            </div>
          </div>
        </div>

        <div className="mt-auto pt-5">
          <div className="mb-2 flex items-center justify-between text-[12.5px]">
            <span className="text-muted">تأمین سرمایه</span>
            <span className="font-bold text-foreground tnum">{faPercent(project.funding)}</span>
          </div>
          <ProgressBar value={project.funding} className="h-2" />

          {hasMinInvest && (
            <div className="mt-4 flex items-center justify-between text-[13px]">
              <span className="text-muted">حداقل سرمایه‌گذاری</span>
              <span className="font-bold text-foreground tnum">{shortToman(project.minInvest)}</span>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <span className="text-[13.5px] font-semibold text-foreground transition-colors group-hover:text-gold">مشاهده جزئیات</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border-strong text-foreground transition-colors group-hover:border-gold-line group-hover:bg-gold-soft group-hover:text-gold">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
