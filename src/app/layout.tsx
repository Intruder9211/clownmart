import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "@/frontend/shared/styles/globals.scss";

export const metadata: Metadata = { title: { default: "ClownMart", template: "%s | ClownMart" } };

const body = Inter({ subsets: ["latin"], variable: "--font-body" });
const heading = Manrope({ subsets: ["latin"], variable: "--font-heading" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${body.variable} ${heading.variable}`}>{children}</body>
    </html>
  );
}
