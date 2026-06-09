"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Generic accordion. Mirrors the interaction/markup of FaqAccordion but accepts
 * arbitrary ReactNode title/content so it can be reused beyond FAQs.
 */

export interface AccordionItem {
  title: React.ReactNode;
  content: React.ReactNode;
}

export function Accordion({
  items,
  defaultOpen = 0,
  allowMultiple = false,
  className,
}: {
  items: AccordionItem[];
  defaultOpen?: number | number[] | null;
  allowMultiple?: boolean;
  className?: string;
}) {
  const initial = new Set<number>(
    defaultOpen === null
      ? []
      : Array.isArray(defaultOpen)
        ? defaultOpen
        : [defaultOpen],
  );
  const [open, setOpen] = useState<Set<number>>(initial);

  const toggle = (i: number) => {
    setOpen((prev) => {
      const next = new Set(allowMultiple ? prev : []);
      if (prev.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  return (
    <div
      className={cn(
        "divide-y divide-border overflow-hidden rounded-[var(--radius-lg)] border border-border bg-surface",
        className,
      )}
    >
      {items.map((item, i) => {
        const isOpen = open.has(i);
        return (
          <div key={i}>
            <button
              type="button"
              onClick={() => toggle(i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-5 text-right transition-colors hover:bg-surface-muted sm:px-6"
            >
              <span className="text-[15px] font-bold text-foreground">{item.title}</span>
              <span
                className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isOpen
                    ? "border-foreground bg-foreground text-primary-foreground"
                    : "border-border text-muted",
                )}
              >
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            <div
              className={cn(
                "grid transition-all duration-300 ease-out",
                isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="overflow-hidden">
                <div className="px-5 pb-6 text-[14px] leading-7 text-muted sm:px-6">
                  {item.content}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
