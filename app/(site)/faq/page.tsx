import { HelpCircle, MessageCircle } from "lucide-react";
import { faqGroups } from "@/lib/data";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ButtonLink } from "@/components/ui/Button";
import { BreadcrumbSchema, FaqSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata = buildMetadata({
  title: "پرسش‌های متداول",
  description:
    "پاسخ پرسش‌های رایج درباره سرمایه‌گذاری متری، مالکیت، پرداخت و قوانین ملک متری.",
  path: "/faq",
});

export default function FaqPage() {
  const allFaqs = faqGroups.flatMap((g) => g.items);

  return (
    <div className="container-x py-12 sm:py-16">
      <FaqSchema items={allFaqs} />
      <BreadcrumbSchema
        items={[
          { name: "خانه", path: "/" },
          { name: "پرسش‌های متداول", path: "/faq" },
        ]}
      />
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface-soft text-foreground">
          <HelpCircle className="h-6 w-6" strokeWidth={1.6} />
        </span>
        <h1 className="mt-5 text-[30px] font-extrabold tracking-tight text-foreground sm:text-[36px]">
          سؤالات متداول
        </h1>
        <p className="mt-3 text-[15px] leading-7 text-muted">
          پاسخ پرسش‌های رایج درباره سرمایه‌گذاری متری، مالکیت، پرداخت و قوانین را اینجا بیابید.
        </p>
      </div>

      <div className="mx-auto mt-12 max-w-3xl space-y-10">
        {faqGroups.map((g) => (
          <div key={g.group}>
            <h2 className="mb-4 text-[17px] font-extrabold text-foreground">{g.group}</h2>
            <FaqAccordion items={g.items} />
          </div>
        ))}
      </div>

      <div className="mx-auto mt-14 max-w-3xl">
        <div className="flex flex-col items-center justify-between gap-4 rounded-[var(--radius-lg)] border border-border bg-surface-warm p-7 text-center sm:flex-row sm:text-right">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-primary-foreground">
              <MessageCircle className="h-5 w-5" strokeWidth={1.7} />
            </span>
            <div>
              <h3 className="text-[16px] font-extrabold text-foreground">پاسخ خود را پیدا نکردید؟</h3>
              <p className="mt-0.5 text-[13.5px] text-muted">تیم پشتیبانی ما آماده پاسخ‌گویی به شماست.</p>
            </div>
          </div>
          <ButtonLink href="/contact" size="md" className="shrink-0">تماس با پشتیبانی</ButtonLink>
        </div>
      </div>
    </div>
  );
}
