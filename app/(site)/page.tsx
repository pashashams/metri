import { projects, faqGroups, type FaqItem, type Project } from "@/lib/data";
import { Hero } from "@/components/home/Hero";
import {
  ValueStrip,
  HowItWorks,
  Stats,
  DashboardPreview,
  FinalCta,
  FeaturedHeaderAction,
  FaqViewAllAction,
  FaqSupportCard,
} from "@/components/home/sections";
import { HomeSearch } from "@/components/home/HomeSearch";
import { HomeProjectCard } from "@/components/home/HomeProjectCard";
import { InvestmentCalculator } from "@/components/home/InvestmentCalculator";
import { FaqAccordion } from "@/components/FaqAccordion";
import { SectionHeader } from "@/components/ui/primitives";
import { OrganizationSchema, WebSiteSchema } from "@/components/seo/schemas";
import { buildMetadata } from "@/lib/seo/metadata";
import { getHomepageData } from "@/lib/api/server";
import { mapProjectCard } from "@/lib/api/mappers";

export const metadata = buildMetadata({ path: "/" });

const MOCK_HOME_FAQ: FaqItem[] = [
  faqGroups[1].items[0], // مالکیت در سند
  faqGroups[0].items[0], // حداقل مبلغ
  faqGroups[0].items[1], // دریافت سود
  faqGroups[1].items[1], // فروش قبل از پایان
];

export default async function HomePage() {
  // Real data from the backend; fall back to curated mock content only when the
  // backend has no public projects/FAQ yet (keeps the marketing page complete).
  let featured: Project[] = projects.slice(0, 4);
  let homeFaq: FaqItem[] = MOCK_HOME_FAQ;
  try {
    const data = await getHomepageData();
    if (data.featuredProjects.length) featured = data.featuredProjects.map(mapProjectCard);
    if (data.faqPreview.length) {
      homeFaq = data.faqPreview.map((f) => ({ q: f.question, a: f.answer }));
    }
  } catch {
    /* backend unavailable → keep mock fallback so the page still renders */
  }

  return (
    <div className="pb-24">
      <OrganizationSchema />
      <WebSiteSchema />
      <Hero />
      <ValueStrip />

      {/* Pre-login investment calculator */}
      <section className="container-x pt-20 sm:pt-24">
        <SectionHeader
          title="چقدر می‌توانید سرمایه‌گذاری کنید؟"
          description="مبلغ موردنظرتان را وارد کنید و ببینید چند متر در یک پروژه مالک می‌شوید."
        />
        <div className="mt-8">
          <InvestmentCalculator
            projects={featured.map((p) => ({
              id: p.id,
              title: p.title,
              pricePerMeter: p.pricePerMeter,
              minInvest: p.minInvest,
            }))}
          />
        </div>
      </section>

      {/* Project search */}
      <section className="container-x pt-20 sm:pt-24">
        <HomeSearch />
      </section>

      <HowItWorks />
      <Stats />

      {/* Featured projects */}
      <section className="container-x pt-20 sm:pt-24">
        <SectionHeader
          title="پروژه‌های منتخب"
          description="گزیده‌ای از معتبرترین پروژه‌های در حال تأمین سرمایه."
          action={<FeaturedHeaderAction />}
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => (
            <HomeProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>

      <DashboardPreview />

      {/* FAQ */}
      <section className="container-x pt-20 sm:pt-24">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.4fr] lg:gap-12">
          <div className="flex flex-col gap-6">
            <SectionHeader
              title="سوالات متداول"
              description="پاسخ پرسش‌های رایج درباره سرمایه‌گذاری متری در ملک."
              action={<FaqViewAllAction />}
            />
            <FaqSupportCard />
          </div>
          <FaqAccordion items={homeFaq} />
        </div>
      </section>

      <FinalCta />
    </div>
  );
}
