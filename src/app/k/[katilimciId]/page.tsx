import type { Metadata } from "next";
import { KisiSayfasi } from "@/components/KisiSayfasi";
import { aktifDil } from "@/lib/dil-sunucu";
import { sozluk } from "@/lib/metinler";

export async function generateMetadata(): Promise<Metadata> {
  const m = sozluk(await aktifDil());
  return { title: m.sayfaBasligi.kisi, robots: { index: false, follow: false } };
}

export default async function KisiLinkSayfasi({ params }: PageProps<"/k/[katilimciId]">) {
  const { katilimciId } = await params;
  return <KisiSayfasi katilimciId={katilimciId} />;
}
