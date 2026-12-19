# SQL Daily Learning Platform

Nền tảng học SQL cá nhân chạy hoàn toàn trên **Localhost**, tập trung vào phương pháp học hằng ngày (**2 kiến thức mới + 2 bài thực hành mỗi ngày**), hệ thống **Streak**, **Chấm điểm SQLite thực tế**, và **Spaced Repetition (lặp lại ngắt quãng)**.

## Yêu cầu hệ thống

- **Node.js >= 22.13** (khuyến nghị **Node.js 24**, sử dụng `node:sqlite` tích hợp sẵn — không cần cài đặt native build).
- **npm >= 10**.
- Không cần kết nối Internet sau khi đã cài đặt dependencies.

## Cấu trúc thư mục

```text
SQL-learn/
├── frontend/          # Giao diện React + TypeScript + Vite + Tailwind + CodeMirror + Recharts
├── backend/           # REST API Express + TypeScript + SQLite + Sandbox chấm điểm
├── database/          # schema.sql, sandbox-schema.sql và app.sqlite (tự động tạo)
├── seed/              # Dữ liệu mẫu công ty, 18 chủ đề, 36 bài học, 83 câu hỏi SQL
└── docs/              # Tài liệu kiến trúc hệ thống
```

## Hướng dẫn cài đặt & khởi chạy

### 1. Cài đặt dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 2. Khởi tạo dữ liệu (tùy chọn — backend cũng tự seed nếu chưa có DB)

```bash
npm run seed
```

### 3. Chạy chế độ phát triển (Development)

```bash
npm run dev
```

Hoặc chạy riêng 2 terminal:

```bash
# Terminal 1 - Backend (http://localhost:3001)
npm run dev:backend

# Terminal 2 - Frontend (http://localhost:5173)
npm run dev:frontend
```

Mở trình duyệt tại: **http://localhost:5173**

### 4. Chạy bản Production trên một cổng duy nhất (http://localhost:3001)

```bash
npm run build
npm run start
```

Sau đó mở trình duyệt tại **http://localhost:3001**.

## Chức năng chính

1. **Dashboard**: 6 chỉ số KPI (Current Streak, Longest Streak, Total Study Days, Total Questions, Accuracy, Mastered Topics), tiến độ hôm nay, Study Activity Heatmap, biểu đồ Weekly Performance 7 ngày và tiến độ thành thạo 18 chủ đề.
2. **Học hôm nay**: 2 kiến thức SQL chi tiết (lý thuyết, cú pháp, ví dụ, giải thích từng thành phần, lỗi thường gặp, ứng dụng thực tế) + nút **Đã hiểu, tiếp tục**. Mở khóa 2 bài thực hành sau khi đọc xong cả 2 kiến thức.
3. **Kho kiến thức SQL**: 18 chủ đề, 36 bài học mở xem lại tự do bất cứ lúc nào (không khóa bài cũ).
4. **Luyện tập (Question Bank)**: Toàn bộ câu hỏi từ tài liệu gốc (nhãn xanh dương) và câu hỏi bổ sung nâng cao (`UNION`, `CASE WHEN`, `CTE`, `Window Functions`, `Index`, `Transactions`, `Database Design` — nhãn tím). Hỗ trợ tìm kiếm, lọc theo chủ đề, độ khó, nguồn và trạng thái.
5. **SQL Editor & Sandbox chấm điểm**: CodeMirror 6 có syntax highlighting (hỗ trợ cả cú pháp SQLite lẫn T-SQL như `TOP N`, `N'...'`, `YEAR()`, `MONTH()`, `DAY()`, `GETDATE()`). Chỉ cho phép `SELECT` an toàn.
6. **Ôn tập (Spaced Repetition)**: Phân loại 4 nhóm (Cần ôn tập hôm nay, Câu trả lời sai, Đúng nhưng chưa thành thạo, Đã thành thạo) với lịch ôn **1 → 3 → 7 → 14 → 30 ngày**. Không giới hạn số câu ôn mỗi ngày.
7. **Thống kê**: Phân bố 5 cấp độ năng lực, Heatmap 180 ngày, chi tiết từng chủ đề và lịch sử trả lời.
8. **Cài đặt**: Đổi tên hiển thị, chuyển đổi **Dark Mode / Light Mode**, sao lưu và khôi phục dữ liệu.

## Hướng dẫn Backup & Restore dữ liệu

### Cách 1: Trên giao diện web (Khuyến nghị)
1. Vào mục **Cài đặt** ở thanh bên trái.
2. **Backup**:
   - Nhấn **Xuất Backup JSON** để tải file sao lưu nhẹ (`sql-daily-backup-YYYY-MM-DD.json`), hoặc
   - Nhấn **Tải file SQLite (.sqlite)** để tải bản sao toàn bộ cơ sở dữ liệu.
3. **Restore**:
   - Nhấn **Khôi phục dữ liệu từ file JSON Backup** và chọn file `.json` đã xuất trước đó. Hệ thống khôi phục an toàn trong một transaction và tự động tính lại Mastery & Streak.

### Cách 2: Backup thủ công qua file
- Sao chép trực tiếp file `database/app.sqlite` sang thư mục lưu trữ khác (tốt nhất sau khi tắt server).

## Kiểm thử tự động (End-to-End)

```bash
npm run test:e2e
```

Bộ kiểm thử tự động xác minh:
- Tất cả câu hỏi SQL thực thi thành công trên Sandbox DB và trả về dữ liệu hợp lệ (không rỗng).
- Sandbox chặn triệt để các câu lệnh nguy hiểm (`DROP`, `DELETE`, `UPDATE`, `INSERT`, `PRAGMA`, multi-statement).
- Hai câu truy vấn SQL khác cách viết nhưng tương đương kết quả đều được chấm đúng (`TOP 5` vs `LIMIT 5`, alias khác nhau).
- Toàn bộ vòng đời học tập: hoàn thành 2 kiến thức → mở khóa thực hành → trả lời sai xếp lịch ôn ngày mai → trả lời đúng hoàn thành ngày học tăng Streak → bỏ lỡ 1 ngày reset Current Streak (giữ Longest Streak) → Backup & Restore JSON → dữ liệu tồn tại sau khi đóng và mở lại kết nối SQLite.
# LearnSQL
