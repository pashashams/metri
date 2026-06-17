import { Building2, Ruler, FileText, PieChart, ChevronLeft, type LucideIcon } from "lucide-react";

interface Node {
  icon: LucideIcon;
  label: string;
}

// The ownership journey, right-to-left: choose a project → buy meters → see
// documents → hold the asset. A calm, abstract visual — no stock photography.
const NODES: Node[] = [
  { icon: Building2, label: "پروژه" },
  { icon: Ruler, label: "متر" },
  { icon: FileText, label: "سند" },
  { icon: PieChart, label: "دارایی" },
];

/** Compact illustration-like band for the home hero. Stays within 320px. */
export function AppHeroVisual() {
  return (
    <div className="flex items-stretch justify-between gap-1 rounded-[var(--radius-md)] border border-gold-line bg-gold-soft/60 p-3">
      {NODES.map((n, i) => {
        const Icon = n.icon;
        return (
          <div key={n.label} className="flex flex-1 items-center gap-1">
            <div className="flex min-w-0 flex-1 flex-col items-center gap-1.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-gold-line bg-surface text-gold">
                <Icon className="h-[17px] w-[17px]" strokeWidth={1.8} />
              </span>
              <span className="text-[10.5px] font-medium text-foreground">{n.label}</span>
            </div>
            {i < NODES.length - 1 && (
              <ChevronLeft className="h-3.5 w-3.5 shrink-0 text-gold/70" strokeWidth={2} aria-hidden />
            )}
          </div>
        );
      })}
    </div>
  );
}
