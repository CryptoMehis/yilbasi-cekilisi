import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Caveat } from "next/font/google";
import Link from "next/link";
import { DilDugmesi } from "@/components/DilDugmesi";
import { DilSaglayici } from "@/components/DilSaglayici";
import { Kutlama } from "@/components/Kutlama";
import { ReklamAlanlari } from "@/components/ReklamAlanlari";
import { aktifDil } from "@/lib/dil-sunucu";
import { sozluk } from "@/lib/metinler";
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

export async function generateMetadata(): Promise<Metadata> {
  const m = sozluk(await aktifDil());
  return { title: { default: m.siteAdi, template: `%s – ${m.siteAdi}` }, description: m.siteAciklama };
}

export const viewport: Viewport = {
  themeColor: "#14402e",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const dil = await aktifDil();
  const m = sozluk(dil);
  return (
    <html lang={dil} className={`${bricolage.variable} ${caveat.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <DilSaglayici dil={dil}>
          <header className="mx-auto flex w-full max-w-[560px] justify-end px-4 pt-4">
            <DilDugmesi />
          </header>
          <Kutlama />
          <ReklamAlanlari m={m} yer="yanlar" />
          <main className="mx-auto w-full max-w-[560px] flex-1 px-4 py-8 sm:py-12">{children}</main>
          <ReklamAlanlari m={m} yer="alt" />
          <footer className="mx-auto flex w-full max-w-[560px] flex-wrap gap-x-5 gap-y-1 px-4 pb-8 text-sm text-kagit/60">
            <Link className="underline" href="/kosullar">
              {m.kosullarLinki}
            </Link>
            <a className="underline" href="https://github.com/CryptoMehis/yilbasi-cekilisi">
              {m.kaynakKodu}
            </a>
          </footer>
        </DilSaglayici>
      </body>
    </html>
  );
}
