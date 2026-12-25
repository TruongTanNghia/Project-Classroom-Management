"use client";

/* Mẫu "Đăng ký tư vấn" ở chân mọi trang công khai (ngay dưới khối Liên hệ).
   Khách điền tên, số Zalo, nhu cầu, lời nhắn → POST /api/lead → máy chủ gửi về Zalo bot của Thầy.
   Ô `website` là bẫy bot (ẩn với người thật); `elapsed` = số ms từ lúc mẫu hiện tới lúc bấm gửi. */
import { useEffect, useRef, useState } from "react";

import { COURSES } from "./courses-data";
import { tx, type KimLang, type L } from "./i18n-kim";
import { visitSource } from "./visit-source";

const NEEDS: readonly (readonly [key: string, label: L])[] = [
  ["hoc", ["Học khoá AI", "Take an AI course"]],
  ["du-an", ["Làm dự án / phần mềm AI", "Build an AI project"]],
  ["doanh-nghiep", ["Đào tạo cho doanh nghiệp", "Training for a company"]],
  ["khac", ["Việc khác", "Something else"]],
];

const ERR: Record<string, L> = {
  name: ["Bạn nhập giúp tên nhé.", "Please enter your name."],
  phone: ["Số điện thoại chưa đúng (cần đủ 10 số, vd 0912 345 678).", "Please enter a valid 10-digit Vietnamese number."],
  need: ["Bạn chọn giúp một nhu cầu nhé.", "Please pick what you need."],
  rate: ["Bạn gửi hơi nhiều lần rồi, đợi vài phút rồi thử lại nhé.", "Too many tries, please wait a few minutes."],
};

export default function KimLead({ lang }: { lang: KimLang }) {
  const x = (l: L) => tx(lang, l);
  const shownAt = useRef(0);
  const [need, setNeed] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [err, setErr] = useState("");

  useEffect(() => {
    shownAt.current = Date.now();
    visitSource(); // nhớ khách đến từ đâu ngay lần vào trang đầu tiên của phiên
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const f = new FormData(e.currentTarget);
    const phoneDigits = String(f.get("phone") || "").replace(/\D/g, "");
    if (String(f.get("name") || "").trim().length < 2) return setErr(x(ERR.name));
    if (phoneDigits.length < 10 || phoneDigits.length > 11) return setErr(x(ERR.phone));
    if (!need) return setErr(x(ERR.need));
    setErr("");
    setState("sending");
    const { source } = visitSource();
    // Chờ ít nhất ~1,2 giây để hiệu ứng "đang gửi" kịp hiện, không chớp một cái rồi mất
    const minWait = new Promise((r) => setTimeout(r, 1200));
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: f.get("name"),
          phone: f.get("phone"),
          need,
          course: need === "hoc" ? f.get("course") || "" : "",
          message: f.get("message"),
          website: f.get("website"),
          elapsed: Date.now() - shownAt.current,
          page: location.pathname,
          source,
        }),
      });
      const data = await res.json().catch(() => ({}));
      await minWait;
      if (res.ok && data.ok) {
        setState("sent");
        return;
      }
      if (data.error && ERR[data.error]) {
        setErr(x(ERR[data.error]));
        setState("idle");
        return;
      }
      setState("error");
    } catch {
      await minWait;
      setState("error");
    }
  }

  return (
    <section className="kim-enq" id="kim-enq" aria-labelledby="kim-enq-h">
      <div className="kim-enq-copy">
        <span className="kim-plate">{x(["Mẫu đăng ký tư vấn", "Consultation form"])}</span>
        <h2 id="kim-enq-h">{x(["Để lại số Zalo, mình nhắn lại cho bạn", "Leave your Zalo number, I'll message you back"])}</h2>
        <p>
          {x([
            "Điền vài dòng là đủ. Tin của bạn đến thẳng Zalo của thầy Nghĩa, không qua trung gian.",
            "A few lines is enough. Your note goes straight to Nghia's Zalo, no middleman.",
          ])}
        </p>
        <ul className="kim-enq-points">
          <li>{x(["Trả lời trong ngày", "Reply within the day"])}</li>
          <li>{x(["Tư vấn miễn phí, không ép đăng ký", "Free advice, no pressure to sign up"])}</li>
          <li>{x(["Số của bạn chỉ dùng để liên lạc lại", "Your number is only used to reply to you"])}</li>
        </ul>
      </div>

      {state === "sent" ? (
        <div className="kim-enq-done" role="status">
          <span className="kim-enq-tick" aria-hidden="true">
            <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 6 9 17l-5-5" />
            </svg>
          </span>
          <h3>{x(["Đã gửi tới thầy Nghĩa!", "Sent to Nghia!"])}</h3>
          <p>
            {x([
              "Mình sẽ nhắn Zalo cho bạn trong ngày. Cần gấp thì nhắn trước cũng được nhé.",
              "I'll message you on Zalo within the day. In a hurry? Message me first.",
            ])}
          </p>
          <a className="kim-btn kim-btn-brass" href="https://zalo.me/0862554248">
            {x(["Nhắn Zalo ngay", "Message on Zalo now"])}
          </a>
        </div>
      ) : (
        <form className={"kim-enq-form" + (state === "sending" ? " is-sending" : "")} onSubmit={onSubmit} noValidate aria-busy={state === "sending"}>
          <span className="kim-enq-progress" aria-hidden="true" />
          <div className="kim-enq-row">
            <label className="kim-enq-field">
              <span>{x(["Tên của bạn", "Your name"])}</span>
              <input name="name" autoComplete="name" maxLength={60} required placeholder={x(["Vd: Minh Anh", "e.g. Minh Anh"])} />
            </label>
            <label className="kim-enq-field">
              <span>{x(["Số điện thoại / Zalo", "Phone / Zalo"])}</span>
              <input name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={16} required placeholder="0912 345 678" />
            </label>
          </div>

          <fieldset className="kim-enq-needs">
            <legend>{x(["Bạn cần gì?", "What do you need?"])}</legend>
            {NEEDS.map(([k, label]) => (
              <label key={k} className={"kim-enq-chip" + (need === k ? " is-on" : "")}>
                <input type="radio" name="need" value={k} checked={need === k} onChange={() => {
                    setNeed(k);
                    setErr("");
                  }} />
                {x(label)}
              </label>
            ))}
          </fieldset>

          {need === "hoc" && (
            <label className="kim-enq-field">
              <span>{x(["Khoá quan tâm", "Course"])}</span>
              <select name="course" defaultValue="">
                <option value="">{x(["Chưa chắc, cần tư vấn", "Not sure yet"])}</option>
                {COURSES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {x(c.name)}
                  </option>
                ))}
              </select>
            </label>
          )}

          <label className="kim-enq-field">
            <span>{x(["Lời nhắn (không bắt buộc)", "Message (optional)"])}</span>
            <textarea
              name="message"
              rows={3}
              maxLength={600}
              placeholder={x([
                "Vd: Mình là sinh viên năm 3, muốn học AI để đi thực tập…",
                "e.g. I'm a third-year student and want to learn AI for an internship…",
              ])}
            />
          </label>

          {/* bẫy bot: người thật không thấy ô này */}
          <label className="kim-enq-trap" aria-hidden="true">
            Website
            <input name="website" tabIndex={-1} autoComplete="off" />
          </label>

          {err && (
            <p className="kim-enq-err" role="alert">
              {err}
            </p>
          )}
          {state === "error" && (
            <p className="kim-enq-err" role="alert">
              {x(["Chưa gửi được. Bạn nhắn thẳng Zalo ", "Couldn't send. Please message Zalo "])}
              <a href="https://zalo.me/0862554248">0862 554 248</a>
              {x([" giúp mình nhé.", " directly."])}
            </p>
          )}

          <button className="kim-btn kim-btn-brass kim-enq-send" type="submit" disabled={state === "sending"}>
            {state === "sending" ? x(["Đang gửi tới thầy Nghĩa…", "Sending to Nghia…"]) : x(["Gửi cho thầy Nghĩa", "Send to Nghia"])}
            {state === "sending" ? (
              <span className="kim-enq-spin" aria-hidden="true" />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="m22 2-7 20-4-9-9-4Z" />
                <path d="M22 2 11 13" />
              </svg>
            )}
          </button>
          {state === "sending" && (
            <p className="kim-enq-wait" role="status">
              {x(["Đang lưu yêu cầu và báo Zalo cho thầy, bạn chờ chút nhé", "Saving your request and pinging Nghia on Zalo, one moment"])}
              <span className="kim-enq-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </p>
          )}
          <small className="kim-enq-note">
            {x([
              "Bấm gửi là bạn đồng ý để AIhoclaptrinh liên hệ lại qua Zalo hoặc điện thoại.",
              "By sending, you agree that AIhoclaptrinh may contact you via Zalo or phone.",
            ])}
          </small>
        </form>
      )}
    </section>
  );
}
