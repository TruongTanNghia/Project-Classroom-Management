import { NextResponse } from "next/server";

import { fromOurSite, serviceSupabase } from "@/lib/server-supa";

/* Đếm lượt xem trang công khai (KimTrack.tsx gửi lên) → bảng page_views.
 *   {e:"v", id, vid, path, src, ref, dev, lang}  mở một trang: thêm một dòng
 *   {e:"t", id, s}                               rời / ẩn trang: cập nhật số giây đã xem (chỉ tăng)
 * Không lưu IP. Thành phố, quốc gia lấy từ header Vercel (ước lượng theo mạng, không chính xác tới nhà).
 * Bỏ qua bot, máy tìm kiếm, trình duyệt tự động. */

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|zalo.*link|curl|wget|python|node-fetch|axios/i;
const MAX_SECONDS = 2 * 60 * 60;

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const isId = (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

export async function POST(request: Request) {
  if (!fromOurSite(request)) return new NextResponse(null, { status: 204 });
  if (BOT.test(request.headers.get("user-agent") || "")) return new NextResponse(null, { status: 204 });

  let b: Record<string, unknown>;
  try {
    b = JSON.parse(await request.text()); // sendBeacon gửi dạng text
  } catch {
    return new NextResponse(null, { status: 400 });
  }
  if (!isId(b.id)) return new NextResponse(null, { status: 400 });

  const supa = serviceSupabase();
  if (!supa) return new NextResponse(null, { status: 204 }); // trên máy: không có khoá service_role

  if (b.e === "v") {
    const path = str(b.path, 120) || "/";
    if (!path.startsWith("/")) return new NextResponse(null, { status: 400 });
    const dec = (h: string | null) => {
      try {
        return h ? decodeURIComponent(h).slice(0, 60) : "";
      } catch {
        return "";
      }
    };
    const { error } = await supa.from("page_views").upsert(
      {
        id: b.id,
        visitor: str(b.vid, 40) || "?",
        path,
        source: str(b.src, 60),
        referrer: str(b.ref, 80),
        country: dec(request.headers.get("x-vercel-ip-country")),
        city: dec(request.headers.get("x-vercel-ip-city")),
        device: ["mobile", "tablet", "desktop"].includes(String(b.dev)) ? String(b.dev) : "",
        lang: b.lang === "en" ? "en" : "vi",
      },
      { onConflict: "id", ignoreDuplicates: true }
    );
    if (error) console.error("[track] chưa ghi được lượt xem:", error.message);
  } else if (b.e === "t") {
    const s = Math.min(MAX_SECONDS, Math.max(0, Math.round(Number(b.s) || 0)));
    if (s > 0) {
      const { error } = await supa.from("page_views").update({ seconds: s }).eq("id", b.id).lt("seconds", s);
      if (error) console.error("[track] chưa ghi được số giây:", error.message);
    }
  }
  return new NextResponse(null, { status: 204 });
}
