"use client";

/* Nút nổi "Đăng ký học ngay" (anh Nghĩa dặn 25/12/2026: khách vào web là muốn bấm ngay).
   Hiện ra sau khi khách cuộn một đoạn hoặc ở trang được vài giây; tự ẩn khi mẫu đăng ký ở chân trang
   đã nằm trong màn hình. Bấm → cuộn mượt xuống mẫu (không thêm # vào địa chỉ), chớp sáng viền mẫu
   và đặt con trỏ vào ô Tên. Lời mời chỉ nói điều có thật (tư vấn miễn phí, trả lời trong ngày). */
import { useEffect, useState } from "react";

import { tx, type KimLang } from "./i18n-kim";

export default function KimEnqCta({ lang }: { lang: KimLang }) {
  const x = (vi: string, en: string) => tx(lang, [vi, en]);
  const [armed, setArmed] = useState(false); // đã đủ lâu / cuộn đủ xa
  const [formInView, setFormInView] = useState(false);

  useEffect(() => {
    const arm = () => setArmed(true);
    const timer = window.setTimeout(arm, 3500);
    const onScroll = () => {
      if (window.scrollY > 320) arm();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const form = document.getElementById("kim-enq");
    const io = form
      ? new IntersectionObserver(([e]) => setFormInView(e.isIntersecting), { threshold: 0.15 })
      : null;
    if (form && io) io.observe(form);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
      io?.disconnect();
    };
  }, []);

  const go = () => {
    const form = document.getElementById("kim-enq");
    if (!form) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    form.classList.remove("is-flash");
    void form.offsetWidth; // chạy lại hiệu ứng chớp nếu bấm nhiều lần
    form.classList.add("is-flash");
    window.setTimeout(() => form.classList.remove("is-flash"), 1800);
    const name = form.querySelector<HTMLInputElement>('input[name="name"]');
    // đợi cuộn xong mới đặt con trỏ, để bàn phím điện thoại không giật trang
    window.setTimeout(() => name?.focus({ preventScroll: true }), reduce ? 0 : 650);
  };

  const shown = armed && !formInView;
  return (
    <button
      type="button"
      className={"kim-cta-float" + (shown ? " is-on" : "")}
      onClick={go}
      aria-hidden={!shown}
      tabIndex={shown ? 0 : -1}
    >
      <span className="kim-cta-halo" aria-hidden="true" />
      <span className="kim-cta-txt">
        <b>{x("Đăng ký học ngay", "Sign up now")}</b>
        <small>{x("Tư vấn miễn phí · trả lời trong ngày", "Free advice · reply within the day")}</small>
      </span>
      <span className="kim-cta-arrow" aria-hidden="true">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 5v14" />
          <path d="m19 12-7 7-7-7" />
        </svg>
      </span>
    </button>
  );
}
