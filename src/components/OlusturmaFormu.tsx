"use client";

import { useRef, useState } from "react";
import { SINIR, type HataKodu } from "@/lib/dogrulama";
import { postJson, yonetimLinki } from "@/lib/istemci";
import { HATA_METNI } from "@/lib/metinler";

type Satir = { id: number; ad: string };
type Cift = { a: number; b: number };

let sayac = 0;
const yeniSatir = (ad = ""): Satir => ({ id: ++sayac, ad });

export function OlusturmaFormu() {
  const [baslik, setBaslik] = useState("");
  const [satirlar, setSatirlar] = useState<Satir[]>(() => [yeniSatir(), yeniSatir(), yeniSatir()]);
  const [ciftler, setCiftler] = useState<Cift[]>([]);
  const [secA, setSecA] = useState<number | "">("");
  const [secB, setSecB] = useState<number | "">("");
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const gonderimKilidi = useRef(false);
  const odakla = useRef<number | null>(null);

  const dolu = satirlar.filter((s) => s.ad.trim() !== "");
  const adi = (id: number) => satirlar.find((s) => s.id === id)?.ad.trim() ?? "";

  function satirEkle(sonra?: number) {
    const s = yeniSatir();
    odakla.current = s.id;
    setSatirlar((x) => {
      if (sonra === undefined) return [...x, s];
      const i = x.findIndex((y) => y.id === sonra);
      return [...x.slice(0, i + 1), s, ...x.slice(i + 1)];
    });
  }

  function satirSil(id: number) {
    setSatirlar((x) => x.filter((s) => s.id !== id));
    setCiftler((x) => x.filter((c) => c.a !== id && c.b !== id));
  }

  function ciftEkle() {
    if (secA === "" || secB === "" || secA === secB) return;
    const var_ = ciftler.some((c) => (c.a === secA && c.b === secB) || (c.a === secB && c.b === secA));
    if (!var_) setCiftler((x) => [...x, { a: secA, b: secB }]);
    setSecA("");
    setSecB("");
  }

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    if (gonderimKilidi.current) return;
    gonderimKilidi.current = true;
    setGonderiliyor(true);
    setHata(null);

    const kullanilan = satirlar.filter((s) => s.ad.trim() !== "");
    const indeks = new Map(kullanilan.map((s, i) => [s.id, i]));
    const yasaklar = ciftler
      .filter((c) => indeks.has(c.a) && indeks.has(c.b))
      .map((c) => [indeks.get(c.a)!, indeks.get(c.b)!]);

    try {
      const { veri } = await postJson<{ cekilisId?: string; yonetimAnahtari?: string; hata?: HataKodu | "imkansiz" | "sinir" }>(
        "/api/cekilis",
        { baslik, isimler: kullanilan.map((s) => s.ad), yasaklar },
      );
      if (veri.cekilisId && veri.yonetimAnahtari) {
        location.assign(yonetimLinki(veri.cekilisId, veri.yonetimAnahtari));
        return;
      }
      setHata(HATA_METNI[veri.hata ?? "bicim"] ?? HATA_METNI.bicim);
    } catch {
      setHata(HATA_METNI.ag);
    }
    gonderimKilidi.current = false;
    setGonderiliyor(false);
  }

  return (
    <form onSubmit={gonder} className="space-y-10">
      <label className="block">
        <span className="block text-sm text-kagit/80">Çekilişin adı (isteğe bağlı)</span>
        <input
          value={baslik}
          onChange={(e) => setBaslik(e.target.value)}
          maxLength={SINIR.baslikUzunluk}
          placeholder="Okul arkadaşları 2026"
          className="mt-2 w-full rounded-sm border border-kagit/30 bg-transparent px-3 py-2 text-lg placeholder:text-kagit/40"
        />
      </label>

      <fieldset>
        <legend className="text-xl font-bold">Kimler var?</legend>
        <p className="mt-1 text-sm text-kagit/70">Her satıra bir kişi. Enter yeni satır açar.</p>
        <ul className="mt-4 space-y-2">
          {satirlar.map((s, i) => (
            <li key={s.id} className="serit flex items-center gap-2 px-3 py-1">
              <input
                ref={(el) => {
                  if (el && odakla.current === s.id) {
                    el.focus();
                    odakla.current = null;
                  }
                }}
                value={s.ad}
                maxLength={SINIR.isimUzunluk}
                aria-label={`${i + 1}. kişinin adı`}
                placeholder={`${i + 1}. kişi`}
                onChange={(e) => setSatirlar((x) => x.map((y) => (y.id === s.id ? { ...y, ad: e.target.value } : y)))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (satirlar.length < SINIR.enCokKisi) satirEkle(s.id);
                  }
                }}
                className="w-full bg-transparent py-1 text-lg placeholder:text-murekkep/35 focus:outline-none"
              />
              {satirlar.length > SINIR.enAzKisi && (
                <button
                  type="button"
                  onClick={() => satirSil(s.id)}
                  aria-label={`${s.ad || `${i + 1}. kişi`} satırını sil`}
                  className="shrink-0 px-2 text-2xl leading-none text-murekkep/50 hover:text-nar"
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
        {satirlar.length < SINIR.enCokKisi && (
          <button type="button" onClick={() => satirEkle()} className="dugme-ince mt-4">
            Kişi ekle
          </button>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-xl font-bold">Birbirine çıkmasın</legend>
        <p className="mt-1 text-sm text-kagit/70">
          Sevgililer, kardeşler… Seçtiğin iki kişi iki yönde de birbirine çıkmaz.
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {[
            { deger: secA, ayarla: setSecA, etiket: "Birinci kişi" },
            { deger: secB, ayarla: setSecB, etiket: "İkinci kişi" },
          ].map(({ deger, ayarla, etiket }, i) => (
            <select
              key={etiket}
              aria-label={etiket}
              value={deger}
              onChange={(e) => ayarla(e.target.value === "" ? "" : Number(e.target.value))}
              className="min-w-0 flex-1 rounded-sm border border-kagit/30 bg-nar-koyu px-2 py-2"
            >
              <option value="">{i === 0 ? "Kişi seç" : "ile"}</option>
              {dolu.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.ad.trim()}
                </option>
              ))}
            </select>
          ))}
          <button
            type="button"
            onClick={ciftEkle}
            disabled={secA === "" || secB === "" || secA === secB}
            className="dugme-ince disabled:opacity-40"
          >
            Ekle
          </button>
        </div>
        {ciftler.length > 0 && (
          <ul className="mt-4 space-y-1">
            {ciftler.map((c) => (
              <li key={`${c.a}-${c.b}`} className="flex items-center justify-between gap-2 border-b border-kagit/15 py-1">
                <span>
                  {adi(c.a) || "?"} ve {adi(c.b) || "?"}
                </span>
                <button
                  type="button"
                  onClick={() => setCiftler((x) => x.filter((y) => y !== c))}
                  className="text-sm text-kagit/70 underline"
                >
                  Kaldır
                </button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      {hata && (
        <p role="alert" className="rounded-sm border-l-4 border-altin bg-nar-koyu px-4 py-3">
          {hata}
        </p>
      )}

      <div>
        <button type="submit" disabled={gonderiliyor} className="dugme text-lg">
          {gonderiliyor ? "Çekiliyor…" : "Çekilişi yap"}
        </button>
        <p className="mt-3 text-sm text-kagit/70">
          Sonra her kişiye özel bir link alacaksın. Kimin kime çıktığını sen de göremezsin.
        </p>
      </div>
    </form>
  );
}
