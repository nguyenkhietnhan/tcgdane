import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Suspense } from "react";
import { Analytics } from "@/components/analytics/Analytics";
import { Footer } from "@/components/shell/Footer";
import shell from "@/components/shell/shell.module.css";
import { SideNav } from "@/components/shell/SideNav";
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
        {/* The address of a dynamic page is request data. */}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
        <div className={shell.shell}>
          <SideNav />
          <div className={shell.surface}>
            <TopBar />
            <div className={shell.content}>{children}</div>
            <Footer />
          </div>
        </div>
      </body>
    </html>
  );
}
