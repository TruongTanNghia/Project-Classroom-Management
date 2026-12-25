"use client";

import { ChevronDown, Download, Filter, GraduationCap, Pencil, Plus } from "lucide-react";
import { useApp } from "@/lib/store";
import { dicts, statusLabels } from "@/lib/i18n";
import {
  attendanceStat, lessonCount, lessonReached, lessonTitle, missedLessons, studentCourses, tuitionProgress,
} from "@/lib/derived";
import type { AttRecord, Course, Session, Student } from "@/lib/types";
import { Avatar, Page, PageHeader } from "@/components/ui/bits";

// Học viên · Lộ trình · Chuyên cần · Học phí · Trạng thái · sửa
const GRID = "32px minmax(180px,1fr) 230px 150px 150px 140px 40px";

export default function StudentsPage() {
  const lang = useApp((s) => s.lang);
  const students = useApp((s) => s.students);
  const attRecords = useApp((s) => s.attRecords);
  const courses = useApp((s) => s.courses);
  const sessions = useApp((s) => s.sessions);
  const filter = useApp((s) => s.filter);
  const setFilter = useApp((s) => s.setFilter);
  const openModal = useApp((s) => s.openModal);
  const openDetail = useApp((s) => s.openDetail);
  const t = dicts[lang];
  const vi = lang !== "en";

  const filtered = students.filter((s) => filter === "All" || s.status === filter);

  const openAdd = () =>
    openModal(
      { mode: "add", kind: "student" },
      { name: "", email: "", phone: "", cycle: "10", fee: "", status: "Active" }
    );

  const openEdit = (s: Student) =>
    openModal(
      { mode: "edit", kind: "student", id: s.id },
      {
        name: s.name, email: s.email, phone: s.phone || "",
        cycle: String(s.cycle || 10), fee: s.fee || "", status: s.status,
      }
    );

  const statusClass = (st: string) =>
    st === "Active" ? "pill-success" : st === "At risk" ? "pill-danger" : st === "Graduated" ? "pill-accent" : "pill-neutral";

  const filterLabels: Record<string, string> = vi
    ? { All: "Tất cả", Active: "Đang học", "At risk": "Rủi ro", Inactive: "Nghỉ học", Graduated: "Đã tốt nghiệp" }
    : { All: "All", Active: "Active", "At risk": "At risk", Inactive: "Inactive", Graduated: "Graduated" };
  const countOf = (f: string) => (f === "All" ? students.length : students.filter((s) => s.status === f).length);

  const activeCount = students.filter((s) => s.status === "Active").length;
  const gradCount = students.filter((s) => s.status === "Graduated").length;
  const subtitle = vi
    ? `${students.length} học viên · ${activeCount} đang học` + (gradCount ? ` · ${gradCount} đã tốt nghiệp` : "")
    : `${students.length} students · ${activeCount} active` + (gradCount ? ` · ${gradCount} graduated` : "");
  const showing = vi
    ? `Hiển thị ${filtered.length} / ${students.length} học viên`
    : `Showing ${filtered.length} of ${students.length} students`;

  return (
    <Page>
      <PageHeader
        title={t.studentsTitle}
        subtitle={subtitle}
        actions={
          <>
            <button className="btn">
              <Download size={14} strokeWidth={2} color="var(--text-2)" />
              {t.exportBtn}
            </button>
            <button className="btn-primary" onClick={openAdd}>
              <Plus size={14} strokeWidth={2.2} />
              {t.addStudent}
            </button>
          </>
        }
      />

      <div className="card tblc" style={{ overflow: "hidden" }}>
        <div
          style={{
            display: "flex", alignItems: "center", gap: 8, padding: "14px 20px",
            borderBottom: "1px solid var(--hairline)",
          }}
        >
          {["All", "Active", "At risk", "Inactive", "Graduated"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                border: "none", cursor: "pointer", fontSize: 12.5, fontWeight: 500,
                padding: "6px 12px", borderRadius: 8, display: "inline-flex", alignItems: "center", gap: 6,
                background: filter === f ? "var(--accent-tint)" : "transparent",
                color: filter === f ? "var(--accent)" : "var(--text-2)",
              }}
            >
              {f === "Graduated" && <GraduationCap size={14} strokeWidth={2} />}
              {filterLabels[f]}
              {f === "Graduated" && countOf(f) > 0 && (
                <span style={{ fontSize: 11, opacity: 0.75 }}>{countOf(f)}</span>
              )}
            </button>
          ))}
          <div style={{ flex: 1 }} />
          <button className="btn" style={{ padding: "7px 12px", fontSize: 12.5 }}>
            <Filter size={13} strokeWidth={2} color="var(--text-2)" />
            {t.filtersBtn}
          </button>
          <button className="btn" style={{ padding: "7px 12px", fontSize: 12.5 }}>
            {t.gradeLevel}
            <ChevronDown size={13} strokeWidth={2} color="var(--text-2)" />
          </button>
        </div>

        <div className="table-head trow" style={{ gridTemplateColumns: GRID, padding: "9px 20px", minWidth: 900 }}>
          <input type="checkbox" style={{ width: 15, height: 15, accentColor: "#5E5CE6" }} />
          <span>{t.colStudent}</span>
          <span>{vi ? "Lộ trình" : "Roadmap"}</span>
          <span>{t.colAttendance}</span>
          <span>{t.colFee}</span>
          <span>{t.colStatus}</span>
          <span />
        </div>

        {filtered.map((s, i) => {
          const att = attendanceStat(s, attRecords);
          const fee = tuitionProgress(s, attRecords);
          const myCourses = studentCourses(s, sessions, courses);
          return (
            <div
              key={s.id}
              className="list-row trow"
              style={{ gridTemplateColumns: GRID, padding: "11px 20px", minWidth: 900 }}
              onClick={() => openDetail(s.id)}
            >
              <input
                type="checkbox"
                style={{ width: 15, height: 15, accentColor: "#5E5CE6" }}
                onClick={(e) => e.stopPropagation()}
              />
              <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
                <Avatar name={s.name} index={i} />
                <div>
                  <div style={{ fontWeight: 500 }}>{s.name}</div>
                  <div style={{ fontSize: 12, color: "var(--text-2)" }}>{s.email}</div>
                </div>
              </div>
              <RoadmapCell st={s} myCourses={myCourses} vi={vi} sessions={sessions} attRecords={attRecords} />
              <div>
                <div className="progress-track" style={{ width: "100%", maxWidth: 110, height: 4, marginBottom: 5 }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: (att.pct == null ? 0 : att.pct) + "%",
                      background:
                        att.pct == null ? "var(--border)"
                        : att.pct >= 90 ? "var(--success-2)"
                        : att.pct >= 70 ? "var(--warn-2)"
                        : "var(--danger-2)",
                    }}
                  />
                </div>
                <span style={{ fontSize: 12, color: att.pct == null ? "var(--text-3)" : "var(--body-c)" }}>
                  {att.taken
                    ? att.present + "/" + att.taken + (vi ? " buổi" : "") + " · " + att.pct + "%"
                    : vi ? "Chưa có dữ liệu" : "No data"}
                </span>
              </div>
              {s.status === "Graduated" ? (
                <div style={{ fontSize: 12, color: "var(--text-3)" }}>
                  {vi ? "Không thu nữa" : "No more fees"}
                  <div style={{ fontSize: 11.5 }}>{vi ? "đã tốt nghiệp" : "graduated"}</div>
                </div>
              ) : (
              <div>
                <div className="progress-track" style={{ width: "100%", maxWidth: 110, height: 4, marginBottom: 5 }}>
                  <div
                    className="progress-fill"
                    style={{
                      width: (fee.shown / fee.cycle) * 100 + "%",
                      background: fee.due ? "var(--warn-2)" : "var(--accent-strong)",
                    }}
                  />
                </div>
                <div style={{ fontSize: 12, color: "var(--body-c)" }}>
                  {fee.shown}/{fee.cycle}
                  {vi ? " buổi" : ""}
                </div>
                <div
                  style={{
                    fontSize: 12,
                    color: fee.due ? "var(--warn)" : "var(--text-3)",
                    fontWeight: fee.due ? 600 : 400,
                  }}
                >
                  {fee.due
                    ? vi
                      ? "Nợ " + fee.unpaid + " buổi · đến kỳ thu"
                      : "Owes " + fee.unpaid + " sessions"
                    : vi
                      ? "còn " + fee.remain + " buổi"
                      : fee.remain + " left"}
                </div>
              </div>
              )}
              <span>
                <span
                  className={"pill " + statusClass(s.status)}
                  style={s.status === "Graduated" ? { display: "inline-flex", alignItems: "center", gap: 5 } : undefined}
                >
                  {s.status === "Graduated" && <GraduationCap size={13} strokeWidth={2.2} />}
                  {statusLabels[lang][s.status]}
                </span>
              </span>
              <button
                className="ghost-icon-btn"
                title={t.editAction}
                onClick={(e) => {
                  e.stopPropagation();
                  openEdit(s);
                }}
              >
                <Pencil size={15} strokeWidth={2} color="var(--text-3)" />
              </button>
            </div>
          );
        })}

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 20px" }}>
          <span style={{ fontSize: 13, color: "var(--text-2)" }}>{showing}</span>
          <div style={{ display: "flex", gap: 6 }}>
            <button
              style={{
                border: "1px solid var(--border)", background: "var(--surface)", borderRadius: 8,
                padding: "6px 12px", fontSize: 12.5, color: "var(--text-3)", cursor: "default",
              }}
            >
              {t.prev}
            </button>
            <button className="btn" style={{ padding: "6px 12px", fontSize: 12.5 }}>{t.next}</button>
          </div>
        </div>
      </div>
    </Page>
  );
}

/** Ô "Lộ trình": khoá đầu tiên của học viên — đã học tới bài mấy / tổng số bài, tên bài,
    cảnh báo bài bị lỡ. Học nhiều khoá thì ghi thêm "+N khoá" (xem đủ trong hồ sơ học viên). */
function RoadmapCell({
  st, myCourses, vi, sessions, attRecords,
}: {
  st: Student;
  myCourses: Course[];
  vi: boolean;
  sessions: Session[];
  attRecords: AttRecord[];
}) {
  if (!myCourses.length)
    return <span style={{ fontSize: 12, color: "var(--text-3)" }}>{vi ? "Chưa xếp khoá" : "No course"}</span>;
  // ưu tiên khoá đã có tiến độ, đi xa nhất theo tỉ lệ
  const ranked = myCourses
    .map((c) => ({ c, n: lessonReached(st, c), total: lessonCount(c) }))
    .sort((a, b) => (b.total ? b.n / b.total : 0) - (a.total ? a.n / a.total : 0));
  const { c, n, total } = ranked[0];
  const title = lessonTitle(c, n);
  const missed = missedLessons(st, c, sessions, attRecords);
  const done = total > 0 && n >= total;
  return (
    <div style={{ minWidth: 0 }}>
      <div
        style={{
          fontSize: 11.5, color: "var(--text-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
        }}
        title={c.name}
      >
        {c.name}
        {myCourses.length > 1 && (
          <span style={{ color: "var(--text-3)" }}> · +{myCourses.length - 1} {vi ? "khoá" : "more"}</span>
        )}
      </div>
      <div className="progress-track" style={{ width: "100%", maxWidth: 170, height: 4, margin: "5px 0" }}>
        <div
          className="progress-fill"
          style={{
            width: (total ? Math.min(100, (n / total) * 100) : 0) + "%",
            background: done ? "var(--success-2)" : "var(--accent-strong)",
          }}
        />
      </div>
      <div
        style={{ fontSize: 12, color: "var(--body-c)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}
        title={title || undefined}
      >
        {!total
          ? vi ? "Khoá chưa có lộ trình" : "No roadmap yet"
          : n === 0
            ? vi ? `Chưa học · ${total} bài` : `Not started · ${total}`
            : (vi ? `Bài ${n}/${total}` : `Lesson ${n}/${total}`) + (title ? " · " + title : "")}
      </div>
      {missed.length > 0 && (
        <div style={{ fontSize: 11.5, color: "var(--warn)", fontWeight: 600 }}>
          {vi ? "Lỡ bài " : "Missed "}
          {missed.join(", ")}
        </div>
      )}
    </div>
  );
}
