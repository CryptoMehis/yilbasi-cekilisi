"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { hashOku, kisiLinki, postJson } from "@/lib/istemci";
import { butceYaz } from "@/lib/butce";
import { useDil } from "./DilSaglayici";
import type { YonetimGorunumu } from "@/lib/servis";

type Durum =
  | { tur: "yukleniyor" }
  | { tur: "hata"; metin: "ag" | "bulunamadi" }
  | { tur: "hazir"; veri: YonetimGorunumu; anahtar: string };

export function YonetimPaneli({ cekilisId }: { cekilisId: string }) {
  const router = useRouter();
  const { m, dil } = useDil();
  const [durum, setDurum] = useState<Durum>({ tur: "yukleniyor" });
  const [kopyalanan, setKopyalanan] = useState<string | null>(null);
  const [paylasilabilir, setPaylasilabilir] = useState(false);

  const yukle = useCallback(async () => {
    const anahtar = hashOku();
    if (!anahtar) {
      setDurum({ tur: "hata", metin: "bulunamadi" });
      return;
    }
    try {
      const { durumKodu, veri } = await postJson<YonetimGorunumu>("/api/yonet", {
        cekilisId,
        yonetimAnahtari: anahtar,
      });
      setDurum(
        durumKodu === 200 ? { tur: "hazir", veri, anahtar } : { tur: "hata", metin: "bulunamadi" },
      );
    } catch {
      setDurum({ tur: "hata", metin: "ag" });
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
    if (!confirm(m.panel.silOnay)) return;
    const { durumKodu } = await postJson("/api/yonet/sil", { cekilisId, yonetimAnahtari: anahtar });
    if (durumKodu === 200) router.push("/");
  }

  if (durum.tur === "yukleniyor") return <p className="text-kagit/70">{m.yukleniyor}</p>;
  if (durum.tur === "hata") {
    return (
      <div className="space-y-6">
        <p role="alert" className="text-lg">
          {durum.metin === "ag" ? m.hata.ag : m.panel.bulunamadi}
        </p>
        <Link href="/" className="dugme inline-block">
          {m.panel.yeniCekilis}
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
        <h1 className="text-4xl font-extrabold tracking-tight">{veri.baslik || m.panel.varsayilanBaslik}</h1>
        <p className="mt-3 text-lg text-kagit/85">
          {m.panel.ozet(veri.katilimcilar.length, acilan)}
        </p>
        {veri.butce && (
          <p className="mt-2 text-lg">
            {m.butceEtiket}: <strong className="font-bold text-altin">{butceYaz(veri.butce, dil)}</strong>
          </p>
        )}
      </header>

      <p className="rounded-sm border-l-4 border-altin bg-cam-koyu px-4 py-3">
        <strong className="font-bold">{m.panel.uyari}</strong> {m.panel.uyariDevam}
      </p>

      <ul className="space-y-3">
        {veri.katilimcilar.map((k) => {
          const link = kisiLinki(k.id, k.anahtar);
          return (
            <li key={k.id} className="serit px-4 py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <span className="text-lg font-bold">{k.ad}</span>
                <span className={k.acilis ? "text-sm text-cam" : "text-sm text-murekkep/60"}>
                  {k.acilis ? m.panel.acti(m.tarih(k.acilis)) : m.panel.acmadi}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => kopyala(link, k.id)}
                  className="rounded-full bg-nar px-3 py-1.5 text-sm font-semibold text-kagit"
                >
                  {kopyalanan === k.id ? m.panel.kopyalandi : m.panel.linkiKopyala}
                </button>
                {paylasilabilir && (
                  <button
                    type="button"
                    onClick={() => navigator.share({ text: m.panel.paylasMetni(k.ad, link) }).catch(() => {})}
                    className="rounded-full border border-nar/40 px-3 py-1.5 text-sm font-semibold text-nar"
                  >
                    {m.panel.paylas}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => kopyala(tumLinkler, "hepsi")} className="dugme">
          {kopyalanan === "hepsi" ? m.panel.kopyalandi : m.panel.tumLinkler}
        </button>
        <button type="button" onClick={() => void yukle()} className="dugme-ince">
          {m.panel.yenile}
        </button>
      </div>

      <section className="border-t border-kagit/15 pt-6">
        <button type="button" onClick={() => sil(anahtar)} className="text-sm text-kagit/70 underline">
          {m.panel.sil}
        </button>
      </section>
    </div>
  );
}
