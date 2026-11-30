/* eslint-disable @next/next/no-html-link-for-pages -- trang công khai nằm sau middleware rewrite, xem KimShell */
/* eslint-disable @next/next/no-img-element -- ảnh đã cắt và nén sẵn (WebP) ở public/kim/projects */
import type { CSSProperties } from "react";

import KimArcCover from "./KimArcCover";
import KimArchiveFx from "./KimArchiveFx";
import { tx, type KimLang, type L } from "./i18n-kim";
import { ARCHIVE, ARC_CATS, type ArcItem } from "./projects-archive";

/* "Kho dự án" ở trang /projects, dưới 7 dự án tiêu biểu (dữ liệu: projects-archive.ts).

   Ý tưởng: kho lưu trữ của một xưởng kim hoàn. Mỗi dự án là một tấm hồ sơ có số hiệu khắc (AIH·07),
   ảnh đặt trong khung "bàn soi" thép tối có dấu căn góc. Ảnh chụp thật được phủ tông bạc–vàng như ảnh
   lưu trữ (cho đồng bộ và đúng luật màu mệnh Kim; ảnh gốc có màu đỏ, cam, xanh lá), rê chuột thì sáng
   lên; dự án chưa có ảnh thì là bản vẽ kỹ thuật (KimArcCover) và ghi rõ "Bản vẽ minh hoạ".

   Lọc theo lĩnh vực bằng các thẻ tab như tủ hồ sơ; bấm một dự án mở hộp chi tiết (ảnh lớn, điểm nổi
   bật, công nghệ, mã nguồn), mỗi dự án có địa chỉ riêng /projects/<dự án>. Hành vi ở KimArchiveFx. */

const serial = (i: number) => `AIH·${String(i + 1).padStart(2, "0")}`;

export default function KimArchive({ lang }: { lang: KimLang }) {
  const x = (l: L) => tx(lang, l);
  const catName = (k: ArcItem["cat"]) => x(ARC_CATS.find((c) => c.key === k)!.name);
  const n = ARCHIVE.length;
  const photos = ARCHIVE.filter((p) => p.images?.length).length;

  const media = (p: ArcItem, i: number, where: "card" | "dlg") =>
    p.images?.length ? (
      <span className="kim-arc-photo">
        <img src={p.images[0]} alt={where === "card" ? "" : x(p.name)} loading="lazy" decoding="async" width="1280" height="800" />
      </span>
    ) : (
      <span className="kim-arc-blue">
        <KimArcCover item={p} uid={`${where}-${i}`} />
      </span>
    );

  return (
    <section className="kim-sec kim-arc" id="kim-archive" aria-labelledby="kim-arc-h">
      <div className="kim-head">
        <h2 className="kim-h2" id="kim-arc-h">
          {x(["Kho dự án", "Project archive"])}
        </h2>
        <p className="kim-note">
          {x([
            `Thêm ${n} dự án đã làm: thị giác máy tính, y tế, nông nghiệp, robot, ngôn ngữ, hệ thống và giáo trình. Ảnh chụp thật lấy từ kho mã của chính dự án đó; dự án chưa có ảnh thì có bản vẽ minh hoạ.`,
            `${n} more projects across computer vision, healthcare, farming, robotics, language, systems and curricula. Real screenshots come from each project's own repository; the rest get an illustration.`,
          ])}
        </p>
      </div>

      <div className="kim-arc-bar">
        <div className="kim-arc-count" aria-hidden="true">
          <b>{n}</b>
          <span>
            {x(["dự án trong kho", "projects in the archive"])}
            <small>
              {photos} {x(["có ảnh chụp thật", "with real screenshots"])}
            </small>
          </span>
        </div>
        <div className="kim-arc-tabs" role="group" aria-label={x(["Lọc theo lĩnh vực", "Filter by field"])}>
          <button type="button" data-arc-filter="all" aria-pressed="true">
            {x(["Tất cả", "All"])}
            <i>{n}</i>
          </button>
          {ARC_CATS.map((c) => (
            <button type="button" key={c.key} data-arc-filter={c.key} aria-pressed="false">
              {x(c.name)}
              <i>{ARCHIVE.filter((p) => p.cat === c.key).length}</i>
            </button>
          ))}
        </div>
      </div>

      <ul className="kim-arc-grid" id="kim-arc-grid">
        {ARCHIVE.map((p, i) => (
          <li
            key={p.slug}
            className={"kim-arc-card" + (p.images?.length ? " is-photo" : "")}
            data-cat={p.cat}
            style={{ "--i": i % 9, viewTransitionName: "arc-" + p.slug } as CSSProperties}
          >
            <button type="button" className="kim-arc-hit" data-arc-open={p.slug} aria-haspopup="dialog">
              <span className="kim-arc-media">
                {media(p, i, "card")}
                <span className="kim-arc-reg" aria-hidden="true" />
                <span className="kim-arc-serial">{serial(i)}</span>
                <span className="kim-arc-kind">{p.images?.length ? x(["Ảnh chụp thật", "Real screenshot"]) : x(["Bản vẽ minh hoạ", "Illustration"])}</span>
              </span>
              <span className="kim-arc-body">
                <span className="kim-arc-cat">{catName(p.cat)}</span>
                <b className="kim-arc-name">{x(p.name)}</b>
                {p.badge && <em className="kim-arc-badge">{x(p.badge)}</em>}
                <span className="kim-arc-sum">{x(p.sum)}</span>
                {/* thẻ rộng (có ảnh thật) còn chỗ: hiện thêm hai điểm nổi bật */}
                {p.images?.length ? (
                  <span className="kim-arc-mini">
                    {p.points.slice(0, 2).map((pt, k) => (
                      <span key={k}>{x(pt)}</span>
                    ))}
                  </span>
                ) : null}
                <span className="kim-arc-tech">
                  {p.tech.slice(0, 4).map((t) => (
                    <i key={t}>{t}</i>
                  ))}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {ARCHIVE.map((p, i) => {
        const prev = ARCHIVE[(i - 1 + n) % n];
        const next = ARCHIVE[(i + 1) % n];
        const imgs = p.images ?? [];
        return (
          <dialog key={p.slug} className="kim-arc-dlg" id={"kim-arc-" + p.slug} aria-labelledby={"kim-arc-t-" + p.slug} data-slug={p.slug}>
            <div className="kim-arc-dlg-in">
              <div className="kim-arc-stage">
                {imgs.length ? (
                  <div className="kim-arc-slides" data-n={imgs.length}>
                    {imgs.map((src, k) => (
                      <figure key={src} className="kim-arc-slide" data-k={k} hidden={k > 0}>
                        <img src={src} alt={`${x(p.name)} · ${k + 1}/${imgs.length}`} loading="lazy" decoding="async" width="1280" height="800" />
                      </figure>
                    ))}
                    {imgs.length > 1 && (
                      <div className="kim-arc-snav">
                        <button type="button" data-arc-slide="-1" aria-label={x(["Ảnh trước", "Previous image"])}>
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M15 5l-7 7 7 7" />
                          </svg>
                        </button>
                        <span className="kim-arc-dots" aria-hidden="true">
                          {imgs.map((s, k) => (
                            <i key={s} className={k === 0 ? "on" : undefined} />
                          ))}
                        </span>
                        <button type="button" data-arc-slide="1" aria-label={x(["Ảnh sau", "Next image"])}>
                          <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M9 5l7 7-7 7" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="kim-arc-slides is-blue">
                    <span className="kim-arc-blue">
                      <KimArcCover item={p} uid={`dlg-${i}`} />
                    </span>
                  </div>
                )}
                <span className="kim-arc-reg" aria-hidden="true" />
                <span className="kim-arc-kind">{imgs.length ? x(["Ảnh chụp thật", "Real screenshot"]) : x(["Bản vẽ minh hoạ", "Illustration"])}</span>
              </div>

              <div className="kim-arc-info">
                <div className="kim-arc-info-top">
                  <span className="kim-arc-serial">{serial(i)}</span>
                  <span className="kim-arc-cat">{catName(p.cat)}</span>
                  <button type="button" className="kim-arc-x" data-arc-close aria-label={x(["Đóng", "Close"])}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="kim-arc-scroll">
                  <h3 id={"kim-arc-t-" + p.slug}>{x(p.name)}</h3>
                  {p.badge && <em className="kim-arc-badge">{x(p.badge)}</em>}
                  <p className="kim-arc-lead">{x(p.sum)}</p>
                  <h4>{x(["Điểm nổi bật", "Highlights"])}</h4>
                  <ul className="kim-arc-points">
                    {p.points.map((pt, k) => (
                      <li key={k}>{x(pt)}</li>
                    ))}
                  </ul>
                  <h4>{x(["Công nghệ", "Tech"])}</h4>
                  <p className="kim-arc-tech is-big">
                    {p.tech.map((t) => (
                      <i key={t}>{t}</i>
                    ))}
                  </p>
                  <div className="kim-arc-actions">
                    {p.repo && (
                      <a className="kim-arc-btn" href={`https://github.com/TruongTanNghia/${p.repo}`} target="_blank" rel="noopener noreferrer">
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                          <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2z" />
                        </svg>
                        {x(["Xem mã nguồn", "View source"])}
                      </a>
                    )}
                    <a className="kim-arc-btn is-gold" href="/contact">
                      {x(["Hỏi về dự án tương tự", "Ask about a similar project"])}
                    </a>
                  </div>
                </div>
                <div className="kim-arc-pager">
                  <button type="button" data-arc-go={prev.slug}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M15 5l-7 7 7 7" />
                    </svg>
                    <span>
                      <small>{x(["Dự án trước", "Previous project"])}</small>
                      {x(prev.name)}
                    </span>
                  </button>
                  <button type="button" data-arc-go={next.slug}>
                    <span>
                      <small>{x(["Dự án sau", "Next project"])}</small>
                      {x(next.name)}
                    </span>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </dialog>
        );
      })}

      <KimArchiveFx />
    </section>
  );
}
