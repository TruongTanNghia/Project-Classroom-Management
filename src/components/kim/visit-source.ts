/* Khách đến từ đâu (tính một lần mỗi phiên, lúc vào trang đầu tiên):
   ?utm_source=… nếu link có gắn, không thì tên miền trang giới thiệu (facebook.com, google.com…),
   không có thì "direct" (gõ thẳng / bấm từ Zalo, tin nhắn…). Dùng chung cho mẫu đăng ký và đếm lượt xem. */
const KEY = "aihlt-lead-src";

export function visitSource(): { source: string; referrer: string } {
  let ref = "";
  try {
    const h = document.referrer ? new URL(document.referrer).hostname : "";
    if (h && !h.endsWith("aihoclaptrinh.com") && !h.endsWith("localhost")) ref = h.replace(/^www\.|^m\.|^l\./g, "");
  } catch {
    /* referrer hỏng */
  }
  try {
    let src = sessionStorage.getItem(KEY);
    if (!src) {
      const q = new URLSearchParams(location.search).get("utm_source");
      src = (q || ref || "direct").toLowerCase().slice(0, 60);
      sessionStorage.setItem(KEY, src);
    }
    return { source: src, referrer: ref };
  } catch {
    return { source: ref || "direct", referrer: ref };
  }
}
