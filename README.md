# MATHVERSE AI — Nền tảng Ôn tập & Luyện thi Toán 12 ứng dụng Trí tuệ nhân tạo

Sản phẩm tham gia **Hội thi STEM: Sáng tạo cùng AI**, xây dựng dành cho học sinh lớp 12 và giáo viên Toán THPT theo Chương trình GDPT 2018.

## Các phân hệ chính

1. **Trang chủ – Dashboard (`/`)**: Đếm ngược ngày thi THPT tùy chỉnh, tiến độ ôn tập thực tế, điểm trung bình, số câu đã hoàn thành, chuỗi ngày học liên tiếp, biểu đồ năng lực theo 6 chuyên đề, gợi ý học hôm nay và danh sách nhiệm vụ.
2. **Thư viện kiến thức Toán 12 (`/thu-vien`)**: Đầy đủ 6 chuyên đề (A–F) với tóm tắt lý thuyết, định nghĩa, công thức KaTeX, sơ đồ tư duy, các dạng bài + ví dụ giải chi tiết, bài tập tự luyện, lỗi sai thường gặp và mẹo giải nhanh.
3. **AI Math Tutor (`/gia-su`)**: Hỗ trợ nhập văn bản + tải ảnh đề bài (Gemini Vision), **Chế độ Gợi ý thông minh 4 cấp độ** (không làm bài thay), tạo bài tập tương tự, cách giải khác, kiểm tra lại kết quả và biến câu sai thành bài học. API Key bảo mật tuyệt đối ở phía server.
4. **Luyện tập thông minh (`/luyen-tap`)**: Lọc theo chuyên đề, mức độ (NB/TH/VD/VDC), dạng câu hỏi (Trắc nghiệm 4 lựa chọn, Đúng/Sai, Trả lời ngắn), tự động chấm điểm và lưu lịch sử.
5. **Thi thử tốt nghiệp THPT (`/thi-thu`)**: Mô phỏng phòng thi 90 phút theo cấu trúc từ năm 2025 (12 Trắc nghiệm + 4 Đúng/Sai + 6 Trả lời ngắn = 22 câu), bảng điều hướng, đánh dấu xem lại, tự động lưu bài làm dở và sinh đề ngẫu nhiên.
6. **AI Phân tích năng lực (`/phan-tich`)**: Tính toán 100% từ dữ liệu thực tế (chuyên đề mạnh/yếu, dạng hay sai, thời gian TB/câu, biểu đồ tiến bộ, lộ trình cá nhân hóa và báo cáo AI chuyên sâu).
7. **Chế độ Thử thách Toán học (`/thu-thach`)**: Thử thách 10 câu mỗi ngày, Vòng quay câu hỏi, Thử thách tốc độ 60s, Đấu trường sinh tồn, XP, Huy hiệu và Bảng xếp hạng thực tế.
8. **Kho công thức Toán 12 (`/cong-thuc`)**: Tra cứu nhanh bằng từ khóa/chuyên đề, hiển thị KaTeX sắc nét và sao chép LaTeX.
9. **Quản lý tài khoản & Giáo viên (`/tai-khoan`)**: Đăng ký/đăng nhập, lưu câu yêu thích, lịch sử làm bài và giao diện Giáo viên để bổ sung câu hỏi vào ngân hàng.

## Hướng dẫn chạy cục bộ

```bash
# 1. Cài đặt thư viện
npm install

# 2. Tạo file biến môi trường từ mẫu
cp .env.example .env.local
# Mở .env.local và điền GEMINI_API_KEY=... (không đặt NEXT_PUBLIC_ để giữ bí mật)

# 3. Kiểm định tính chính xác dữ liệu & hệ thống chấm điểm
npm run check

# 4. Chạy môi trường phát triển
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

> **Lưu ý:** Nếu chưa cấu hình `GEMINI_API_KEY`, AI Math Tutor và AI Phân tích năng lực vẫn hoạt động ở **Chế độ trợ lý cục bộ** (dựa trên thư viện đã kiểm định) và hiển thị thông báo rõ ràng.

## Triển khai lên Vercel

1. Đẩy mã nguồn lên GitHub.
2. Đăng nhập [Vercel](https://vercel.com), chọn **Add New Project** → chọn repository `mathverse-ai`.
3. Trong mục **Environment Variables**, thêm:
   - `GEMINI_API_KEY`: khóa API Gemini của bạn.
   - `GEMINI_MODEL`: `gemini-2.5-flash` (tùy chọn).
4. Nhấn **Deploy**.

## Cơ sở dữ liệu Supabase (Tùy chọn cho bản triển khai trường học)

File `supabase/schema.sql` cung cấp đầy đủ lược đồ PostgreSQL gồm 8 bảng (`users`, `topics`, `lessons`, `questions`, `exams`, `results`, `study_progress`, `ai_interactions`) kèm chính sách bảo mật RLS.
