"use client";

import { useRouter } from "next/navigation";
import { Search, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";

/**
 * Simplified homepage project search — a calm, four-field entry point.
 * It deliberately does NOT duplicate the advanced filter on /projects; the
 * full filtering experience lives there. Submitting just routes the visitor
 * to the projects page (no new backend calls).
 */

function Field({
  id,
  label,
  options,
}: {
  id: string;
  label: string;
  options: string[];
}) {
  return (
    <div>
      <label htmlFor={id} className="label">
        {label}
      </label>
      <div className="relative">
        <select id={id} className="input appearance-none pl-9 text-foreground">
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          strokeWidth={1.7}
          aria-hidden
        />
      </div>
    </div>
  );
}

export function HomeSearch() {
  const router = useRouter();

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push("/projects");
      }}
      className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card sm:p-7"
      aria-label="جستجوی سریع پروژه‌ها"
    >
      <div className="mb-6 flex items-center gap-3">
        <span className="h-8 w-1 rounded-full bg-gold" aria-hidden />
        <div>
          <h2 className="text-[19px] font-extrabold tracking-tight text-foreground">
            جستجوی پروژه‌ها
          </h2>
          <p className="mt-0.5 text-[13.5px] text-muted">
            پروژه‌های معتبر را براساس شهر، بودجه و بازده مورد انتظار پیدا کنید.
          </p>
        </div>
      </div>

      <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-9">
        <div className="lg:col-span-2">
          <Field id="home-search-city" label="شهر" options={["همه شهرها", "تهران", "لواسان", "کرج"]} />
        </div>
        <div className="lg:col-span-2">
          <Field
            id="home-search-type"
            label="نوع پروژه"
            options={["همه انواع", "مسکونی", "مسکونی لوکس", "اداری-مسکونی", "ویلایی"]}
          />
        </div>
        <div className="lg:col-span-2">
          <Field
            id="home-search-budget"
            label="بودجه"
            options={["هر بودجه‌ای", "تا ۵۰ میلیون", "۵۰ تا ۲۰۰ میلیون", "۲۰۰ تا ۵۰۰ میلیون", "بالای ۵۰۰ میلیون"]}
          />
        </div>
        <div className="lg:col-span-2">
          <Field
            id="home-search-return"
            label="بازده مورد انتظار"
            options={["همه بازده‌ها", "بالای ۳۰٪", "۲۵ تا ۳۰٪", "زیر ۲۵٪"]}
          />
        </div>
        <div className="lg:col-span-1">
          <Button type="submit" size="md" className="w-full rounded-[14px]">
            <Search className="h-4 w-4" strokeWidth={1.9} />
            جستجو
          </Button>
        </div>
      </div>
    </form>
  );
}
