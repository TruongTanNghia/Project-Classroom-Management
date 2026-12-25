// Derived business logic:
// present = số lượt điểm danh CÓ MẶT (attendance_records.present) — chỉ có điểm
// danh mới tính là đã học.
// Mỗi bản ghi điểm danh có cờ `paid`: đã được GOM vào một phiếu thu hay chưa.
// Buổi CHƯA thu (unpaid) = present && !paid → đây chính là số buổi đang nợ.
// unpaid ≥ cycle → đến kỳ thu học phí. Thu tiền = gom hết buổi chưa thu vào 1
// phiếu rồi đánh dấu paid → bộ đếm tự về 0 cho kỳ mới (không cần xoá điểm danh).
import type { AttRecord, Course, Session, Student } from "./types";

export const parseAmt = (a: string | undefined) =>
  parseInt(String(a ?? "").replace(/[^0-9]/g, ""), 10) || 0;

export const fmtAmt = (n: number) => n.toLocaleString("vi-VN") + "₫";

export const parseDMY = (d: string) => {
  const p = String(d).split("/");
  return new Date(+p[2], +p[1] - 1, +p[0]).getTime();
};

export function initials(name: string, max = 2) {
  return name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, max);
}

/** Chuyên cần từ nhật ký điểm danh: taken = số lượt đã điểm danh, present = có mặt. */
export function attendanceStat(student: Student, records: AttRecord[]) {
  const mine = records.filter((r) => r.studentId === student.id);
  const present = mine.filter((r) => r.present).length;
  const pct = mine.length ? Math.round((present / mine.length) * 100) : null;
  return { taken: mine.length, present, pct };
}

/** Số buổi ĐÃ HỌC = số lượt điểm danh có mặt. */
export function presentCount(student: Student, records: AttRecord[]) {
  return records.filter((r) => r.studentId === student.id && r.present).length;
}

export function paidSessions(student: Student) {
  return (student.payments || []).reduce((a, p) => a + (p.sessions || 0), 0);
}

/** Học viên còn thu học phí không. Đã tốt nghiệp thì thôi thu (anh Nghĩa dặn 25/12/2026). */
export const isBillable = (student: Student) => student.status !== "Graduated";

/** Các buổi ĐÃ HỌC nhưng CHƯA gom vào phiếu thu nào (= đang nợ).
    Học viên đã tốt nghiệp không còn nợ: không nhắc, không vào danh sách tới kỳ thu. */
export function unpaidRecords(student: Student, records: AttRecord[]) {
  if (!isBillable(student)) return [];
  return records.filter((r) => r.studentId === student.id && r.present && !r.paid);
}

/** Số buổi đang nợ (đã học, chưa thu tiền). */
export function unpaidSessions(student: Student, records: AttRecord[]) {
  return unpaidRecords(student, records).length;
}

/** Tiến độ chu kỳ học phí — tính trên số buổi CHƯA thu. */
export function tuitionProgress(student: Student, records: AttRecord[]) {
  const cycle = student.cycle || 10;
  const unpaid = unpaidSessions(student, records);
  const due = unpaid >= cycle; // đủ/quá chu kỳ → đến kỳ thu
  const over = Math.max(0, unpaid - cycle); // học vượt chu kỳ mà chưa đóng
  const shown = Math.min(unpaid, cycle);
  return { cycle, unpaid, shown, remain: Math.max(0, cycle - unpaid), due, over };
}

export function dueStudents(students: Student[], records: AttRecord[]) {
  return students.filter((st) => unpaidSessions(st, records) >= (st.cycle || 10));
}

/** Thông tin chuyển khoản của trung tâm — đổi ở đây là đổi mọi tin nhắn. */
export const BANK_INFO = {
  bank: "MBBank",
  number: "0862554248",
  holder: "", // để trống thì không hiện dòng chủ tài khoản
};

const dmyD = (iso: string) => iso.slice(8, 10) + "/" + iso.slice(5, 7) + "/" + iso.slice(0, 4);

/**
 * Soạn tin nhắn HỌC PHÍ gửi Zalo: liệt kê đầy đủ từng buổi đã học chưa đóng
 * (tên lớp + ngày) kèm tổng số buổi và số tiền.
 */
export function buildTuitionMessage(
  student: Student,
  records: AttRecord[],
  sessions: Session[],
  vi = true
): string {
  const BR = String.fromCharCode(10);
  const list = unpaidRecords(student, records)
    .slice()
    .sort((a, b) => a.date.localeCompare(b.date));
  const nameOf = (sid: number) =>
    sessions.find((s) => s.id === sid)?.n || (vi ? "Buổi học" : "Session");
  const amt = parseAmt(student.fee);
  const feeText = amt > 0 ? fmtAmt(amt) : student.fee || (vi ? "liên hệ Thầy" : "contact");
  const cycle = student.cycle || 10;
  const out: string[] = [];

  if (vi) {
    out.push("💙 AIhoclaptrinh · PHIẾU BÁO HỌC PHÍ");
    out.push("");
    out.push("Chào em " + student.name + ",");
    out.push("");
    out.push(
      "Cảm ơn em đã chăm chỉ đồng hành cùng lớp thời gian qua. Em đã hoàn thành " +
        list.length +
        " buổi học" +
        (list.length > 1 ? " (" + dmyD(list[0].date) + " → " + dmyD(list[list.length - 1].date) + ")" : "") +
        ":"
    );
    out.push("");
    list.forEach((r, i) => out.push("   " + (i + 1) + ". " + nameOf(r.sessionId) + " · " + dmyD(r.date)));
    out.push("");
    out.push("💵 Học phí kỳ tiếp theo (" + cycle + " buổi): " + feeText);
    out.push("");
    out.push("🏦 Thông tin chuyển khoản:");
    out.push("   • Ngân hàng: " + BANK_INFO.bank);
    out.push("   • Số tài khoản: " + BANK_INFO.number);
    if (BANK_INFO.holder) out.push("   • Chủ tài khoản: " + BANK_INFO.holder);
    out.push("   • Nội dung: HP " + student.name);
    out.push("");
    out.push(
      "Em sắp xếp đóng học phí trước buổi học kế tiếp giúp Thầy nha, để Thầy chuẩn bị tài liệu và giữ chỗ cho em. Có gì chưa tiện em cứ nhắn Thầy trao đổi thoải mái."
    );
    out.push("");
    out.push("Chúc em học thật tốt! 🌟");
    return out.join(BR);
  }

  out.push("💙 AIhoclaptrinh · TUITION NOTICE");
  out.push("");
  out.push("Hi " + student.name + ",");
  out.push("");
  out.push("Thank you for your dedication. You have completed " + list.length + " session(s):");
  out.push("");
  list.forEach((r, i) => out.push("   " + (i + 1) + ". " + nameOf(r.sessionId) + " · " + dmyD(r.date)));
  out.push("");
  out.push("💵 Tuition for the next " + cycle + " sessions: " + feeText);
  out.push("");
  out.push("🏦 Bank transfer:");
  out.push("   • Bank: " + BANK_INFO.bank);
  out.push("   • Account: " + BANK_INFO.number);
  out.push("   • Note: HP " + student.name);
  out.push("");
  out.push("Please arrange the payment before your next class so we can reserve your seat and prepare the materials.");
  out.push("");
  out.push("Happy learning! 🌟");
  return out.join(BR);
}

export interface FlatPayment {
  id: number;
  date: string;
  sessions: number;
  amount: string;
  student: string;
}

export function allPayments(students: Student[]): FlatPayment[] {
  const out: FlatPayment[] = [];
  students.forEach((st) =>
    (st.payments || []).forEach((p) => out.push({ ...p, student: st.name }))
  );
  return out;
}

export function revenueTotals(students: Student[], nowMonth = "07/2026") {
  let revAll = 0, revMonth = 0, revCount = 0, revMonthCount = 0;
  allPayments(students).forEach((p) => {
    const amt = parseAmt(p.amount);
    revAll += amt;
    revCount++;
    if (String(p.date).slice(3) === nowMonth) {
      revMonth += amt;
      revMonthCount++;
    }
  });
  return { revAll, revMonth, revCount, revMonthCount };
}

export function recentPayments(students: Student[], max = 6) {
  return allPayments(students)
    .sort((a, b) => parseDMY(b.date) - parseDMY(a.date))
    .slice(0, max);
}

/** Revenue attributed to courses via each student's enrolled schedule sessions. */
export function revenueByCourse(students: Student[], sessions: Session[]) {
  const map: Record<string, number> = {};
  students.forEach((st) => {
    const total = (st.payments || []).reduce((a, p) => a + parseAmt(p.amount), 0);
    if (!total) return;
    const cs = Array.from(
      new Set(sessions.filter((r) => (r.studentIds || []).includes(st.id)).map((r) => r.n))
    );
    if (!cs.length) {
      map["(Khác)"] = (map["(Khác)"] || 0) + total;
      return;
    }
    const share = total / cs.length;
    cs.forEach((cn) => {
      map[cn] = (map[cn] || 0) + share;
    });
  });
  return Object.keys(map)
    .map((k) => ({ name: k, amount: Math.round(map[k]) }))
    .sort((a, b) => b.amount - a.amount);
}

/** Tổng lượt điểm danh (footer lịch). */
export function attendanceTally(records: AttRecord[]) {
  return { marks: records.length, present: records.filter((r) => r.present).length };
}

/** Số lượt có mặt của 1 buổi vào 1 ngày cụ thể (badge trên lưới). */
export function sessionDayPresent(sessionId: number, date: string, records: AttRecord[]) {
  return records.filter((r) => r.sessionId === sessionId && r.date === date && r.present).length;
}

/** Lịch sử điểm danh của 1 học viên (mới nhất trước). */
export function studentHistory(student: Student, records: AttRecord[]) {
  return records
    .filter((r) => r.studentId === student.id)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));
}

/** Các ca học trong ngày, theo thứ tự giờ. "Ca N" trên màn hình là vị trí trong danh sách này;
    buổi học lưu giờ dạng chữ ("09:00–10:30") chứ không lưu số ca, nên thêm ca vào giữa không làm
    lệch buổi nào. 10:30–12:00 và 18:00–19:30 thêm ngày 22/11/2026 (anh Nghĩa dặn: 8 ca). */
export const CA_SLOTS = [
  "07:30–09:00",
  "09:00–10:30",
  "10:30–12:00",
  "14:30–16:00",
  "16:00–17:30",
  "18:00–19:30",
  "19:30–21:00",
  "21:00–22:30",
];

export function slotTimes(sessions: Session[]) {
  return CA_SLOTS.concat(sessions.map((b) => b.t).filter((x) => !CA_SLOTS.includes(x)));
}

/* ---------------- Lộ trình từng môn ----------------
   Buổi học (Session) gắn với khoá học qua TÊN (form xếp lịch chọn tên khoá).
   students.progress[idKhoá] = bài đã học tới; attendance_records.lesson = buổi đó dạy bài mấy. */

const norm = (s: string) => s.trim().toLowerCase();

/** Khoá học của một buổi trong thời khoá biểu (khớp theo tên). */
export function courseForSession(s: Session, courses: Course[]) {
  return courses.find((c) => norm(c.name) === norm(s.n));
}

/** Số bài của khoá: theo danh sách bài, chưa có thì theo số buổi của khoá. */
export function lessonCount(c: Course) {
  return c.lessons?.length || c.totalSessions || 0;
}

/** Tên bài thứ n (1 = bài đầu); khoá chưa nhập tên bài thì rỗng. */
export function lessonTitle(c: Course, n: number) {
  return (n >= 1 && c.lessons?.[n - 1]) || "";
}

/** Bài học viên đã học tới trong khoá (0 = chưa học bài nào). */
export function lessonReached(st: Student, c: Course) {
  return st.progress?.[String(c.id)] || 0;
}

/** Các khoá học viên đang theo: có trong lịch, hoặc đã có tiến độ (vd đã tốt nghiệp, lịch đã xoá). */
export function studentCourses(st: Student, sessions: Session[], courses: Course[]) {
  const ids = new Set<number>();
  sessions
    .filter((s) => (s.studentIds || []).includes(st.id))
    .forEach((s) => {
      const c = courseForSession(s, courses);
      if (c) ids.add(c.id);
    });
  Object.keys(st.progress || {}).forEach((k) => {
    if ((st.progress?.[k] || 0) > 0 && courses.some((c) => c.id === Number(k))) ids.add(Number(k));
  });
  return courses.filter((c) => ids.has(c.id));
}

/** Bài bị lỡ: hôm dạy bài đó học viên vắng, và chưa có buổi nào có mặt học lại bài đó. */
export function missedLessons(st: Student, c: Course, sessions: Session[], records: AttRecord[]) {
  const ids = new Set(sessions.filter((s) => norm(s.n) === norm(c.name)).map((s) => s.id));
  const mine = records.filter((r) => r.studentId === st.id && ids.has(r.sessionId) && r.lesson);
  const learned = new Set(mine.filter((r) => r.present).map((r) => r.lesson));
  const missed = new Set<number>();
  mine.forEach((r) => {
    if (!r.present && r.lesson && !learned.has(r.lesson)) missed.add(r.lesson);
  });
  return [...missed].sort((a, b) => a - b);
}

/** Gợi ý bài cho một buổi: bài sau bài xa nhất mà các bạn trong buổi đã học (không vượt số bài). */
export function suggestLesson(s: Session, courses: Course[], students: Student[]) {
  const c = courseForSession(s, courses);
  if (!c) return null;
  const total = lessonCount(c);
  if (!total) return null;
  const reached = Math.max(
    0,
    ...students.filter((st) => (s.studentIds || []).includes(st.id)).map((st) => lessonReached(st, c))
  );
  return Math.min(reached + 1, total);
}
