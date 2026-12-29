"use client";

import { useRef } from "react";

import { CERT } from "./cert-data";
import { tx, type KimLang, type L } from "./i18n-kim";

/* Khối "Chứng chỉ" ở trang chủ (anh Nghĩa đưa ngày 29/12/2026, muốn khách thấy để tin).
   Ảnh là bản chụp chứng chỉ THẬT, nắn thẳng + cắt nền bằng
   UI/aihoclaptrinh-design-mcp/scripts/make-cert.py; ngày sinh được làm mờ (thông tin riêng,
   không cần cho khách). Mọi chữ trong khối chỉ chép lại điều ghi trên chứng chỉ: đừng thêm.
   Ảnh giữ nguyên màu (con dấu đỏ, ảnh thẻ): là giấy tờ thật nên không phủ tông kim loại,
   giống ngoại lệ của logo kênh. */
export default function KimCredential({ lang }: { lang: KimLang }) {
  const x = (l: L) => tx(lang, l);
  const dlg = useRef<HTMLDialogElement>(null);
  const open = () => dlg.current?.showModal();
  const close = () => dlg.current?.close();
  const facts: [L, L][] = [
    [["Đơn vị cấp", "Issued by"], CERT.issuer],
    [["Khoá học", "Course"], ["17/04/2026 – 17/07/2026", "17 Apr 2026 – 17 Jul 2026"]],
    [["Ngày cấp", "Date issued"], ["11/08/2026", "11 Aug 2026"]],
    [["Kết quả", "Result"], ["7,6 · xếp loại Khá", "7.6 · Good"]],
    [["Số hiệu", "Certificate no."], CERT.no],
  ];
  const alt = x([
    "Chứng chỉ Nghiệp vụ sư phạm đại học và Công nghệ giáo dục hiện đại của Trương Tấn Nghĩa, Trường Đại học Giáo dục cấp",
    "Trương Tấn Nghĩa's certificate in University Teaching Methods and Modern Educational Technology, issued by VNU University of Education",
  ]);
  return (
    <section className="kim-sec kim-cert" aria-labelledby="kim-cert-h">
      <div className="kim-cert-card">
        <button type="button" className="kim-cert-frame" onClick={open} aria-label={x(["Xem chứng chỉ khổ lớn", "View the certificate full size"])}>
          {/* eslint-disable-next-line @next/next/no-img-element -- ảnh tĩnh đã nén sẵn, trang công khai không qua next/image */}
          <img src={CERT.thumb} alt={alt} width={960} height={677} loading="lazy" decoding="async" />
          <span className="kim-cert-zoom" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="6.5" />
              <path d="m16 16 4.5 4.5M11 8v6M8 11h6" />
            </svg>
            {x(["Phóng to", "Zoom in"])}
          </span>
        </button>
        <div className="kim-cert-copy">
          <span className="kim-cert-tag">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="9" r="6" />
              <path d="m8.5 13.8-1.5 7.2 5-2.6 5 2.6-1.5-7.2" />
            </svg>
            {x(["Chứng chỉ", "Certificate"])}
          </span>
          <h2 className="kim-h2" id="kim-cert-h">
            {x(["Được đào tạo bài bản về cách dạy", "Formally trained to teach"])}
          </h2>
          <p className="kim-cert-lead">
            {x([
              "Ngoài kinh nghiệm làm AI, thầy Nghĩa đã hoàn thành khoá Bồi dưỡng Nghiệp vụ sư phạm đại học và Công nghệ giáo dục hiện đại của Trường Đại học Giáo dục, Đại học Quốc gia Hà Nội.",
              "Beyond hands-on AI work, Trương Tấn Nghĩa completed the University Teaching Methods and Modern Educational Technology programme at VNU University of Education, Vietnam National University, Hanoi.",
            ])}
          </p>
          <dl className="kim-cert-facts">
            {facts.map(([k, v], i) => (
              <div key={i}>
                <dt>{x(k)}</dt>
                <dd>{x(v)}</dd>
              </div>
            ))}
          </dl>
          <p className="kim-cert-note">
            {x([
              "Ảnh chụp chứng chỉ thật. Ngày sinh được làm mờ để giữ thông tin cá nhân.",
              "Photo of the actual certificate. Date of birth blurred for privacy.",
            ])}
          </p>
        </div>
      </div>
      <dialog
        ref={dlg}
        className="kim-cert-dlg"
        aria-label={x(["Chứng chỉ khổ lớn", "Certificate, full size"])}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- như trên */}
        <img src={CERT.img} alt={alt} width={CERT.w} height={CERT.h} loading="lazy" decoding="async" />
        <button type="button" className="kim-cert-x" onClick={close} aria-label={x(["Đóng", "Close"])}>
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </button>
      </dialog>
    </section>
  );
}
