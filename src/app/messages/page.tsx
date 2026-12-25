"use client";

/* Tin nhắn = hộp thư YÊU CẦU CỦA KHÁCH gửi từ mẫu "Đăng ký tư vấn" trên aihoclaptrinh.com
   (bảng leads, /api/lead ghi vào). Thầy nhắn Zalo / gọi ngay từ đây rồi đánh dấu Đã liên hệ / Xong.
   (Anh Nghĩa dặn 25/12/2026; trang tin nhắn mẫu cũ không dùng nữa.) */
import { useState } from "react";
import { Check, ExternalLink, Inbox, MessageCircle, Phone, RotateCcw, Trash2 } from "lucide-react";
import { useApp } from "@/lib/store";
import type { Lead, LeadStatus } from "@/lib/types";
import { Avatar, Page, PageHeader } from "@/components/ui/bits";

const TABS: { key: LeadStatus | "all"; vi: string; en: string }[] = [
  { key: "new", vi: "Mới", en: "New" },
  { key: "contacted", vi: "Đã liên hệ", en: "Contacted" },
  { key: "done", vi: "Xong", en: "Done" },
  { key: "all", vi: "Tất cả", en: "All" },
  { key: "spam", vi: "Rác", en: "Spam" },
];

const fmtPhone = (p: string) => (p.length === 10 ? p.slice(0, 4) + " " + p.slice(4, 7) + " " + p.slice(7) : p);

function ago(iso: string, vi: boolean) {
  const ms = Date.now() - new Date(iso).getTime();
  const m = Math.round(ms / 60000);
  if (m < 1) return vi ? "vừa xong" : "just now";
  if (m < 60) return vi ? `${m} phút trước` : `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return vi ? `${h} giờ trước` : `${h} h ago`;
  const d = Math.round(h / 24);
  return vi ? `${d} ngày trước` : `${d} d ago`;
}

const fullTime = (iso: string) =>
  new Intl.DateTimeFormat("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric",
  }).format(new Date(iso));

export default function MessagesPage() {
  const lang = useApp((s) => s.lang);
  const leads = useApp((s) => s.leads);
  const setLeadStatus = useApp((s) => s.setLeadStatus);
  const vi = lang !== "en";
  const [tab, setTab] = useState<LeadStatus | "all">("new");

  const list = leads || [];
  const count = (k: LeadStatus | "all") =>
    k === "all" ? list.filter((l) => l.status !== "spam").length : list.filter((l) => l.status === k).length;
  const shown = list.filter((l) => (tab === "all" ? l.status !== "spam" : l.status === tab));
  const newCount = count("new");

  return (
    <Page maxWidth={1000}>
      <PageHeader
        title={vi ? "Yêu cầu của khách" : "Customer requests"}
        subtitle={
          vi
            ? `Khách gửi từ mẫu đăng ký trên aihoclaptrinh.com · ${newCount} yêu cầu mới`
            : `Sent from the sign-up form on aihoclaptrinh.com · ${newCount} new`
        }
      />

      {leads === null && (
        <div className="card" style={{ padding: 18, fontSize: 13.5, lineHeight: 1.6, borderColor: "var(--warn)" }}>
          {vi ? (
            <>
              Chưa có bảng lưu yêu cầu của khách. Thầy vào Supabase → SQL Editor, chạy tệp{" "}
              <b>supabase/migration_leads_traffic.sql</b> một lần. Trong lúc đó tin của khách vẫn về Zalo bot như cũ.
            </>
          ) : (
            <>Run supabase/migration_leads_traffic.sql once in Supabase to store requests here.</>
          )}
        </div>
      )}

      <div className="card tblc" style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "flex", alignItems: "center", gap: 6, padding: "12px 16px", flexWrap: "wrap",
            borderBottom: "1px solid var(--hairline)",
          }}
        >
          {TABS.map((tb) => (
            <button
              key={tb.key}
              onClick={() => setTab(tb.key)}
              style={{
                border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 500, padding: "6px 12px", borderRadius: 8,
                display: "inline-flex", alignItems: "center", gap: 6,
                background: tab === tb.key ? "var(--accent-tint)" : "transparent",
                color: tab === tb.key ? "var(--accent)" : "var(--text-2)",
              }}
            >
              {vi ? tb.vi : tb.en}
              <span style={{ fontSize: 11, opacity: 0.75 }}>{count(tb.key)}</span>
            </button>
          ))}
        </div>

        {shown.length === 0 && (
          <div style={{ padding: "44px 20px", textAlign: "center", color: "var(--text-3)", fontSize: 13.5 }}>
            <Inbox size={26} strokeWidth={1.6} style={{ display: "block", margin: "0 auto 10px" }} />
            {tab === "new"
              ? vi ? "Chưa có yêu cầu mới. Khách gửi mẫu trên web là hiện ở đây và báo về Zalo." : "No new requests."
              : vi ? "Không có yêu cầu nào ở mục này." : "Nothing here."}
          </div>
        )}

        {shown.map((l, i) => (
          <LeadRow key={l.id} l={l} i={i} vi={vi} onStatus={(st) => setLeadStatus(l.id, st)} />
        ))}
      </div>
    </Page>
  );
}

function LeadRow({ l, i, vi, onStatus }: { l: Lead; i: number; vi: boolean; onStatus: (s: LeadStatus) => void }) {
  const isNew = l.status === "new";
  const btn = { padding: "6px 11px", fontSize: 12.5, display: "inline-flex", alignItems: "center", gap: 6 } as const;
  return (
    <div
      className="lead-row"
      style={{
        display: "flex", gap: 12, alignItems: "flex-start", padding: "16px 20px",
        borderBottom: "1px solid var(--hairline)",
        background: isNew ? "color-mix(in srgb, var(--accent-tint) 45%, transparent)" : undefined,
      }}
    >
      <Avatar name={l.name} index={i} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontWeight: 600, fontSize: 14 }}>{l.name}</span>
          <a href={"tel:" + l.phone} className="tnum" style={{ fontSize: 13, color: "var(--accent)", textDecoration: "none" }}>
            {fmtPhone(l.phone)}
          </a>
          {isNew && <span className="pill pill-accent">{vi ? "Mới" : "New"}</span>}
          {l.status === "contacted" && <span className="pill pill-warn">{vi ? "Đã liên hệ" : "Contacted"}</span>}
          {l.status === "done" && <span className="pill pill-success">{vi ? "Xong" : "Done"}</span>}
          <span style={{ marginLeft: "auto", fontSize: 12, color: "var(--text-3)" }} title={fullTime(l.createdAt)}>
            {ago(l.createdAt, vi)}
          </span>
        </div>
        <div style={{ fontSize: 13, color: "var(--body-c)", marginTop: 4 }}>
          <b style={{ fontWeight: 600 }}>{l.need}</b>
          {l.course ? " · " + l.course : ""}
        </div>
        {l.message && (
          <div
            style={{
              fontSize: 13.5, lineHeight: 1.55, marginTop: 8, padding: "9px 12px", borderRadius: 8,
              background: "var(--sidebar)", border: "1px solid var(--subtle)", whiteSpace: "pre-wrap",
            }}
          >
            {l.message}
          </div>
        )}
        <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 7 }}>
          {vi ? "Gửi từ trang " : "From page "}
          <a href={"https://www.aihoclaptrinh.com" + (l.page || "/")} target="_blank" rel="noreferrer" style={{ color: "inherit" }}>
            {l.page || "/"}
          </a>
          {l.source ? (vi ? " · nguồn: " : " · source: ") + l.source : ""}
          {" · " + fullTime(l.createdAt)}
        </div>
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 10 }}>
          <a className="btn-primary" style={{ ...btn, textDecoration: "none" }} href={"https://zalo.me/" + l.phone} target="_blank" rel="noreferrer">
            <MessageCircle size={14} strokeWidth={2.2} />
            {vi ? "Nhắn Zalo" : "Zalo"}
            <ExternalLink size={12} strokeWidth={2} />
          </a>
          <a className="btn" style={{ ...btn, textDecoration: "none" }} href={"tel:" + l.phone}>
            <Phone size={14} strokeWidth={2} />
            {vi ? "Gọi" : "Call"}
          </a>
          {l.status !== "contacted" && l.status !== "done" && l.status !== "spam" && (
            <button className="btn" style={btn} onClick={() => onStatus("contacted")}>
              <Check size={14} strokeWidth={2.2} />
              {vi ? "Đã liên hệ" : "Contacted"}
            </button>
          )}
          {l.status !== "done" && l.status !== "spam" && (
            <button className="btn" style={btn} onClick={() => onStatus("done")}>
              <Check size={14} strokeWidth={2.2} color="var(--success)" />
              {vi ? "Xong" : "Done"}
            </button>
          )}
          {l.status !== "new" && (
            <button className="btn" style={btn} onClick={() => onStatus("new")} title={vi ? "Đưa về mục Mới" : "Back to New"}>
              <RotateCcw size={13} strokeWidth={2} />
              {vi ? "Về Mới" : "Reopen"}
            </button>
          )}
          {l.status !== "spam" && (
            <button className="btn" style={{ ...btn, color: "var(--text-3)" }} onClick={() => onStatus("spam")} title={vi ? "Tin rác" : "Spam"}>
              <Trash2 size={13} strokeWidth={2} />
              {vi ? "Rác" : "Spam"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
