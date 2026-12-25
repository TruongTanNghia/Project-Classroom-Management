/* eslint-disable @next/next/no-html-link-for-pages -- các trang công khai nằm sau middleware rewrite, xem chú thích KimSiteNav */
import KimControls from "./KimControls";
import KimFx from "./KimFx";
import KimRouter from "./KimRouter";
import { tx, type KimLang } from "./i18n-kim";
import { HOME_NAV, PAGES, pad2, type PageKey } from "./site";
import KimContact from "./gen/KimContact";
import KimLead from "./KimLead";
import KimEnqCta from "./KimEnqCta";
import KimTrack from "./KimTrack";
import KimJsonLd from "./KimJsonLd";

/* Khung chung của mọi trang công khai: cụm nút ngôn ngữ/giao diện, thanh mục lục, nội dung
   của trang, và chân trang là khối Liên hệ (anh Nghĩa dặn: trang nào cũng có).

   Liên kết giữa các trang là thẻ <a> thường (tải trang thật). Chuyển trang vẫn mượt nhờ
   View Transitions của trình duyệt (kim-site.css: @view-transition), không cần Link của Next:
   các trang nằm sau rewrite của middleware, và trang Khoá học trùng tên đường dẫn với trang
   /courses của khu quản trị, nên để trình duyệt tải thẳng là chắc ăn nhất. */

type Props = {
  lang: KimLang;
  dark: boolean;
  jewel: boolean;
  /** trang đang mở; null = trang chủ */
  current: PageKey | null;
  children: React.ReactNode;
};

export default function KimShell({ lang, dark, jewel, current, children }: Props) {
  const x = (l: Parameters<typeof tx>[1]) => tx(lang, l);
  const links = PAGES.map((p, i) => ({ href: "/" + p.key, label: x(p.nav), no: pad2(i + 1), key: p.key }));

  return (
    <div id="kim-canvas" className={"kim-canvas" + (dark ? " dark" : "") + (jewel ? " kim-jewel" : "")} lang={lang} data-page={current ?? "home"}>
      <KimControls lang={lang} dark={dark} menu={{ links, current, home: x(HOME_NAV) }} />
      <div className="kim-root">
        <nav className="kim-nav kim-site-nav" aria-label={x(["Các trang", "Pages"])}>
          <a className="kim-site-home" href="/" aria-label={x(HOME_NAV)} aria-current={current === null ? "page" : undefined}>
            {/* logo kênh AIhoclaptrinh (bản nhỏ của public/uploads/Logo.jpeg) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="kim-site-logo" src="/kim/logo.webp" alt="" width={30} height={30} />
          </a>
          {links.map((l) =>
            l.key === "contact" ? (
              <a className="is-cta" href={l.href} key={l.key} aria-current={current === l.key ? "page" : undefined}>
                {l.label}
              </a>
            ) : (
              <a className={l.key === "courses" ? "is-hot" : undefined} href={l.href} key={l.key} aria-current={current === l.key ? "page" : undefined}>
                {l.label}
              </a>
            )
          )}
        </nav>

        <main className="kim-main" id="kim-main">
          {children}
        </main>

        <footer className="kim-foot">
          <KimContact lang={lang} />
          <KimLead lang={lang} />
          <KimEnqCta lang={lang} />
          <KimTrack lang={lang} />
          <KimJsonLd lang={lang} current={current} />
          <div className="kim-foot-bar">
            <a className="kim-foot-brand" href="/">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="kim-site-logo" src="/kim/logo.webp" alt="AIhoclaptrinh" width={40} height={40} loading="lazy" />
              <span>
                <b>Trương Tấn Nghĩa</b>
                <small>Co-Founder · AIhoclaptrinh</small>
              </span>
            </a>
            <ul className="kim-foot-links">
              {links.map((l) => (
                <li key={l.key}>
                  <a href={l.href} aria-current={current === l.key ? "page" : undefined}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <small className="kim-foot-copy">© 2026 AIhoclaptrinh · Nha Trang</small>
          </div>
        </footer>
      </div>
      <KimRouter />
      {jewel && <KimFx />}
    </div>
  );
}
