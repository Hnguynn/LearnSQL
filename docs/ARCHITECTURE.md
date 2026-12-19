# Kiến trúc hệ thống — SQL Daily Learning Platform

## 1. Tổng quan

Ứng dụng chạy hoàn toàn trên **localhost** với kiến trúc tách biệt rõ ràng:

- **Frontend (`frontend/`)**: React 19 + TypeScript + Vite + Tailwind CSS v4 + CodeMirror 6 (SQL Editor) + Recharts (Biểu đồ).
- **Backend (`backend/`)**: Node.js 24 + Express 5 + TypeScript + `node:sqlite` (`DatabaseSync` tích hợp sẵn, không cần native build).
- **Database (`database/`)**:
  - `database/app.sqlite`: Lưu toàn bộ dữ liệu người dùng, chủ đề, bài học, câu hỏi, lịch sử trả lời, lịch ôn tập và thống kê.
  - `database/schema.sql`: Lược đồ 10 bảng với khóa ngoại (`PRAGMA foreign_keys = ON`) và index.
  - `database/sandbox-schema.sql`: Lược đồ CSDL công ty mẫu (7 bảng) dùng riêng trong bộ nhớ (`:memory:`) để chấm điểm SQL an toàn.
- **Seed (`seed/`)**:
  - `sandbox-data.sql`: Dữ liệu mẫu công ty tiếng Việt (24 nhân viên, 5 phòng ban, 4 địa điểm, 8 dự án, thân nhân, phân công).
  - `topics-lessons.ts`: 18 chủ đề SQL và 36 bài học chi tiết (2 bài/ngày × 18 ngày).
  - `questions-doc.ts`: Toàn bộ bài tập gốc từ tài liệu (`source = 'document'`).
  - `questions-extra.ts`: Câu hỏi hệ thống bổ sung cho các chủ đề nâng cao (`source = 'system'`).

## 2. Cơ chế Sandbox & Chấm điểm SQL

1. **Bảo mật SELECT-only**: `validateReadOnlySql()` chặn mọi câu lệnh không bắt đầu bằng `SELECT`/`WITH`, chặn nhiều câu lệnh ngăn cách bởi `;`, và chặn `INSERT/UPDATE/DELETE/DROP/ALTER/CREATE/PRAGMA/ATTACH/...`.
2. **Tương thích T-SQL & SQLite**:
   - Đăng ký hàm SQLite tùy biến: `YEAR()`, `MONTH()`, `DAY()`, `GETDATE()`, `LEN()`.
   - Tiền xử lý an toàn ngoài chuỗi ký tự: `N'...'` → `'...'` và `SELECT [DISTINCT] TOP N` → `SELECT [DISTINCT] ... LIMIT N`.
3. **So sánh tập kết quả thực tế**:
   - Chạy cả truy vấn của học viên và `solution_sql` trên hai sandbox độc lập trong RAM.
   - Bỏ qua khác biệt tên bí danh cột và thứ tự dòng khi đề không yêu cầu `ORDER BY`.
   - Kiểm tra chặt chẽ thứ tự dòng khi `requires_order = 1` và kiểm tra cú pháp bắt buộc (`required_patterns_json`) với bài nâng cao (`CTE`, `UNION`, `CASE WHEN`, `Window Functions`).

## 3. Spaced Repetition & Mastery

- Các mốc ôn tập sau khi trả lời đúng: **1 → 3 → 7 → 14 → 30 ngày**.
- Trả lời sai: đặt lại `repetition_stage = 0`, `ease_status = 'wrong'`, ưu tiên ôn lại vào ngày kế tiếp (`+1 ngày`), không tăng cấp độ thành thạo.
- 5 cấp độ thành thạo chủ đề: `Beginner`, `Learning`, `Developing`, `Proficient`, `Mastered`. Chỉ đọc lý thuyết tối đa đạt `Learning`, **không bao giờ** đạt `Mastered` nếu chưa thực hành và ôn tập.

## 4. Hệ thống Streak

- Chỉ tính hoàn thành ngày học khi cả **4 nhiệm vụ** đều hoàn thành (`lesson1_done`, `lesson2_done`, `question1_done`, `question2_done`).
- Bỏ lỡ 1 ngày (khoảng cách ngày gần nhất đến hôm nay > 1): `current_streak` reset về `0`, giữ nguyên `longest_streak`.
- Cột mốc khen thưởng: `7, 14, 30, 60, 100` ngày.
