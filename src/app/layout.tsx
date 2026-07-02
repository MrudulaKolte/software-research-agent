import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Software Research Agent",
  description: "Interactive enterprise software research with web search",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
