import { siteConfig } from "./metadata";
import type { Project, Article, FaqItem } from "@/lib/data";

/* ---------------------------------------------------------------------------
 * Plain JSON-LD builders. These return serializable objects only; the React
 * <JsonLd /> components in components/seo render them into <script> tags.
 * ------------------------------------------------------------------------- */

type Json = Record<string, unknown>;

/** Resolve a path to an absolute URL using the configured site origin. */
export const abs = (path: string): string =>
  path.startsWith("http") ? path : `${siteConfig.url}${path.startsWith("/") ? "" : "/"}${path}`;

export function organizationSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.name,
    legalName: siteConfig.organization.legalName,
    url: siteConfig.url,
    logo: abs("/opengraph-image"),
    email: siteConfig.organization.email,
    telephone: siteConfig.organization.phoneE164,
    address: {
      "@type": "PostalAddress",
      streetAddress: siteConfig.organization.address,
      addressLocality: siteConfig.organization.city,
      addressCountry: siteConfig.organization.country,
    },
    contactPoint: {
      "@type": "ContactPoint",
      telephone: siteConfig.organization.phoneE164,
      contactType: "customer support",
      email: siteConfig.organization.email,
      availableLanguage: ["fa"],
    },
  };
}

export function websiteSchema(): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteConfig.name,
    url: siteConfig.url,
    inLanguage: "fa-IR",
    description: siteConfig.description,
  };
}

export function breadcrumbSchema(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: abs(item.path),
    })),
  };
}

export function collectionPageSchema(input: {
  name: string;
  path: string;
  description?: string;
  items: { name: string; path: string }[];
}): Json {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    url: abs(input.path),
    description: input.description,
    inLanguage: "fa-IR",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: input.items.length,
      itemListElement: input.items.map((item, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        url: abs(item.path),
      })),
    },
  };
}

export function realEstateListingSchema(project: Project): Json {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: project.title,
    url: abs(`/projects/${project.id}`),
    description: project.description,
    image: abs(project.image),
    datePosted: undefined,
    inLanguage: "fa-IR",
    address: {
      "@type": "PostalAddress",
      addressLocality: project.city,
      addressRegion: project.district,
      addressCountry: "IR",
    },
    offers: {
      "@type": "Offer",
      priceCurrency: "IRT",
      price: project.pricePerMeter,
      description: "قیمت هر متر مربع",
      availability:
        project.status === "completed"
          ? "https://schema.org/SoldOut"
          : "https://schema.org/InStock",
    },
  };
}

export function articleSchema(article: Article): Json {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: abs(article.image),
    articleSection: article.category,
    keywords: article.tags.join("، "),
    inLanguage: "fa-IR",
    url: abs(`/magazine/${article.id}`),
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      logo: { "@type": "ImageObject", url: abs("/opengraph-image") },
    },
  };
}

export function faqPageSchema(items: FaqItem[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
