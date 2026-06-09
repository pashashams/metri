import { Search, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/Button";

function Select({ label, options }: { label: string; options: string[] }) {
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <select className="input appearance-none pl-9 text-foreground">
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" strokeWidth={1.7} />
      </div>
    </div>
  );
}

/** Public project search/filter bar — also reused on /projects. */
export function SearchFilterBar({ withTitle = true }: { withTitle?: boolean }) {
  return (
    <div className="rounded-[var(--radius-lg)] border border-border bg-surface p-5 shadow-card sm:p-7">
      {withTitle && (
        <div className="mb-6 flex flex-col gap-1">
          <h3 className="text-[19px] font-extrabold text-foreground">جستجوی پروژه‌ها</h3>
          <p className="text-[14px] text-muted">پروژه مناسب خود را پیدا کنید.</p>
        </div>
      )}

      <div className="grid items-end gap-4 lg:grid-cols-12">
        <div className="lg:col-span-2">
          <Select label="شهر" options={["تهران", "لواسان", "کرج"]} />
        </div>
        <div className="grid grid-cols-2 gap-3 lg:col-span-3">
          <div>
            <label className="label">بودجه از</label>
            <input className="input tnum" placeholder="۵۰ میلیون" />
          </div>
          <div>
            <label className="label">تا</label>
            <input className="input tnum" placeholder="۵۰۰ میلیون" />
          </div>
        </div>
        <div className="lg:col-span-2">
          <Select label="نوع پروژه" options={["همه انواع", "مسکونی", "مسکونی لوکس", "اداری-مسکونی", "ویلایی"]} />
        </div>
        <div className="lg:col-span-2">
          <Select label="وضعیت تأمین" options={["همه وضعیت‌ها", "در حال تأمین", "تکمیل شده", "جدید"]} />
        </div>
        <div className="lg:col-span-2">
          <Select label="بازده مورد انتظار" options={["همه بازده‌ها", "بالای ۳۰٪", "۲۵ تا ۳۰٪", "زیر ۲۵٪"]} />
        </div>
        <div className="lg:col-span-1">
          <Button size="md" className="w-full">
            <Search className="h-4 w-4" strokeWidth={1.9} />
            جستجو
          </Button>
        </div>
      </div>
    </div>
  );
}
