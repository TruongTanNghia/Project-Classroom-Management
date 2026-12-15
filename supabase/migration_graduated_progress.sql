-- =============================================================
-- TỐT NGHIỆP + LỘ TRÌNH TỪNG MÔN (chạy 1 lần trong Supabase → SQL Editor → Run)
--
-- • students.status thêm giá trị 'Graduated' (hiển thị "Đã tốt nghiệp").
-- • courses.lessons   : danh sách tên bài của khoá, theo thứ tự.
--                       VD ["Môi trường & Python cơ bản", "Điều kiện, vòng lặp & hàm", ...]
-- • students.progress : mỗi khoá học viên đã học tới bài mấy.
--                       VD {"12": 5} = khoá id 12 đã học tới bài 5.
-- • attendance_records.lesson : buổi hôm đó dạy bài mấy (để biết ai vắng bài nào).
--
-- Chạy lại nhiều lần cũng không sao.
-- =============================================================

alter table students drop constraint if exists students_status_check;
alter table students
  add constraint students_status_check
  check (status in ('Active', 'At risk', 'Inactive', 'Graduated'));

alter table students
  add column if not exists progress jsonb not null default '{}'::jsonb;

alter table courses
  add column if not exists lessons jsonb not null default '[]'::jsonb;

alter table attendance_records
  add column if not exists lesson int;
