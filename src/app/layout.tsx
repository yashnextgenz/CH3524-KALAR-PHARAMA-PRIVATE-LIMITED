import type { Metadata, Viewport } from "next";
import { Host_Grotesk, Newsreader } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { BackToTopButton } from "@/components/ui/BackToTopButton";

const host = Host_Grotesk({
  variable: "--font-host",
  subsets: ["latin"],
  display: "swap",
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  style: ["normal", "italic"],
  axes: ["opsz"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "KALAR PHARMA PRIVATE LIMITED — Better Healthcare. Built on Trust.",
    template: "%s — KALAR PHARMA PRIVATE LIMITED",
  },
  description:
    "KALAR PHARMA PRIVATE LIMITED connects quality-focused pharmaceutical solutions with the healthcare professionals and communities that depend on them.",
};

export const viewport: Viewport = { themeColor: "#0B1730" };

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${host.variable} ${newsreader.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-ivory text-ink antialiased selection:bg-cobalt selection:text-ivory">
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}`}</style>
        </noscript>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <SmoothScrollProvider>
          <Navbar />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <Footer />
          <BackToTopButton />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
