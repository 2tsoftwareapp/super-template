import "./globals.css";

import { Be_Vietnam_Pro } from "next/font/google";

import { Toaster } from "@lean/ui";
import { AdminNav } from "@/components/admin-nav";

const fontSans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vietnam",
});

export const metadata = { title: "Lean Admin" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontSans.variable}>
      <body className="flex min-h-screen flex-col bg-muted/40">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('theme')==='dark'||(!localStorage.getItem('theme')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
          }}
        />
        <AdminNav />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
