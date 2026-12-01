import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat } from "next/font/google";
import { METIN } from "@/lib/metinler";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
});

export const metadata: Metadata = {
  title: METIN.siteAdi,
  description: METIN.siteAciklama,
};

export const viewport: Viewport = {
  themeColor: "#14402e",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${bricolage.variable} ${caveat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <main className="mx-auto w-full max-w-[560px] flex-1 px-4 py-10 sm:py-16">{children}</main>
        <footer className="mx-auto w-full max-w-[560px] px-4 pb-8 text-sm text-kagit/60">
          <a className="underline" href="https://github.com/CryptoMehis/yilbasi-cekilisi">
            Kaynak kodu GitHub&apos;da
          </a>
        </footer>
      </body>
    </html>
  );
}
