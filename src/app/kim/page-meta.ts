import type { Metadata } from "next";
import { cookies, headers } from "next/headers";

import { tx, type KimLang, type L } from "@/components/kim/i18n-kim";
import { pageOf, type PageKey } from "@/components/kim/site";
import { COURSES, countSessions, dong } from "@/components/kim/courses-data";
import { parsePublicPath } from "@/lib/public-sections";

/* Tiêu đề tab, mô tả, canonical, ảnh chia sẻ (Open Graph) của trang chủ và từng trang con, theo
   ngôn ngữ người xem đang chọn (cookie aihlt-lang, KimControls ghi). Máy tìm kiếm không có cookie
   nên luôn đọc bản tiếng Việt, ngôn ngữ chính của trang; hai bản dùng chung một địa chỉ.
   SEO (25/12/2026): tiêu đề mang từ khoá người ta hay gõ (khoá học AI, học máy…); mỗi khoá có địa
   chỉ /courses/<khoá> với tiêu đề + mô tả + canonical riêng (middleware gửi địa chỉ thật qua
   header x-kim-path). Ảnh chia sẻ: public/kim/og.jpg (UI/aihoclaptrinh-design-mcp/scripts/make-og.py). */

export const SITE = "https://www.aihoclaptrinh.com";
const BRAND = "AIhoclaptrinh";
const OG_IMAGE = { url: "/kim/og.jpg", width: 1200, height: 630, alt: "AIhoclaptrinh — Học lập trình AI cùng Trương Tấn Nghĩa" };

async function langOf(): Promise<KimLang> {
  return (await cookies()).get("aihlt-lang")?.value === "en" ? "en" : "vi";
}

/** Phần chung: địa chỉ gốc, ảnh chia sẻ, thẻ Facebook/Zalo (og) và X (twitter), cho phép lập chỉ mục. */
function meta(lang: KimLang, title: string, description: string, path: string): Metadata {
  const url = SITE + path;
  return {
    metadataBase: new URL(SITE),
    title,
    description,
    alternates: { canonical: url },
    robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
    openGraph: {
      type: "website",
      siteName: BRAND,
      locale: lang === "en" ? "en_US" : "vi_VN",
      url,
      title,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
    authors: [{ name: "Trương Tấn Nghĩa", url: SITE }],
    creator: "Trương Tấn Nghĩa",
    publisher: BRAND,
  };
}

const courseNames = (lang: KimLang, n = 5) => COURSES.slice(0, n).map((c) => tx(lang, c.name)).join(", ");
/** "Học máy" → "học máy" (sau chữ "Khoá"); giữ nguyên tên có chữ hoa giữa chừng như "Edge AI", "NLP & LLM" */
const viLower = (name: string) => (/[A-Z]/.test(name.slice(1)) ? name : name.charAt(0).toLowerCase() + name.slice(1));
const minFee = Math.min(...COURSES.map((c) => c.fee));

export async function homeMetadata(): Promise<Metadata> {
  const lang = await langOf();
  const t = (l: L) => tx(lang, l);
  return meta(
    lang,
    t(["Học lập trình AI cùng Trương Tấn Nghĩa — AIhoclaptrinh", "Learn AI programming with Trương Tấn Nghĩa — AIhoclaptrinh"]),
    t([
      `${COURSES.length} khoá học AI có thực hành từng buổi: ${courseNames("vi", 4)}… học phí từ ${dong(minFee)}/buổi. Học cùng Trương Tấn Nghĩa, Co-Founder AIhoclaptrinh (Nha Trang).`,
      `${COURSES.length} hands-on AI courses: ${courseNames("en", 4)}… from ${dong(minFee)} per session. Learn with Trương Tấn Nghĩa, Co-Founder of AIhoclaptrinh (Nha Trang).`,
    ]),
    "/"
  );
}

export async function pageMetadata(key: PageKey): Promise<Metadata> {
  const lang = await langOf();
  const t = (l: L) => tx(lang, l);
  const p = pageOf(key);

  if (key === "courses") {
    // /courses/<khoá>: trang riêng của một khoá
    const sub = parsePublicPath((await headers()).get("x-kim-path") || "");
    const c = sub?.course ? COURSES.find((x) => x.slug === sub.course) : undefined;
    if (c) {
      const n = countSessions(c);
      return meta(
        lang,
        t([`Khoá ${viLower(tx("vi", c.name))}: ${n} buổi, ${dong(c.fee)}/buổi — ${BRAND}`, `${tx("en", c.name)} course: ${n} sessions, ${dong(c.fee)} each — ${BRAND}`]),
        t([
          `${tx("vi", c.sum)} ${n} buổi (${tx("vi", c.months).toLowerCase()}), buổi nào cũng có thực hành. Học phí ${dong(c.fee)}/buổi. Dạy bởi Trương Tấn Nghĩa.`,
          `${tx("en", c.sum)} ${n} sessions (${tx("en", c.months)}), every one hands-on. ${dong(c.fee)} per session. Taught by Trương Tấn Nghĩa.`,
        ]),
        "/courses/" + c.slug
      );
    }
    return meta(
      lang,
      t([`Khoá học AI: ${courseNames("vi", 4)} — ${BRAND}`, `AI courses: ${courseNames("en", 4)} — ${BRAND}`]),
      t([
        `${COURSES.length} khoá học AI theo lộ trình, từ nền tảng tới chuyên sâu: ${courseNames("vi", 9)}. Buổi nào cũng có thực hành, học phí từ ${dong(minFee)}/buổi.`,
        `${COURSES.length} AI courses along one learning path: ${courseNames("en", 9)}. Every session is hands-on; tuition from ${dong(minFee)} per session.`,
      ]),
      "/courses"
    );
  }

  // /roadmap/<ô>, /projects/<dự án> vẫn trỏ canonical về trang mẹ (nội dung gần như trùng)
  return meta(lang, `${t(p.title)} — Trương Tấn Nghĩa · ${BRAND}`, t(p.lead), "/" + key);
}
