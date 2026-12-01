import type { Metadata } from "next";
import { KisiSayfasi } from "@/components/KisiSayfasi";

export const metadata: Metadata = {
  title: "Çekiliş sonucun",
  robots: { index: false, follow: false },
};

export default async function KisiLinkSayfasi({ params }: PageProps<"/k/[katilimciId]">) {
  const { katilimciId } = await params;
  return <KisiSayfasi katilimciId={katilimciId} />;
}
