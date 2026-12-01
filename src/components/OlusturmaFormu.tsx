"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { PARA_BIRIMLERI, SINIR, type HataKodu, type ParaBirimi } from "@/lib/dogrulama";
import { postJson, yonetimLinki } from "@/lib/istemci";
import { useDil } from "./DilSaglayici";

type Satir = { id: number; ad: string };
type Cift = { a: number; b: number };

let sayac = 0;
/** Boş alan bütçesiz demek; aksi halde tam sayı. */
const tutar = (s: string): number | null => (s.trim() === "" ? null : Number(s));
const yeniSatir = (ad = ""): Satir => ({ id: ++sayac, ad });

export function OlusturmaFormu() {
  const { m, dil } = useDil();
  const [baslik, setBaslik] = useState("");
  const [satirlar, setSatirlar] = useState<Satir[]>(() => [yeniSatir(), yeniSatir(), yeniSatir()]);
  const [ciftler, setCiftler] = useState<Cift[]>([]);
  const [secA, setSecA] = useState<number | "">("");
  const [secB, setSecB] = useState<number | "">("");
  const [butceAlt, setButceAlt] = useState("");
  const [butceUst, setButceUst] = useState("");
  const [para, setPara] = useState<ParaBirimi>(dil === "tr" ? "TRY" : "USD");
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
        {
          baslik,
          isimler: kullanilan.map((s) => s.ad),
          yasaklar,
          butce: { alt: tutar(butceAlt), ust: tutar(butceUst), para },
        },
      );
      if (veri.cekilisId && veri.yonetimAnahtari) {
        location.assign(yonetimLinki(veri.cekilisId, veri.yonetimAnahtari));
        return;
      }
      setHata(m.hata[veri.hata ?? "bicim"] ?? m.hata.bicim);
    } catch {
      setHata(m.hata.ag);
    }
    gonderimKilidi.current = false;
    setGonderiliyor(false);
  }

  return (
    <form onSubmit={gonder} className="space-y-10">
      <label className="block">
        <span className="block text-sm text-kagit/80">{m.form.cekilisAdi}</span>
        <input
          value={baslik}
          onChange={(e) => setBaslik(e.target.value)}
          maxLength={SINIR.baslikUzunluk}
          placeholder={m.form.cekilisAdiOrnek}
          className="mt-2 w-full rounded-sm border border-kagit/30 bg-transparent px-3 py-2 text-lg placeholder:text-kagit/40"
        />
      </label>

      <fieldset>
        <legend className="text-xl font-bold">{m.form.kimlerVar}</legend>
        <p className="mt-1 text-sm text-kagit/70">{m.form.kimlerVarAciklama}</p>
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
                aria-label={m.form.kisiAdi(i + 1)}
                placeholder={m.form.kisiYer(i + 1)}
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
                  aria-label={m.form.satirSil(s.ad || m.form.kisiYer(i + 1))}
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
            {m.form.kisiEkle}
          </button>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-xl font-bold">{m.form.cikmasin}</legend>
        <p className="mt-1 text-sm text-kagit/70">
          {m.form.cikmasinAciklama}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {[
            { deger: secA, ayarla: setSecA, etiket: m.form.birinciKisi },
            { deger: secB, ayarla: setSecB, etiket: m.form.ikinciKisi },
          ].map(({ deger, ayarla, etiket }, i) => (
            <select
              key={etiket}
              aria-label={etiket}
              value={deger}
              onChange={(e) => ayarla(e.target.value === "" ? "" : Number(e.target.value))}
              className="min-w-0 flex-1 rounded-sm border border-kagit/30 bg-cam-koyu px-2 py-2"
            >
              <option value="">{i === 0 ? m.form.kisiSec : m.form.ile}</option>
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
            {m.form.ekle}
          </button>
        </div>
        {ciftler.length > 0 && (
          <ul className="mt-4 space-y-1">
            {ciftler.map((c) => (
              <li key={`${c.a}-${c.b}`} className="flex items-center justify-between gap-2 border-b border-kagit/15 py-1">
                <span>
                  {m.form.cift(adi(c.a) || "?", adi(c.b) || "?")}
                </span>
                <button
                  type="button"
                  onClick={() => setCiftler((x) => x.filter((y) => y !== c))}
                  className="text-sm text-kagit/70 underline"
                >
                  {m.form.kaldir}
                </button>
              </li>
            ))}
          </ul>
        )}
      </fieldset>

      <fieldset>
        <legend className="text-xl font-bold">{m.form.butce}</legend>
        <p className="mt-1 text-sm text-kagit/70">{m.form.butceAciklama}</p>
        <div className="mt-4 grid grid-cols-[1fr_1fr_auto] items-end gap-2">
          {[
            { deger: butceAlt, ayarla: setButceAlt, etiket: m.form.butceAlt },
            { deger: butceUst, ayarla: setButceUst, etiket: m.form.butceUst },
          ].map(({ deger, ayarla, etiket }) => (
            <label key={etiket} className="block min-w-0">
              <span className="mb-1 block text-sm text-kagit/80">{etiket}</span>
              <input
                value={deger}
                onChange={(e) => ayarla(e.target.value.replace(/[^0-9]/g, "").slice(0, 8))}
                inputMode="numeric"
                placeholder="—"
                className="w-full rounded-sm border border-kagit/30 bg-transparent px-3 py-2 text-lg placeholder:text-kagit/40"
              />
            </label>
          ))}
          <label className="block">
            <span className="mb-1 block text-sm text-kagit/80">{m.form.paraBirimi}</span>
            <select
              value={para}
              onChange={(e) => setPara(e.target.value as ParaBirimi)}
              className="rounded-sm border border-kagit/30 bg-cam-koyu px-2 py-2.5"
            >
              {PARA_BIRIMLERI.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>

      {hata && (
        <p role="alert" className="rounded-sm border-l-4 border-altin bg-cam-koyu px-4 py-3">
          {hata}
        </p>
      )}

      <div>
        <button type="submit" disabled={gonderiliyor} className="dugme text-lg">
          {gonderiliyor ? m.form.cekiliyor : m.form.cekilisiYap}
        </button>
        <p className="mt-3 text-sm text-kagit/70">
          {m.form.sonraNot}
        </p>
        <p className="mt-2 text-sm text-kagit/70">
          {m.form.onay[0]}
          <Link href="/kosullar" className="underline">
            {m.form.onay[1]}
          </Link>
          {m.form.onay[2]}
        </p>
      </div>
    </form>
  );
}
