"use client";

import { useEffect } from "react";

/* Dây nối của "Bản đồ nghề nghiệp ngành AI" (KimCareers): từ mép trong của mỗi thẻ đi ngang một
   đoạn rồi gập về vòng ngoài của con chip "AI" ở giữa, như tấm hình gốc. Thẻ hàng trên chạm vòng ở
   phía trên chéo, hàng giữa chạm thẳng ngang, hàng dưới chạm phía dưới chéo.

   Đo vị trí thật của thẻ và con chip rồi vẽ vào <svg> rỗng mà máy chủ để sẵn (React không quản các
   phần tử con của nó, nên đổi ngôn ngữ không đụng tới). Vẽ lại mỗi khi bảng đổi cỡ. Màn hẹp xếp thẻ
   thành cột, CSS giấu <svg> đi và ở đây cũng bỏ qua. */

const NS = "http://www.w3.org/2000/svg";
/** góc chạm vòng của từng hàng (độ, trục y hướng xuống): bên trái 215° 180° 145°, bên phải đối xứng */
const ANG_L = [215, 180, 145];
const ANG_R = [-35, 0, 35];
/** đoạn đi ngang ra khỏi thẻ trước khi gập (px) */
const STUB = 22;

export default function KimCareersFx() {
  useEffect(() => {
    const board = document.getElementById("kim-cm-board");
    const svg = document.getElementById("kim-cm-wires") as SVGSVGElement | null;
    const emb = board?.querySelector(".kim-cm-emb");
    if (!board || !svg || !emb) return;

    const draw = () => {
      svg.replaceChildren();
      if (getComputedStyle(svg).display === "none") return;
      const br = board.getBoundingClientRect();
      // trang có thể đang được phóng (zoom) trên màn rộng: đổi về toạ độ của chính bảng
      const z = board.offsetWidth ? br.width / board.offsetWidth : 1;
      const W = board.offsetWidth;
      const H = board.offsetHeight;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const er = emb.getBoundingClientRect();
      const cx = (er.left + er.width / 2 - br.left) / z;
      const cy = (er.top + er.height / 2 - br.top) / z;
      const R = (er.width / 2 / z) * (117 / 120); // vòng ngoài của con chip (r=117 trong khung 240)
      board.querySelectorAll<HTMLElement>(".kim-cm-card").forEach((card) => {
        const r = card.getBoundingClientRect();
        const left = card.classList.contains("is-l");
        const row = Number(card.dataset.row) || 0;
        const y = (r.top + r.height / 2 - br.top) / z;
        const x0 = ((left ? r.right : r.left) - br.left) / z;
        const x1 = x0 + (left ? STUB : -STUB);
        const a = ((left ? ANG_L : ANG_R)[row] * Math.PI) / 180;
        const x2 = cx + R * Math.cos(a);
        const y2 = cy + R * Math.sin(a);
        const path = document.createElementNS(NS, "path");
        path.setAttribute("d", `M${x0.toFixed(1)} ${y.toFixed(1)}H${x1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}`);
        path.setAttribute("class", "w");
        path.style.setProperty("--i", String(row));
        svg.appendChild(path);
        for (const [px, py, cls] of [
          [x0, y, "d0"],
          [x2, y2, "d1"],
        ] as const) {
          const c = document.createElementNS(NS, "circle");
          c.setAttribute("cx", px.toFixed(1));
          c.setAttribute("cy", py.toFixed(1));
          c.setAttribute("r", cls === "d1" ? "4.5" : "3.5");
          c.setAttribute("class", cls);
          svg.appendChild(c);
        }
      });
    };

    let raf = 0;
    const later = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(draw);
    };
    const ro = new ResizeObserver(later);
    ro.observe(board);
    document.fonts?.ready.then(later).catch(() => {});
    // thẻ hiện dần khi cuộn tới (KimFx, hiệu ứng kimRise) có dịch chỗ một chút: vẽ lại khi hiệu ứng
    // xong. Chỉ nghe đúng hiệu ứng đó (con chip có hiệu ứng quay riêng, không liên quan).
    const onAnim = (e: AnimationEvent) => {
      if (e.animationName === "kimRise") later();
    };
    board.addEventListener("animationend", onAnim);
    draw();
    return () => {
      ro.disconnect();
      cancelAnimationFrame(raf);
      board.removeEventListener("animationend", onAnim);
      svg.replaceChildren();
    };
  }, []);

  return null;
}
