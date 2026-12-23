import type { Metadata } from "next";
import { Instrument_Serif, Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CustomCursor } from "@/components/ui/CustomCursor";
import { SmoothScrollProvider } from "@/components/ui/SmoothScrollProvider";
import { BackToTopButton } from "@/components/ui/BackToTopButton";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument",
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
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

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${instrumentSerif.variable} ${inter.variable} h-full`}
    >
      <body className="flex min-h-full flex-col bg-[#F5F3ED] text-[#181A1C] antialiased selection:bg-[#192B45] selection:text-[#F5F3ED]">
        <SmoothScrollProvider>
          <CustomCursor />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BackToTopButton />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
