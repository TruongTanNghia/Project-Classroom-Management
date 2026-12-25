import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { COURSES } from "@/components/kim/courses-data";
import { PAGES } from "@/components/kim/site";
import { isPublicHost } from "@/lib/hosts";

/* sitemap.xml cho Google: trang chủ, các trang công khai, và trang riêng của từng khoá
   (/courses/<khoá> có tiêu đề + canonical riêng, xem src/app/kim/page-meta.ts).
   /roadmap/<ô> và /projects/<dự án> không có ở đây: canonical của chúng là trang mẹ.
   Đổi nội dung lớn thì sửa UPDATED để Google biết mà đọc lại. */
const SITE = "https://www.aihoclaptrinh.com";
const UPDATED = new Date("2026-12-25");

const PRIORITY: Partial<Record<string, number>> = { courses: 0.9, roadmap: 0.8, path: 0.7, projects: 0.7, contact: 0.6 };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isPublicHost((await headers()).get("host"))) return [];
  return [
    { url: SITE + "/", lastModified: UPDATED, changeFrequency: "weekly", priority: 1 },
    ...PAGES.map((p) => ({
      url: `${SITE}/${p.key}`,
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: PRIORITY[p.key] ?? 0.5,
    })),
    ...COURSES.map((c) => ({
      url: `${SITE}/courses/${c.slug}`,
      lastModified: UPDATED,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
