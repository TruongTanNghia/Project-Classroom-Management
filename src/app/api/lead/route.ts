import { NextResponse } from "next/server";

import { COURSES } from "@/components/kim/courses-data";
import { fromOurSite, serviceSupabase } from "@/lib/server-supa";

/* Mẫu "Đăng ký tư vấn" ở chân mọi trang công khai → gửi về Zalo bot của Thầy.
 *
 * Trang công khai không có đăng nhập, nên route này phải tự chống lạm dụng:
 *   • chỉ nhận đúng các trường của mẫu, kiểm độ dài, số điện thoại VN 10 số;
 *   • ô bẫy `website` (người không thấy, bot hay điền) và thời gian điền tối thiểu;
 *   • giới hạn số lần gửi theo IP và chặn gửi trùng một số trong vài phút;
 *   • KHÔNG nhận chat_id hay token từ trình duyệt: chỉ gửi tới Zalo của Thầy.
 * Mỗi yêu cầu được lưu vào bảng `leads` (hộp thư khách ở khu quản trị) rồi mới báo Zalo.
 * Chat ID của Thầy đọc từ app_settings.adminZalo (cần SUPABASE_SERVICE_ROLE_KEY vì RLS),
 * hoặc biến ADMIN_ZALO_CHAT_ID. LEAD_DRY_RUN=1: không gửi thật, trả lại nội dung tin (để thử trên máy). */

const ZAPPS_BASE = "https://bot-api.zapps.me";

const NEEDS: Record<string, string> = {
  hoc: "Học khoá AI",
  "du-an": "Làm dự án / phần mềm AI",
  "doanh-nghiep": "Đào tạo / tư vấn cho doanh nghiệp",
  khac: "Khác",
};

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 4;
const hits = new Map<string, number[]>(); // ip → các lần gửi gần đây (theo từng máy chủ, đủ chặn bấm liên tục)
const recentPhones = new Map<string, number>(); // số đã gửi → lúc gửi

const clean = (v: unknown, max: number) =>
  String(typeof v === "string" ? v : "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\s+\n/g, "\n")
    .trim()
    .slice(0, max);

/** "+84 353 857 260", "0353.857.260" → "0353857260"; không phải số di động/bàn VN 10 số thì rỗng. */
function normPhone(v: unknown) {
  let d = String(v ?? "").replace(/[^\d+]/g, "");
  if (d.startsWith("+84")) d = "0" + d.slice(3);
  else if (d.startsWith("84") && d.length === 11) d = "0" + d.slice(2);
  d = d.replace(/\D/g, "");
  return /^0[235789]\d{8}$/.test(d) ? d : "";
}

const fail = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });

async function adminChatId() {
  if (process.env.ADMIN_ZALO_CHAT_ID) return process.env.ADMIN_ZALO_CHAT_ID;
  const supa = serviceSupabase();
  if (!supa) return "";
  const { data } = await supa.from("app_settings").select("value").eq("key", "adminZalo").maybeSingle();
  return ((data?.value as { chatId?: string } | null)?.chatId || "").trim();
}

export async function POST(request: Request) {
  // Chỉ nhận từ chính trang của mình (trình duyệt luôn gửi Origin với POST fetch)
  if (!fromOurSite(request)) return fail("origin", 403);

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return fail("body");
  }

  // Bot điền ô bẫy hoặc gửi quá nhanh → giả vờ thành công, không gửi gì
  const elapsed = Number(body.elapsed);
  if (clean(body.website, 200) || !Number.isFinite(elapsed) || elapsed < 2500) {
    return NextResponse.json({ ok: true });
  }

  const name = clean(body.name, 60);
  const phone = normPhone(body.phone);
  const need = typeof body.need === "string" && body.need in NEEDS ? body.need : "";
  const course = COURSES.find((c) => c.slug === body.course);
  const message = clean(body.message, 600);
  const page = clean(body.page, 80);
  const source = clean(body.source, 60);
  if (name.length < 2) return fail("name");
  if (!phone) return fail("phone");
  if (!need) return fail("need");

  const ip = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  const now = Date.now();
  if (hits.size > 2000) hits.clear(); // máy chủ sống lâu: đừng để bảng nhớ phình mãi
  if (recentPhones.size > 2000) recentPhones.clear();
  const mine = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (mine.length >= MAX_PER_WINDOW) return fail("rate", 429);
  if (now - (recentPhones.get(phone) || 0) < 3 * 60 * 1000) return NextResponse.json({ ok: true, dup: true });

  const courseName = course ? (typeof course.name === "string" ? course.name : course.name[0]) : "";
  const when = new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric",
  }).format(now);
  const lines = [
    "🔔 KHÁCH MỚI TỪ AIHOCLAPTRINH.COM",
    "• Tên: " + name,
    `• SĐT/Zalo: ${phone} (https://zalo.me/${phone})`,
    "• Nhu cầu: " + NEEDS[need],
    ...(courseName ? ["• Khoá quan tâm: " + courseName] : []),
    ...(message ? ["• Lời nhắn: " + message] : []),
    "• Gửi từ trang: " + (page || "/") + (source ? " · nguồn: " + source : ""),
    "• Lúc: " + when,
    "👉 Hộp thư khách: https://admin.aihoclaptrinh.com/messages",
  ];
  const text = lines.join("\n");

  if (process.env.LEAD_DRY_RUN === "1") {
    hits.set(ip, [...mine, now]);
    recentPhones.set(phone, now);
    return NextResponse.json({ ok: true, dry: true, text });
  }

  // 1) Lưu vào hộp thư khách (khu quản trị → Tin nhắn). Lưu được là không mất khách,
  //    kể cả khi Zalo trục trặc. Bảng chưa có (chưa chạy migration_leads_traffic.sql) thì bỏ qua.
  let saved = false;
  const supa = serviceSupabase();
  if (supa) {
    const { error } = await supa.from("leads").insert({
      name, phone, need: NEEDS[need], course: courseName, message, page: page || "/", source,
    });
    if (error) console.error("[lead] chưa lưu được vào bảng leads:", error.message);
    else saved = true;
  }

  // 2) Báo về Zalo của Thầy
  let zaloOk = false;
  const token = process.env.ZALO_BOT_TOKEN;
  const chatId = token ? await adminChatId().catch(() => "") : "";
  if (!token || !chatId) {
    console.error("[lead] thiếu ZALO_BOT_TOKEN hoặc chat ID của Thầy");
  } else {
    try {
      const res = await fetch(`${ZAPPS_BASE}/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.ok === false) console.error("[lead] Zalo từ chối:", data?.description || res.status);
      else zaloOk = true;
    } catch (e) {
      console.error("[lead] không gọi được Zalo:", (e as Error).message);
    }
  }
  if (!saved && !zaloOk) return fail("zalo", 502);
  hits.set(ip, [...mine, now]);
  recentPhones.set(phone, now);
  return NextResponse.json({ ok: true });
}
