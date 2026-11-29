import { kimEnv, type KimPageProps } from "../env";
import { pageMetadata } from "../page-meta";

import KimCareers from "@/components/kim/KimCareers";
import KimShell from "@/components/kim/KimShell";
import { KimNextPage, KimPageHero } from "@/components/kim/KimPageHero";
import KimRoadmap from "@/components/kim/KimRoadmap";

/* Trang Roadmap AI Engineer (/roadmap, và /roadmap/<ô> mở thẳng chi tiết một ô).
   Nội dung lấy từ bản roadmap anh Nghĩa đưa (UI/AI_ENGINEER_ROADMAP_CODER_XUAT_NGU.html),
   dựng lại theo phong cách Xưởng Kim: xem KimRoadmap.tsx và roadmap-data.ts.
   Dưới bản đồ là "Bản đồ nghề nghiệp ngành AI" (KimCareers.tsx): học xong thì làm được nghề gì. */
export const generateMetadata = () => pageMetadata("roadmap");

export default async function KimRoadmapPage({ searchParams }: KimPageProps) {
  const { lang, dark, jewel } = await kimEnv(searchParams);
  return (
    <KimShell lang={lang} dark={dark} jewel={jewel} current="roadmap">
      <KimPageHero lang={lang} page="roadmap" />
      <KimRoadmap lang={lang} />
      <KimCareers lang={lang} />
      <KimNextPage lang={lang} page="roadmap" />
    </KimShell>
  );
}
