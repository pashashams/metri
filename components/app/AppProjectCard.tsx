import Link from "next/link";
import { MapPin, TrendingUp, ArrowLeft } from "lucide-react";

import type { Project } from "@/lib/data";
import { faNum, faPercent, shortToman } from "@/lib/utils";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { ProgressBar } from "@/components/ui/primitives";
import { RiskBadge } from "@/components/ui/RiskBadge";

/**
 * App-native project card — more compact and transactional than the public
 * marketing cards. Links to the in-app, action-focused detail at
 * /app/projects/[id] (not the SEO public page). Shows the figures an investor
 * decides on: price/meter, return, funding, minimum.
 */
export function AppProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/app/projects/${project.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card transition-all duration-300 hover:border-gold-line hover:shadow-soft"
    >
      <div className="relative">
        <PropertyImage
          src={project.image}
          alt={project.title}
          className="aspect-[16/9] w-full"
          imgClassName="group-hover:scale-[1.03]"
        />
        {project.riskLevel && (
          <span className="absolute right-3 top-3">
            <RiskBadge level={project.riskLevel} className="backdrop-blur" />
          </span>
        )}
        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-foreground/85 px-2.5 py-1 text-[11px] font-medium text-primary-foreground backdrop-blur tnum">
          {faPercent(project.funding)} تأمین
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="truncate text-[15px] font-bold leading-6 text-foreground">{project.title}</h3>
        <div className="mt-1 flex min-w-0 items-center gap-1.5 text-[12px] text-muted">
          <MapPin className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
          <span className="truncate">{project.location}</span>
        </div>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <div className="min-w-0 rounded-[12px] bg-surface-soft p-3">
            <div className="text-[11px] text-muted">قیمت هر متر</div>
            <div className="mt-1 flex min-w-0 flex-wrap items-baseline gap-x-1 text-foreground">
              <span className="num tnum text-[13.5px] font-extrabold">{faNum(project.pricePerMeter)}</span>
              <span className="text-[10px] font-medium text-muted">تومان</span>
            </div>
          </div>
          <div className="min-w-0 rounded-[12px] bg-surface-soft p-3">
            <div className="text-[11px] text-muted">بازده سالانه</div>
            <div className="mt-1 inline-flex items-center gap-1 text-[13.5px] font-extrabold text-success tnum">
              <TrendingUp className="h-3.5 w-3.5 shrink-0" strokeWidth={2} />
              {faPercent(project.expectedReturn)}
            </div>
          </div>
        </div>

        <div className="mt-auto pt-4">
          <ProgressBar value={project.funding} className="h-1.5" />
          {project.minInvest > 0 && (
            <div className="mt-3 flex items-center justify-between text-[12px]">
              <span className="text-muted">حداقل سرمایه‌گذاری</span>
              <span className="font-bold text-foreground tnum">{shortToman(project.minInvest)}</span>
            </div>
          )}
          <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
            <span className="text-[13px] font-semibold text-foreground transition-colors group-hover:text-gold">
              مشاهده و سرمایه‌گذاری
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-border-strong text-foreground transition-colors group-hover:border-gold-line group-hover:bg-gold-soft group-hover:text-gold">
              <ArrowLeft className="h-4 w-4" strokeWidth={1.8} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
