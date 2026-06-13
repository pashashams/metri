import { ShieldCheck, Clock3 } from "lucide-react";
import { Badge, Card } from "@/components/ui/primitives";
import { BreadcrumbSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";
import { LICENSES_INTRO, TRUST_ITEMS, LEGAL_ENTITY } from "@/lib/content/licenses";

export const metadata = buildMetadata({
  title: "مجوزها و اعتماد",
  description:
    "چارچوب حقوقی، اقدامات حفاظتی و وضعیت مجوزهای متری؛ شفاف و قابل پیگیری.",
  path: "/licenses",
});

export default function LicensesPage() {
  return (
    <div className="container-x py-12 sm:py-16">
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "مجوزها و اعتماد", path: "/licenses" },
        ]}
      />

      <header className="max-w-2xl">
        <p className="text-[13px] font-semibold text-gold">{LICENSES_INTRO.eyebrow}</p>
        <h1 className="mt-3 text-[30px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
          {LICENSES_INTRO.title}
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">{LICENSES_INTRO.description}</p>
      </header>

      {/* Trust items */}
      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        {TRUST_ITEMS.map((item) => {
          const pending = item.status === "in_progress";
          return (
            <Card key={item.key} className="flex flex-col gap-3 p-6">
              <div className="flex items-start justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-gold-line bg-gold-soft text-gold">
                  {pending ? (
                    <Clock3 className="h-5 w-5" strokeWidth={1.7} />
                  ) : (
                    <ShieldCheck className="h-5 w-5" strokeWidth={1.7} />
                  )}
                </span>
                <Badge tone={pending ? "muted" : "success"}>
                  {pending ? "در حال تکمیل" : "فعال"}
                </Badge>
              </div>
              <h2 className="text-[16px] font-bold text-foreground">{item.title}</h2>
              <p className="text-[13.5px] leading-7 text-muted">{item.body}</p>
            </Card>
          );
        })}
      </section>

      {/* Legal entity details */}
      <section className="mt-12">
        <h2 className="text-[18px] font-extrabold text-foreground">اطلاعات پلتفرم</h2>
        <Card className="mt-5 divide-y divide-border p-0">
          {LEGAL_ENTITY.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-6 py-4">
              <span className="text-[13.5px] text-muted">{row.label}</span>
              <span className="text-[14px] font-semibold text-foreground tnum">{row.value}</span>
            </div>
          ))}
        </Card>
      </section>
    </div>
  );
}
