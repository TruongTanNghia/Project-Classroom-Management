import { kimEnv, type KimPageProps } from "../env";
import { pageMetadata } from "../page-meta";

import KimArchive from "@/components/kim/KimArchive";
import KimShell from "@/components/kim/KimShell";
import { KimNextPage, KimPageHero } from "@/components/kim/KimPageHero";
import KimProjects from "@/components/kim/KimProjects";
import { ARCHIVE } from "@/components/kim/projects-archive";

/* Trang Dự án (/projects, và /projects/<dự án> mở thẳng hộp chi tiết một dự án trong kho):
   phần mở đầu, 7 dự án tiêu biểu (KimProjects), "Kho dự án" với các dự án khác (KimArchive),
   rồi "Trang tiếp theo". Chân trang (khối Liên hệ) nằm trong KimShell, trang nào cũng có. */
export const generateMetadata = () => pageMetadata("projects");

/** số dự án tiêu biểu ở khối trên (KimProjects) */
const FEATURED = 7;

export default async function KimProjectsPage({ searchParams }: KimPageProps) {
  const { lang, dark, jewel } = await kimEnv(searchParams);
  return (
    <KimShell lang={lang} dark={dark} jewel={jewel} current="projects">
      <KimPageHero
        lang={lang}
        page="projects"
        stats={[
          [String(FEATURED + ARCHIVE.length), ["dự án trên trang", "projects on this page"]],
          ["120+", ["dự án đã thực hiện", "projects delivered"]],
        ]}
      />
      <KimProjects lang={lang} />
      <KimArchive lang={lang} />
      <KimNextPage lang={lang} page="projects" />
    </KimShell>
  );
}
