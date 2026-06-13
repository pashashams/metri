import type { Metadata } from "next";

/* ---------------------------------------------------------------------------
 * Central SEO configuration + a single buildMetadata() helper used by every
 * public page so titles, canonical URLs and OpenGraph/Twitter stay consistent.
 * ------------------------------------------------------------------------- */

export const siteConfig = {
  name: "متری",
  /** Default brand line appended when a page provides no title. */
  defaultTitle: "متری | سرمایه‌گذاری متری در املاک",
  description:
    "متری، پلتفرم سرمایه‌گذاری متری در املاک؛ شفاف، امن و هوشمند. مالکیت واقعی و سهیم شدن در رشد ارزش املاک بهترین مناطق تهران.",
  /** Public base URL — override per environment via NEXT_PUBLIC_SITE_URL. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://melkmetri.com").replace(/\/$/, ""),
  locale: "fa_IR",
  keywords: ["متری", "سرمایه‌گذاری متری", "سرمایه‌گذاری املاک", "خرید متری", "مالکیت متری", "املاک تهران"],
  ogImage: "/opengraph-image",
  organization: {
    legalName: "متری",
    phone: "۰۲۱-۹۱۰۰۸۰۸۰",
    phoneE164: "+982191008080",
    email: "info@melkmetri.com",
    address: "تهران، خیابان ولیعصر، پلاک ۱۰۰، طبقه ۵",
    city: "تهران",
    country: "IR",
  },
} as const;

export interface BuildMetadataInput {
  /** Page-specific title (brand name is appended automatically). */
  title?: string;
  description?: string;
  /** Canonical path, e.g. "/projects" or "/projects/ava-zaferanieh". */
  path?: string;
  /** Absolute or root-relative OG image URL. */
  ogImage?: string;
  ogType?: "website" | "article";
  keywords?: readonly string[];
  noIndex?: boolean;
}

/** Compose a Next.js Metadata object from a small set of page inputs. */
export function buildMetadata({
  title,
  description,
  path = "/",
  ogImage,
  ogType = "website",
  keywords,
  noIndex,
}: BuildMetadataInput = {}): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.defaultTitle;
  const desc = description ?? siteConfig.description;
  const image = ogImage ?? siteConfig.ogImage;

  return {
    title: fullTitle,
    description: desc,
    keywords: [...(keywords ?? siteConfig.keywords)],
    alternates: { canonical: path },
    openGraph: {
      title: fullTitle,
      description: desc,
      url: path,
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      type: ogType,
      images: [{ url: image, width: 1200, height: 630, alt: fullTitle }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description: desc,
      images: [image],
    },
    robots: noIndex ? { index: false, follow: false } : undefined,
  };
}
