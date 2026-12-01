import type { Metadata } from "next";
import { YonetimPaneli } from "@/components/YonetimPaneli";

export const metadata: Metadata = {
  title: "Çekiliş yönetimi",
  robots: { index: false, follow: false },
};

export default async function YonetimSayfasi({ params }: PageProps<"/yonet/[cekilisId]">) {
  const { cekilisId } = await params;
  return <YonetimPaneli cekilisId={cekilisId} />;
}
