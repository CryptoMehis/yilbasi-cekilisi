import type { Metadata } from "next";
import { YonetimPaneli } from "@/components/YonetimPaneli";
import { aktifDil } from "@/lib/dil-sunucu";
import { sozluk } from "@/lib/metinler";

export async function generateMetadata(): Promise<Metadata> {
  const m = sozluk(await aktifDil());
  return { title: m.sayfaBasligi.yonetim, robots: { index: false, follow: false } };
}

export default async function YonetimSayfasi({ params }: PageProps<"/yonet/[cekilisId]">) {
  const { cekilisId } = await params;
  return <YonetimPaneli cekilisId={cekilisId} />;
}
