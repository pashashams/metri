import Link from "next/link";
import { MapPin, TrendingUp, ArrowLeft } from "lucide-react";
import type { Project } from "@/lib/data";
import { faNum, faPercent, toman } from "@/lib/utils";
import { PropertyImage } from "@/components/ui/PropertyImage";
import { Badge, ProgressBar } from "@/components/ui/primitives";
import { RiskBadge } from "@/components/ui/RiskBadge";

export function ProjectCard({ project }: { project: Project }) {
  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex h-full flex-col overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-soft"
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
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[17px] font-bold text-foreground">{project.title}</h3>
        <div className="mt-1.5 flex items-center gap-1.5 text-[13px] text-muted">
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.7} />
          {project.location}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div>
            <div className="text-[12px] text-muted">قیمت هر متر</div>
            <div className="mt-0.5 text-[14px] font-bold text-foreground tnum">
              {toman(project.pricePerMeter)}
            </div>
          </div>
          <div>
            <div className="text-[12px] text-muted">بازده سالانه</div>
            <div className="mt-0.5 inline-flex items-center gap-1 text-[14px] font-bold text-success tnum">
              <TrendingUp className="h-3.5 w-3.5" strokeWidth={2} />
              {faPercent(project.expectedReturn)}
            </div>
          </div>
        </div>

        <div className="mt-auto pt-5">
          <div className="mb-2 flex items-center justify-between text-[12px]">
            <span className="text-muted">تأمین سرمایه</span>
            <span className="font-semibold text-foreground tnum">{faPercent(project.funding)}</span>
          </div>
          <ProgressBar value={project.funding} />
          <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
            <span className="text-[13px] text-muted">
              {faNum(project.investors)} سرمایه‌گذار
            </span>
            <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-foreground transition-colors group-hover:text-muted">
              مشاهده جزئیات
              <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
