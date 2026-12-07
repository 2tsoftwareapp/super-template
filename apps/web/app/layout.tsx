import "./globals.css";

import type { Metadata } from "next";

import { Be_Vietnam_Pro } from "next/font/google";
import { headers } from "next/headers";

import { Toaster } from "@lean/ui/primitives/sonner";
import { TooltipProvider } from "@lean/ui/primitives/tooltip";
import { SiteHeader } from "@/components/site-header";

const fontSans = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-vietnam",
});

export const metadata: Metadata = {
  title: {
    default: "Super Template",
    template: "%s · Super Template",
  },
  description: "A lean full-stack starter with auth, files, jobs and notifications.",
  openGraph: {
    title: "Super Template",
    description: "A lean full-stack starter with auth, files, jobs and notifications.",
    type: "website",
    siteName: "Super Template",
  },
  twitter: {
    card: "summary",
    title: "Super Template",
    description: "A lean full-stack starter with auth, files, jobs and notifications.",
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  return (
    <html lang="en" className={fontSans.variable} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <script
          nonce={nonce}
          dangerouslySetInnerHTML={{
            __html:
              "try{if(localStorage.getItem('theme')==='dark'||(!localStorage.getItem('theme')&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}",
          }}
        />
        <SiteHeader />
        <TooltipProvider>{children}</TooltipProvider>
        <Toaster />
      </body>
    </html>
  );
}
