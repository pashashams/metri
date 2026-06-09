"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

export function Tabs({ tabs }: { tabs: { label: string; content: React.ReactNode }[] }) {
  const [active, setActive] = useState(0);

  return (
    <div>
      <div className="flex gap-1 overflow-x-auto border-b border-border">
        {tabs.map((t, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={cn(
              "relative whitespace-nowrap px-4 py-3 text-[14px] transition-colors",
              active === i ? "font-semibold text-foreground" : "text-muted hover:text-foreground",
            )}
          >
            {t.label}
            {active === i && <span className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-foreground" />}
          </button>
        ))}
      </div>
      <div className="pt-6">{tabs[active].content}</div>
    </div>
  );
}
