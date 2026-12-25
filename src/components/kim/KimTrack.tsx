"use client";

/* Đếm lượt xem trang công khai: mở trang → báo /api/track; ẩn hoặc rời trang → báo số giây
   khách thật sự nhìn trang (chỉ tính lúc tab đang hiện). Mã khách là chuỗi ngẫu nhiên lưu ở
   trình duyệt, không gắn với tên hay số điện thoại. Không hiện gì trên trang. */
import { useEffect } from "react";

import { visitSource } from "./visit-source";

const VID_KEY = "aihlt-vid";

function uuid() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}

function send(body: object) {
  const data = JSON.stringify(body);
  if (navigator.sendBeacon && navigator.sendBeacon("/api/track", new Blob([data], { type: "text/plain" }))) return;
  fetch("/api/track", { method: "POST", body: data, keepalive: true }).catch(() => {});
}

export default function KimTrack({ lang }: { lang: string }) {
  useEffect(() => {
    if (navigator.webdriver) return; // trình duyệt tự động (bài kiểm thử, bot)
    let vid = "";
    try {
      vid = localStorage.getItem(VID_KEY) || "";
      if (!vid) {
        vid = uuid();
        localStorage.setItem(VID_KEY, vid);
      }
    } catch {
      vid = "nostore";
    }
    const id = uuid();
    const { source, referrer } = visitSource();
    const w = window.innerWidth;
    const dev = /Mobi|Android|iPhone/i.test(navigator.userAgent) ? (w >= 700 ? "tablet" : "mobile") : w < 700 ? "mobile" : "desktop";
    send({ e: "v", id, vid, path: location.pathname, src: source, ref: referrer, dev, lang });

    let shownMs = 0;
    let since = document.visibilityState === "visible" ? Date.now() : 0;
    let lastSent = 0;
    const flush = () => {
      if (since) {
        shownMs += Date.now() - since;
        since = 0;
      }
      const s = Math.round(shownMs / 1000);
      if (s > lastSent) {
        lastSent = s;
        send({ e: "t", id, s });
      }
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") flush();
      else since = Date.now();
    };
    // Khách để trang mở lâu: cứ 30 giây cập nhật một lần, lỡ trình duyệt bị tắt ngang
    const beat = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      flush();
      since = Date.now();
    }, 30000);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("pagehide", flush);
    return () => {
      flush();
      window.clearInterval(beat);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pagehide", flush);
    };
    // Mỗi lần trang tải là một lượt xem; đổi ngôn ngữ (router.refresh) không tính thêm lượt
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
