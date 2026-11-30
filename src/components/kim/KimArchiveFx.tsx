"use client";

import { useEffect } from "react";

import { parsePublicPath, projectPath, sectionPath } from "@/lib/public-sections";

/* Hành vi của "Kho dự án" (KimArchive). Không vẽ gì: thẻ và hộp chi tiết dựng sẵn trên máy chủ.

   - Lọc theo lĩnh vực: ẩn/hiện thẻ; nếu trình duyệt có View Transitions thì các thẻ trượt về chỗ mới.
   - Bấm thẻ: mở <dialog> (showModal: khoá tiêu điểm, Esc để đóng). Địa chỉ thành /projects/<dự án>,
     ai mở địa chỉ đó thấy đúng dự án ấy bật ra. Đóng hộp thì địa chỉ về /projects.
   - Trong hộp: lật ảnh bằng nút hoặc phím ← →; nút "Dự án trước/sau" chuyển sang hộp khác.
   Chỉ đổi thuộc tính (hidden, aria-pressed, class) của phần tử máy chủ dựng, không thay cây con, để
   đổi ngôn ngữ (router.refresh) không vỡ. */

export default function KimArchiveFx() {
  useEffect(() => {
    const sec = document.getElementById("kim-archive");
    const grid = document.getElementById("kim-arc-grid");
    if (!sec || !grid) return;
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dlgOf = (slug: string) => {
      const d = document.getElementById("kim-arc-" + slug);
      return d instanceof HTMLDialogElement ? d : null;
    };
    const cardOf = (slug: string) => grid.querySelector<HTMLElement>(`[data-arc-open="${slug}"]`);

    /* ---------- lọc ---------- */
    const filter = (cat: string) => {
      const apply = () => {
        sec.querySelectorAll<HTMLElement>("[data-arc-filter]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.arcFilter === cat)));
        grid.querySelectorAll<HTMLElement>(".kim-arc-card").forEach((li) => {
          li.hidden = cat !== "all" && li.dataset.cat !== cat;
        });
        grid.dataset.filter = cat;
      };
      const vt = (document as Document & { startViewTransition?: (cb: () => void) => unknown }).startViewTransition;
      if (vt && !reduce) vt.call(document, apply);
      else apply();
    };

    /* ---------- ảnh trong hộp ---------- */
    const showSlide = (d: HTMLDialogElement, k: number) => {
      const slides = Array.from(d.querySelectorAll<HTMLElement>(".kim-arc-slide"));
      if (!slides.length) return;
      const n = slides.length;
      const i = ((k % n) + n) % n;
      slides.forEach((s, j) => (s.hidden = j !== i));
      d.querySelectorAll(".kim-arc-dots i").forEach((dot, j) => dot.classList.toggle("on", j === i));
      d.dataset.slide = String(i);
    };

    /* ---------- mở / đóng ---------- */
    const open = (slug: string, bring = false) => {
      const d = dlgOf(slug);
      if (!d || d.open) return;
      if (bring) cardOf(slug)?.scrollIntoView({ block: "center", behavior: "instant" });
      showSlide(d, 0);
      d.showModal();
      d.querySelector(".kim-arc-scroll")?.scrollTo(0, 0);
      const path = projectPath(slug);
      if (location.pathname !== path) history.replaceState(null, "", path + location.search);
    };
    const go = (from: HTMLDialogElement, slug: string) => {
      from.close();
      open(slug);
    };

    const onClick = (e: MouseEvent) => {
      const el = e.target;
      if (!(el instanceof Element)) return;
      const f = el.closest<HTMLElement>("[data-arc-filter]");
      if (f && sec.contains(f)) {
        filter(f.dataset.arcFilter!);
        return;
      }
      const o = el.closest<HTMLElement>("[data-arc-open]");
      if (o && sec.contains(o)) {
        open(o.dataset.arcOpen!);
        return;
      }
      const d = el.closest("dialog.kim-arc-dlg");
      if (!(d instanceof HTMLDialogElement)) return;
      if (el === d || el.closest("[data-arc-close]")) {
        d.close(); // bấm vùng mờ quanh hộp, hoặc nút X
        return;
      }
      const s = el.closest<HTMLElement>("[data-arc-slide]");
      if (s) {
        showSlide(d, Number(d.dataset.slide || 0) + Number(s.dataset.arcSlide));
        return;
      }
      const g = el.closest<HTMLElement>("[data-arc-go]");
      if (g) go(d, g.dataset.arcGo!);
    };

    // "close" không nổi bọt: bắt ở pha capture
    const onClose = (e: Event) => {
      const d = e.target;
      if (!(d instanceof HTMLDialogElement) || !d.classList.contains("kim-arc-dlg")) return;
      // sự kiện "close" đến sau một nhịp: nếu đã chuyển sang hộp của dự án khác thì để yên địa chỉ
      if (document.querySelector("dialog.kim-arc-dlg[open]")) return;
      if (parsePublicPath(location.pathname)?.project) history.replaceState(null, "", sectionPath("projects") + location.search);
      // trả tiêu điểm về thẻ của dự án đang xem (có thể đã chuyển sang dự án khác trong hộp)
      const card = cardOf(d.dataset.slug || "");
      if (card) {
        card.focus({ preventScroll: true });
        card.scrollIntoView({ block: "nearest", behavior: "instant" });
      }
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const d = document.querySelector<HTMLDialogElement>("dialog.kim-arc-dlg[open]");
      if (!d || !d.querySelector(".kim-arc-slide + .kim-arc-slide")) return;
      e.preventDefault();
      showSlide(d, Number(d.dataset.slide || 0) + (e.key === "ArrowLeft" ? -1 : 1));
    };

    /** khớp hộp với địa chỉ: lúc mở trang, khi bấm Back/Forward */
    const sync = () => {
      const slug = parsePublicPath(location.pathname)?.project;
      document.querySelectorAll<HTMLDialogElement>("dialog.kim-arc-dlg[open]").forEach((d) => {
        if (d.dataset.slug !== slug) d.close();
      });
      if (!slug) return;
      if (dlgOf(slug)) open(slug, true);
      else history.replaceState(null, "", sectionPath("projects") + location.search);
    };

    document.addEventListener("click", onClick);
    document.addEventListener("close", onClose, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", sync);
    sync();
    sec.setAttribute("data-live", "");
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("close", onClose, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", sync);
      root.style.removeProperty("padding-right");
    };
  }, []);

  return null;
}
