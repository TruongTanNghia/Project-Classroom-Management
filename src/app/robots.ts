import type { MetadataRoute } from "next";
import { headers } from "next/headers";

import { isPublicHost } from "@/lib/hosts";

/* robots.txt theo tên miền (middleware bỏ qua tệp .txt nên phải tự xét ở đây):
   - aihoclaptrinh.com: cho máy tìm kiếm đọc mọi trang công khai, chỉ đường tới sitemap;
     không đọc /api (máy chủ) và /bienlai (biên lai riêng của học viên).
   - admin.aihoclaptrinh.com và tên miền khác: cấm hết. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!isPublicHost((await headers()).get("host"))) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/bienlai/"] },
    sitemap: "https://www.aihoclaptrinh.com/sitemap.xml",
    host: "https://www.aihoclaptrinh.com",
  };
}
