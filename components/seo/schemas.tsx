import type { Project, Article, FaqItem } from "@/lib/data";
import {
  organizationSchema,
  websiteSchema,
  breadcrumbSchema,
  collectionPageSchema,
  realEstateListingSchema,
  articleSchema,
  faqPageSchema,
} from "@/lib/seo/jsonld";
import { JsonLd } from "./JsonLd";

/* Thin, declarative wrappers around the JSON-LD builders in lib/seo/jsonld. */

export function OrganizationSchema() {
  return <JsonLd data={organizationSchema()} />;
}

export function WebSiteSchema() {
  return <JsonLd data={websiteSchema()} />;
}

export function BreadcrumbSchema({ items }: { items: { name: string; path: string }[] }) {
  return <JsonLd data={breadcrumbSchema(items)} />;
}

export function CollectionSchema(props: {
  name: string;
  path: string;
  description?: string;
  items: { name: string; path: string }[];
}) {
  return <JsonLd data={collectionPageSchema(props)} />;
}

export function ProjectSchema({ project }: { project: Project }) {
  return <JsonLd data={realEstateListingSchema(project)} />;
}

export function ArticleSchema({ article }: { article: Article }) {
  return <JsonLd data={articleSchema(article)} />;
}

export function FaqSchema({ items }: { items: FaqItem[] }) {
  return <JsonLd data={faqPageSchema(items)} />;
}
