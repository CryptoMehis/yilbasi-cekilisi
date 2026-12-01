"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { hashOku, kisiLinki, postJson } from "@/lib/istemci";
import { HATA_METNI, METIN, tarihYaz } from "@/lib/metinler";
import type { YonetimGorunumu } from "@/lib/servis";

type Durum =
  | { tur: "yukleniyor" }
  | { tur: "hata"; metin: string }
  | { tur: "hazir"; veri: YonetimGorunumu; anahtar: string };

export function YonetimPaneli({ cekilisId }: { cekilisId: string }) {
  const router = useRouter();
  const [durum, setDurum] = useState<Durum>({ tur: "yukleniyor" });
  const [kopyalanan, setKopyalanan] = useState<string | null>(null);
  const [paylasilabilir, setPaylasilabilir] = useState(false);

  const yukle = useCallback(async () => {
    const anahtar = hashOku();
    if (!anahtar) {
      setDurum({ tur: "hata", metin: METIN.yonetimBulunamadi });
      return;
    }
    try {
      const { durumKodu, veri } = await postJson<YonetimGorunumu>("/api/yonet", {
        cekilisId,
        yonetimAnahtari: anahtar,
      });
      setDurum(
        durumKodu === 200 ? { tur: "hazir", veri, anahtar } : { tur: "hata", metin: METIN.yonetimBulunamadi },
      );
    } catch {
      setDurum({ tur: "hata", metin: HATA_METNI.ag });
    }
  }, [cekilisId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- navigator yalnız istemcide var
    setPaylasilabilir(typeof navigator !== "undefined" && typeof navigator.share === "function");
    void yukle();
  }, [yukle]);

  async function kopyala(metin: string, etiket: string) {
    await navigator.clipboard.writeText(metin);
    setKopyalanan(etiket);
    setTimeout(() => setKopyalanan((x) => (x === etiket ? null : x)), 2000);
  }

  async function sil(anahtar: string) {
    if (!confirm("Çekiliş silinsin mi? Tüm linkler çalışmaz hale gelir ve bu geri alınamaz.")) return;
    const { durumKodu } = await postJson("/api/yonet/sil", { cekilisId, yonetimAnahtari: anahtar });
    if (durumKodu === 200) router.push("/");
  }

  if (durum.tur === "yukleniyor") return <p className="text-kagit/70">Yükleniyor…</p>;
  if (durum.tur === "hata") {
    return (
      <div className="space-y-6">
        <p role="alert" className="text-lg">
          {durum.metin}
        </p>
        <Link href="/" className="dugme inline-block">
          Yeni çekiliş yap
        </Link>
      </div>
    );
  }

  const { veri, anahtar } = durum;
  const acilan = veri.katilimcilar.filter((k) => k.acilis).length;
  const tumLinkler = veri.katilimcilar.map((k) => `${k.ad}: ${kisiLinki(k.id, k.anahtar)}`).join("\n");

  return (
    <div className="space-y-10">
      <header>
        <h1 className="text-4xl font-extrabold tracking-tight">{veri.baslik || "Çekiliş hazır"}</h1>
        <p className="mt-3 text-lg text-kagit/85">
          Herkese kendi linkini gönder. {veri.katilimcilar.length} kişiden {acilan} kişi linkini açtı.
        </p>
      </header>

      <p className="rounded-sm border-l-4 border-altin bg-cam-koyu px-4 py-3">
        <strong className="font-bold">{METIN.yonetimUyarisi}</strong> Bu sayfanın adresini yer imlerine ekle ya da
        kendine gönder. Linkler kişiye özeldir; başkasının linkini açma, açılış kaydedilir.
      </p>

      <ul className="space-y-3">
        {veri.katilimcilar.map((k) => {
          const link = kisiLinki(k.id, k.anahtar);
          return (
            <li key={k.id} className="serit px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-lg font-bold">{k.ad}</span>
                <span className={k.acilis ? "text-sm text-cam" : "text-sm text-murekkep/60"}>
                  {k.acilis ? `Açtı, ${tarihYaz(k.acilis)}` : "Henüz açmadı"}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => kopyala(link, k.id)}
                  className="rounded-full bg-nar px-3 py-1.5 text-sm font-semibold text-kagit"
                >
                  {kopyalanan === k.id ? "Kopyalandı" : "Linki kopyala"}
                </button>
                {paylasilabilir && (
                  <button
                    type="button"
                    onClick={() => navigator.share({ text: `${k.ad}, yılbaşı çekilişi linkin: ${link}` }).catch(() => {})}
                    className="rounded-full border border-nar/40 px-3 py-1.5 text-sm font-semibold text-nar"
                  >
                    Paylaş
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => kopyala(tumLinkler, "hepsi")} className="dugme">
          {kopyalanan === "hepsi" ? "Kopyalandı" : "Tüm linkleri kopyala"}
        </button>
        <button type="button" onClick={() => void yukle()} className="dugme-ince">
          Durumu yenile
        </button>
      </div>

      <section className="border-t border-kagit/15 pt-6">
        <button type="button" onClick={() => sil(anahtar)} className="text-sm text-kagit/70 underline">
          Çekilişi sil
        </button>
      </section>
    </div>
  );
}
