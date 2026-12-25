import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Supabase bằng service_role, CHỈ dùng trong route máy chủ (bỏ qua RLS).
    Khoá này chỉ có trên Vercel; ở máy không có thì trả null và route tự bỏ qua bước ghi. */
export function serviceSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Tên miền được phép gửi dữ liệu lên route công khai (mẫu đăng ký, đếm lượt xem). */
export function fromOurSite(request: Request) {
  const raw = request.headers.get("origin") || request.headers.get("referer") || "";
  let host = "";
  try {
    host = new URL(raw).hostname;
  } catch {
    return false;
  }
  if (host === "aihoclaptrinh.com" || host === "www.aihoclaptrinh.com") return true;
  return (process.env.NODE_ENV !== "production" || process.env.LEAD_DRY_RUN === "1") && /(^|\.)localhost$/.test(host);
}
