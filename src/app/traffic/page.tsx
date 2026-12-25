"use client";

/* Truy cập web: người xem trang công khai aihoclaptrinh.com — xem trang nào, đến từ đâu, ở thành phố
   nào, dùng máy gì, ở lại bao nhiêu giây. Dữ liệu từ bảng page_views (KimTrack.tsx + /api/track ghi).
   Thay cho mục "Giới thiệu" trong menu (anh Nghĩa dặn 25/12/2026). */
import { useEffect, useMemo, useState } from "react";
import { Clock, Eye, MonitorSmartphone, RefreshCw, UserRoundCheck, Users } from "lucide-react";
import { useApp } from "@/lib/store";
import { getSupabase, isSupabaseConfigured } from "@/lib/supabase";
import { Page, PageHeader } from "@/components/ui/bits";
import { PAGES, HOME_NAV } from "@/components/kim/site";
import { COURSES } from "@/components/kim/courses-data";
import { ARCHIVE } from "@/components/kim/projects-archive";
import { tx, type L } from "@/components/kim/i18n-kim";

interface View {
  visitor: string;
  path: string;
  source: string;
  country: string;
  city: string;
  device: string;
  seconds: number;
  created_at: string;
}

const RANGES = [7, 30, 90] as const;
const VN = 7 * 3600 * 1000; // giờ Việt Nam
const dayKey = (ms: number) => new Date(ms + VN).toISOString().slice(0, 10);

/** Dữ liệu MẪU chỉ cho chế độ chưa kết nối Supabase (xem thử giao diện); trang ghi rõ là mẫu. */
function sampleViews(): View[] {
  const paths = ["/", "/courses", "/roadmap", "/projects", "/courses/hoc-may", "/path", "/contact", "/journey"];
  const srcs = ["direct", "tiktok", "facebook.com", "google.com", "zalo"];
  const cities = [["Nha Trang", "VN"], ["Ho Chi Minh City", "VN"], ["Hanoi", "VN"], ["Da Nang", "VN"], ["", ""]];
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const out: View[] = [];
  const now = Date.now();
  for (let d = 0; d < 90; d++) {
    const n = Math.round(6 + rnd() * 14 + (d < 20 ? 10 : 0));
    for (let i = 0; i < n; i++) {
      const c = cities[Math.floor(rnd() * cities.length)];
      out.push({
        visitor: "v" + Math.floor(rnd() * (n * 0.7 + 3)) + "-" + d,
        path: paths[Math.floor(rnd() * rnd() * paths.length)],
        source: srcs[Math.floor(rnd() * rnd() * srcs.length)],
        city: c[0], country: c[1],
        device: rnd() < 0.68 ? "mobile" : "desktop",
        seconds: Math.round(rnd() * rnd() * 240),
        created_at: new Date(now - d * 86400000 - rnd() * 86400000).toISOString(),
      });
    }
  }
  return out;
}

/** Tên dễ đọc của một đường dẫn công khai. */
function pageName(path: string, lang: "vi" | "en") {
  const x = (l: L) => tx(lang, l);
  const [, a, b] = path.split("/");
  if (!a) return x(HOME_NAV);
  const pg = PAGES.find((p) => p.key === a);
  const base = pg ? x(pg.nav) : "/" + a;
  if (!b) return base;
  const sub =
    a === "courses" ? COURSES.find((c) => c.slug === b)?.name
    : a === "projects" ? ARCHIVE.find((p) => p.slug === b)?.name
    : undefined;
  return base + " › " + (sub ? x(sub) : b);
}

/** Gom nguồn: m.facebook.com, fb… → Facebook; không có → Vào thẳng. */
function sourceName(s: string, vi: boolean) {
  const v = s.toLowerCase();
  if (!v || v === "direct") return vi ? "Vào thẳng / Zalo / tin nhắn" : "Direct / Zalo / chat";
  if (/tiktok/.test(v)) return "TikTok";
  if (/facebook|^fb|messenger/.test(v)) return "Facebook";
  if (/google/.test(v)) return "Google";
  if (/zalo/.test(v)) return "Zalo";
  if (/youtube|youtu\.be/.test(v)) return "YouTube";
  if (/bing/.test(v)) return "Bing";
  if (/instagram/.test(v)) return "Instagram";
  if (/linkedin/.test(v)) return "LinkedIn";
  if (/github/.test(v)) return "GitHub";
  return s;
}

const COUNTRY_VI: Record<string, string> = { VN: "Việt Nam", US: "Mỹ", JP: "Nhật", KR: "Hàn Quốc", SG: "Singapore", AU: "Úc", DE: "Đức", FR: "Pháp" };

function fmtSec(s: number, vi: boolean) {
  if (!s) return vi ? "—" : "—";
  if (s < 60) return s + (vi ? " giây" : " s");
  const m = Math.floor(s / 60);
  const r = s % 60;
  return vi ? `${m} phút${r ? " " + r + " giây" : ""}` : `${m}m${r ? " " + r + "s" : ""}`;
}

function group(views: View[], key: (v: View) => string) {
  const m = new Map<string, { views: number; visitors: Set<string>; secs: number; timed: number }>();
  views.forEach((v) => {
    const k = key(v);
    const g = m.get(k) || { views: 0, visitors: new Set<string>(), secs: 0, timed: 0 };
    g.views++;
    g.visitors.add(v.visitor);
    if (v.seconds > 0) {
      g.secs += v.seconds;
      g.timed++;
    }
    m.set(k, g);
  });
  return [...m.entries()]
    .map(([k, g]) => ({ key: k, views: g.views, visitors: g.visitors.size, avg: g.timed ? Math.round(g.secs / g.timed) : 0 }))
    .sort((a, b) => b.views - a.views);
}

export default function TrafficPage() {
  const lang = useApp((s) => s.lang);
  const leads = useApp((s) => s.leads);
  const vi = lang !== "en";
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const [rows, setRows] = useState<View[] | null>(null);
  const [now, setNow] = useState(0); // lúc tải số liệu — mốc tính "N ngày gần nhất"
  const [state, setState] = useState<"loading" | "ok" | "missing" | "error">("loading");
  const [hover, setHover] = useState<number | null>(null);
  const [tick, setTick] = useState(0);
  const demo = !isSupabaseConfigured;

  useEffect(() => {
    let dead = false;
    (async () => {
      setState("loading");
      if (demo) {
        await new Promise((r) => setTimeout(r, 700)); // giả thời gian tải, để thấy khung chờ
        if (dead) return;
        setRows(sampleViews());
        setNow(Date.now());
        setState("ok");
        return;
      }
      const supa = getSupabase();
      if (!supa) return;
      const since = new Date(Date.now() - 90 * 86400000).toISOString();
      const all: View[] = [];
      // Supabase trả tối đa 1000 dòng một lần → lấy từng trang
      for (let from = 0; from < 50000; from += 1000) {
        const { data, error } = await supa
          .from("page_views")
          .select("visitor,path,source,country,city,device,seconds,created_at")
          .gte("created_at", since)
          .order("created_at", { ascending: false })
          .range(from, from + 999);
        if (dead) return;
        if (error) {
          setState(/page_views|relation|schema cache/i.test(error.message) ? "missing" : "error");
          return;
        }
        all.push(...((data || []) as View[]));
        if (!data || data.length < 1000) break;
      }
      setRows(all);
      setNow(Date.now());
      setState("ok");
    })();
    return () => {
      dead = true;
    };
  }, [demo, tick]);

  const d = useMemo(() => {
    const from = now - days * 86400000;
    const v = (rows || []).filter((r) => new Date(r.created_at).getTime() >= from);
    const visitors = new Set(v.map((r) => r.visitor)).size;
    const timed = v.filter((r) => r.seconds > 0);
    const avg = timed.length ? Math.round(timed.reduce((a, r) => a + r.seconds, 0) / timed.length) : 0;
    const leadN = (leads || []).filter((l) => l.status !== "spam" && new Date(l.createdAt).getTime() >= from).length;
    // từng ngày, đủ cả ngày không có lượt nào
    const daysList: { key: string; views: number; visitors: number; avg: number }[] = [];
    const byDay = new Map(group(v, (r) => dayKey(new Date(r.created_at).getTime())).map((g) => [g.key, g]));
    for (let i = days - 1; i >= 0; i--) {
      const k = dayKey(now - i * 86400000);
      const g = byDay.get(k);
      daysList.push({ key: k, views: g?.views || 0, visitors: g?.visitors || 0, avg: g?.avg || 0 });
    }
    return {
      views: v.length, visitors, avg, leadN, daysList,
      pages: group(v, (r) => r.path),
      sources: group(v, (r) => sourceName(r.source, vi)),
      places: group(v, (r) =>
        r.city ? r.city + (r.country ? ", " + (vi ? COUNTRY_VI[r.country] || r.country : r.country) : "")
        : r.country ? (vi ? COUNTRY_VI[r.country] || r.country : r.country) : vi ? "Không rõ" : "Unknown"
      ),
      devices: group(v, (r) => (r.device === "mobile" ? (vi ? "Điện thoại" : "Phone") : r.device === "tablet" ? (vi ? "Máy tính bảng" : "Tablet") : r.device === "desktop" ? (vi ? "Máy tính" : "Computer") : vi ? "Không rõ" : "Unknown")),
      recent: v.slice(0, 15),
    };
  }, [rows, now, days, leads, vi]);

  const maxDay = Math.max(1, ...d.daysList.map((x) => x.views));
  const fmtDay = (k: string) => k.slice(8, 10) + "/" + k.slice(5, 7);
  const labelEvery = days <= 7 ? 1 : days <= 30 ? 5 : 15;

  const kpis = [
    { label: vi ? "Lượt xem trang" : "Page views", value: d.views.toLocaleString("vi-VN"), Icon: Eye },
    { label: vi ? "Người xem" : "Visitors", value: d.visitors.toLocaleString("vi-VN"), Icon: Users },
    { label: vi ? "Thời gian xem trung bình" : "Avg. time on page", value: fmtSec(d.avg, vi), Icon: Clock },
    {
      label: vi ? "Khách để lại số" : "Leads",
      value: String(d.leadN),
      note: d.visitors ? ((d.leadN / d.visitors) * 100).toFixed(1).replace(".", ",") + (vi ? "% người xem" : "% of visitors") : "",
      Icon: UserRoundCheck,
    },
  ];

  return (
    <Page gap={20}>
      <PageHeader
        title={vi ? "Truy cập web" : "Web traffic"}
        subtitle={vi ? "Người xem trang aihoclaptrinh.com: xem trang nào, đến từ đâu, ở lại bao lâu" : "Who views aihoclaptrinh.com, from where, and for how long"}
        actions={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <div className="seg" style={{ display: "inline-flex", gap: 2, padding: 3, borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface)" }}>
              {RANGES.map((r) => (
                <button
                  key={r}
                  onClick={() => setDays(r)}
                  style={{
                    border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 500, padding: "6px 11px", borderRadius: 7, whiteSpace: "nowrap",
                    background: days === r ? "var(--accent-tint)" : "transparent",
                    color: days === r ? "var(--accent)" : "var(--text-2)",
                  }}
                >
                  {r} {vi ? "ngày" : "days"}
                </button>
              ))}
            </div>
            <button className="btn" onClick={() => setTick((n) => n + 1)} title={vi ? "Tải lại" : "Reload"} style={{ padding: "8px 10px" }}>
              <RefreshCw size={14} strokeWidth={2} color="var(--text-2)" className={state === "loading" ? "spin" : undefined} />
            </button>
          </div>
        }
      />

      {demo && (
        <div className="card" style={{ padding: "12px 16px", fontSize: 13, borderColor: "var(--warn)" }}>
          {vi ? "DỮ LIỆU MẪU — chưa kết nối Supabase nên các số dưới đây là số bịa để xem giao diện." : "SAMPLE DATA — not connected to Supabase."}
        </div>
      )}
      {state === "missing" && (
        <div className="card" style={{ padding: 18, fontSize: 13.5, lineHeight: 1.6, borderColor: "var(--warn)" }}>
          {vi ? (
            <>
              Chưa có bảng lưu lượt xem. Thầy vào Supabase → SQL Editor, chạy tệp <b>supabase/migration_leads_traffic.sql</b> một lần;
              từ lúc đó trang web bắt đầu đếm.
            </>
          ) : (
            <>Run supabase/migration_leads_traffic.sql once in Supabase to start counting.</>
          )}
        </div>
      )}
      {state === "error" && (
        <div className="card" style={{ padding: 18, fontSize: 13.5 }}>{vi ? "Không tải được số liệu, bấm nút tải lại thử nhé." : "Couldn't load data."}</div>
      )}

      <div data-stagger="true" className="g4" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {kpis.map((k) => (
          <div key={k.label} className="card" style={{ padding: 20 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
              <span style={{ color: "var(--text-2)", fontSize: 13, fontWeight: 500 }}>{k.label}</span>
              <k.Icon size={16} strokeWidth={2} color="var(--text-3)" />
            </div>
            <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.02em" }}>{state === "loading" ? <span className="sk" style={{ display: "inline-block", width: 96, height: 30, verticalAlign: "middle" }} /> : k.value}</div>
            {"note" in k && k.note ? <div style={{ fontSize: 12, color: "var(--text-3)", marginTop: 4 }}>{k.note}</div> : null}
          </div>
        ))}
      </div>

      {/* Lượt xem theo ngày */}
      <div className="card" style={{ padding: "20px 22px" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: 12, marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 15, fontWeight: 600 }}>{vi ? "Lượt xem theo ngày" : "Views per day"}</div>
            <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>
              {vi ? `${days} ngày gần nhất · rê chuột vào cột để xem chi tiết` : `Last ${days} days · hover a bar for details`}
            </div>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-3)", minHeight: 16, textAlign: "right" }}>
            {hover != null && d.daysList[hover]
              ? `${fmtDay(d.daysList[hover].key)}: ${d.daysList[hover].views} ${vi ? "lượt xem" : "views"} · ${d.daysList[hover].visitors} ${vi ? "người" : "visitors"} · ${fmtSec(d.daysList[hover].avg, vi)}`
              : ""}
          </div>
        </div>
        <div style={{ position: "relative", height: 190, display: "flex", alignItems: "flex-end", gap: days > 30 ? 1 : 3, borderBottom: "1px solid var(--border)" }}>
          {/* đường lưới mờ ở mức cao nhất */}
          <div style={{ position: "absolute", left: 0, right: 0, top: 0, borderTop: "1px dashed var(--hairline)" }} />
          <span style={{ position: "absolute", right: 0, top: -16, fontSize: 11, color: "var(--text-3)" }}>{maxDay}</span>
          {state === "loading" &&
            d.daysList.map((x, i) => (
              <div key={x.key} className="sk" style={{ flex: 1, height: 25 + ((i * 37) % 60) + "%", borderRadius: "4px 4px 0 0" }} />
            ))}
          {state !== "loading" && d.daysList.map((x, i) => (
            <div
              key={x.key}
              data-day={x.key}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
              title={`${fmtDay(x.key)}: ${x.views} ${vi ? "lượt xem" : "views"}, ${x.visitors} ${vi ? "người" : "visitors"}`}
              style={{ flex: 1, height: "100%", display: "flex", alignItems: "flex-end", cursor: "default" }}
            >
              <div
                style={{
                  width: "100%",
                  height: x.views ? Math.max(3, (x.views / maxDay) * 100) + "%" : 0,
                  background: hover === i ? "var(--accent)" : "var(--accent-strong)",
                  opacity: hover == null || hover === i ? 1 : 0.55,
                  borderRadius: "4px 4px 0 0",
                  transition: "opacity .15s",
                }}
              />
            </div>
          ))}
        </div>
        <div style={{ display: "flex", gap: days > 30 ? 1 : 3, marginTop: 6 }}>
          {d.daysList.map((x, i) => (
            <span key={x.key} style={{ flex: 1, fontSize: 10.5, color: "var(--text-3)", textAlign: "center", whiteSpace: "nowrap", overflow: "visible" }}>
              {(d.daysList.length - 1 - i) % labelEvery === 0 ? fmtDay(x.key) : ""}
            </span>
          ))}
        </div>
      </div>

      <div className="g2" style={{ display: "grid", gridTemplateColumns: "minmax(0,1.35fr) minmax(0,1fr)", gap: 16 }}>
        <RankCard
          title={vi ? "Trang được xem nhiều nhất" : "Top pages"}
          sub={vi ? "Lượt xem · người xem · thời gian xem trung bình" : "Views · visitors · avg time"}
          rows={d.pages.slice(0, 12).map((g) => ({ ...g, label: pageName(g.key, vi ? "vi" : "en") }))}
          vi={vi}
          showTime
          loading={state === "loading"}
        />
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <RankCard title={vi ? "Khách đến từ đâu" : "Sources"} sub={vi ? "Link khách bấm vào trang" : "Where visitors came from"} rows={d.sources.slice(0, 7).map((g) => ({ ...g, label: g.key }))} vi={vi} loading={state === "loading"} />
          <RankCard
            title={vi ? "Khách xem ở đâu" : "Locations"}
            sub={vi ? "Theo mạng internet, ước lượng tới tỉnh/thành" : "Approximate, from network"}
            rows={d.places.slice(0, 7).map((g) => ({ ...g, label: g.key }))}
            vi={vi}
            loading={state === "loading"}
          />
          <RankCard
            title={vi ? "Thiết bị" : "Devices"}
            icon={<MonitorSmartphone size={15} strokeWidth={2} color="var(--text-3)" />}
            rows={d.devices.map((g) => ({ ...g, label: g.key }))}
            vi={vi}
            loading={state === "loading"}
          />
        </div>
      </div>

      {/* Lượt xem gần đây */}
      <div className="card tblc" style={{ overflow: "hidden" }}>
        <div style={{ padding: "16px 20px 10px", fontSize: 15, fontWeight: 600 }}>{vi ? "Lượt xem gần đây" : "Recent views"}</div>
        <div className="table-head trow" style={{ gridTemplateColumns: "120px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) 90px", padding: "9px 20px", display: "grid", gap: 10, minWidth: 640 }}>
          <span>{vi ? "Lúc" : "Time"}</span>
          <span>{vi ? "Trang" : "Page"}</span>
          <span>{vi ? "Nguồn" : "Source"}</span>
          <span>{vi ? "Nơi xem" : "Location"}</span>
          <span style={{ textAlign: "right" }}>{vi ? "Ở lại" : "Time"}</span>
        </div>
        {state === "loading" &&
          [0, 1, 2, 3, 4].map((i) => (
            <div key={i} style={{ padding: "12px 20px", borderTop: "1px solid var(--hairline)" }}>
              <div className="sk" style={{ height: 14, width: 60 + ((i * 13) % 35) + "%" }} />
            </div>
          ))}
        {state !== "loading" && d.recent.length === 0 && (
          <div style={{ padding: "24px 20px", color: "var(--text-3)", fontSize: 13 }}>
            {vi ? "Chưa có lượt xem nào trong khoảng này." : "No views in this range."}
          </div>
        )}
        {d.recent.map((r, i) => (
          <div
            key={i}
            className="trow"
            style={{ display: "grid", gridTemplateColumns: "120px minmax(0,1.3fr) minmax(0,1fr) minmax(0,1fr) 90px", gap: 10, padding: "10px 20px", fontSize: 13, borderTop: "1px solid var(--hairline)", minWidth: 640 }}
          >
            <span className="tnum" style={{ color: "var(--text-2)" }}>
              {new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }).format(new Date(r.created_at))}
            </span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={r.path}>{pageName(r.path, vi ? "vi" : "en")}</span>
            <span style={{ color: "var(--text-2)" }}>{sourceName(r.source, vi)}</span>
            <span style={{ color: "var(--text-2)" }}>{r.city || (r.country ? COUNTRY_VI[r.country] || r.country : "—")}</span>
            <span className="tnum" style={{ textAlign: "right" }}>{fmtSec(r.seconds, vi)}</span>
          </div>
        ))}
      </div>
    </Page>
  );
}

function RankCard({
  title, sub, rows, vi, showTime, icon, loading,
}: {
  title: string;
  sub?: string;
  rows: { key: string; label: string; views: number; visitors: number; avg: number }[];
  vi: boolean;
  showTime?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
}) {
  const max = Math.max(1, ...rows.map((r) => r.views));
  return (
    <div className="card" style={{ padding: "18px 20px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 15, fontWeight: 600 }}>{title}</div>
        {icon}
      </div>
      {sub && <div style={{ fontSize: 12.5, color: "var(--text-2)", marginTop: 2 }}>{sub}</div>}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 14 }}>
        {loading &&
          [70, 52, 38, 24].map((w) => (
            <div key={w}>
              <div className="sk" style={{ height: 13, width: w + "%" }} />
              <div className="sk" style={{ height: 5, width: w + 20 + "%", marginTop: 7, borderRadius: 99 }} />
            </div>
          ))}
        {!loading && rows.length === 0 && <div style={{ fontSize: 13, color: "var(--text-3)" }}>{vi ? "Chưa có số liệu." : "No data yet."}</div>}
        {rows.map((r) => (
          <div key={r.key} title={`${r.label}: ${r.views} ${vi ? "lượt xem" : "views"}, ${r.visitors} ${vi ? "người" : "visitors"}${showTime ? ", " + fmtSec(r.avg, vi) : ""}`}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 8, fontSize: 13 }}>
              <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{r.label}</span>
              <span className="tnum" style={{ fontWeight: 600 }}>{r.views}</span>
              <span className="tnum" style={{ fontSize: 12, color: "var(--text-3)", minWidth: 58, textAlign: "right" }}>
                {r.visitors} {vi ? "người" : "ppl"}
              </span>
              {showTime && (
                <span className="tnum" style={{ fontSize: 12, color: "var(--text-3)", minWidth: 86, textAlign: "right" }}>{fmtSec(r.avg, vi)}</span>
              )}
            </div>
            <div style={{ height: 5, borderRadius: 99, background: "var(--hairline)", marginTop: 5, overflow: "hidden" }}>
              <div style={{ width: (r.views / max) * 100 + "%", height: "100%", borderRadius: 99, background: "var(--accent-strong)" }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
