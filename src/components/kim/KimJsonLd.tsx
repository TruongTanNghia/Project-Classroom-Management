/* Dữ liệu có cấu trúc (JSON-LD, schema.org) cho máy tìm kiếm — không hiện gì trên trang.
   Mọi trang: tổ chức AIhoclaptrinh, người (Trương Tấn Nghĩa, Co-Founder), website, đường dẫn
   breadcrumb. Trang Khoá học: thêm danh sách 9 khoá kèm học phí mỗi buổi.
   Chỉ ghi điều có thật trên trang (địa chỉ Nha Trang, số Zalo, email công khai ở khối Liên hệ). */
import { CERT } from "./cert-data";
import { COURSES, countSessions } from "./courses-data";
import { tx, type KimLang } from "./i18n-kim";
import { HOME_NAV, pageOf, type PageKey } from "./site";

const SITE = "https://www.aihoclaptrinh.com";
const ORG = SITE + "/#org";
const PERSON = SITE + "/#nghia";

export default function KimJsonLd({ lang, current }: { lang: KimLang; current: PageKey | null }) {
  const graph: object[] = [
    {
      "@type": "EducationalOrganization",
      "@id": ORG,
      name: "AIhoclaptrinh",
      alternateName: "AI Học Lập Trình",
      url: SITE + "/",
      logo: SITE + "/kim/logo-512.jpg",
      image: SITE + "/kim/og.jpg",
      email: "aihoclaptrinh@gmail.com",
      telephone: "+84862554248",
      address: { "@type": "PostalAddress", addressLocality: "Nha Trang", addressRegion: "Khánh Hòa", addressCountry: "VN" },
      founder: { "@id": PERSON },
      sameAs: ["https://github.com/TruongTanNghia", "https://zalo.me/0862554248"],
    },
    {
      "@type": "Person",
      "@id": PERSON,
      name: "Trương Tấn Nghĩa",
      jobTitle: "Co-Founder",
      worksFor: { "@id": ORG },
      url: SITE + "/journey",
      image: SITE + "/kim/portrait.webp",
      address: { "@type": "PostalAddress", addressLocality: "Nha Trang", addressCountry: "VN" },
      knowsAbout: [
        "Machine learning", "Deep learning", "Reinforcement learning", "Computer vision",
        "NLP", "Large language models", "Edge AI", "AI agents", "Robotics",
      ],
      hasCredential: {
        "@type": "EducationalOccupationalCredential",
        name: tx(lang, CERT.name),
        credentialCategory: "certificate",
        identifier: CERT.no,
        dateCreated: CERT.issued,
        image: SITE + CERT.img,
        recognizedBy: { "@type": "CollegeOrUniversity", name: tx(lang, CERT.issuer) },
      },
      sameAs: ["https://github.com/TruongTanNghia"],
    },
    {
      "@type": "WebSite",
      "@id": SITE + "/#website",
      url: SITE + "/",
      name: "AIhoclaptrinh",
      inLanguage: ["vi", "en"],
      publisher: { "@id": ORG },
    },
  ];

  if (current) {
    graph.push({
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: tx(lang, HOME_NAV), item: SITE + "/" },
        { "@type": "ListItem", position: 2, name: tx(lang, pageOf(current).title), item: `${SITE}/${current}` },
      ],
    });
  }

  if (current === "courses") {
    graph.push({
      "@type": "ItemList",
      name: tx(lang, ["Khoá học AI", "AI courses"]),
      itemListElement: COURSES.map((c, i) => ({
        "@type": "ListItem",
        position: i + 1,
        item: {
          "@type": "Course",
          "@id": `${SITE}/courses/${c.slug}`,
          url: `${SITE}/courses/${c.slug}`,
          name: tx(lang, c.name),
          description: `${tx(lang, c.sum)} ${countSessions(c)} ${tx(lang, ["buổi", "sessions"])}.`,
          inLanguage: "vi",
          provider: { "@id": ORG },
          instructor: { "@id": PERSON },
          offers: {
            "@type": "Offer",
            category: "Paid",
            price: c.fee,
            priceCurrency: "VND",
            description: tx(lang, ["Học phí mỗi buổi, thu theo đợt 8 buổi", "Tuition per session, paid in blocks of 8 sessions"]),
            url: `${SITE}/courses/${c.slug}`,
          },
        },
      })),
    });
  }

  const json = JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
