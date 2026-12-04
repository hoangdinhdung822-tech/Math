import type { Metadata } from "next";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "MATHVERSE AI — Nền tảng ôn thi Toán 12 ứng dụng Trí tuệ nhân tạo",
  description:
    "Website ôn tập và luyện thi tốt nghiệp THPT môn Toán lớp 12 tích hợp AI Gia sư 4 cấp độ gợi ý, ngân hàng câu hỏi chuẩn GDPT 2018, thi thử và phân tích năng lực cá nhân hóa.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark" suppressHydrationWarning>
      <body className="font-sans">
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}
