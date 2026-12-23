import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Footer } from "@/components/shell/Footer";
import { TopBar } from "@/components/shell/TopBar";
import { SITE_DESCRIPTION, SITE_TITLE } from "@/lib/site";
import "./globals.css";

// Served by the app itself; "vietnamese" has the dong sign.
const inter = Inter({ subsets: ["latin", "latin-ext", "vietnamese"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <TopBar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
