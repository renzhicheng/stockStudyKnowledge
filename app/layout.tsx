import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "半导体视觉百科｜产业链一级总图",
    template: "%s｜半导体视觉百科",
  },
  description:
    "帮助初学者从主流程和跨环节支撑体系两个方向理解半导体产业链。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
