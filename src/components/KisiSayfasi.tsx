"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hashOku, postJson } from "@/lib/istemci";
import { yanitiIsle, type Ekran } from "@/lib/kisiEkrani";
import { METIN, tarihYaz } from "@/lib/metinler";
import type { AcSonucu } from "@/lib/servis";

const pinAlani =
  "w-full rounded-sm bg-kagit px-4 py-3 text-center text-3xl tracking-[0.5em] text-murekkep placeholder:text-murekkep/30";

export function KisiSayfasi({ katilimciId }: { katilimciId: string }) {
  const [ekran, setEkran] = useState<Ekran>({ tur: "yukleniyor" });
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [uyari, setUyari] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const ekranRef = useRef(ekran);
  const istekSuruyor = useRef(false);

  const istek = useCallback(
    async (ek: { pin?: string; yeniPin?: string }) => {
      const anahtar = hashOku();
      if (!anahtar) {
        setEkran({ tur: "gecersiz" });
        return;
      }
      if (istekSuruyor.current) return;
      istekSuruyor.current = true;
      setGonderiliyor(true);
      let yanit: Parameters<typeof yanitiIsle>[1];
      try {
        yanit = await postJson<AcSonucu>("/api/ac", { katilimciId, anahtar, ...ek });
      } catch {
        yanit = "ag-hatasi";
      }
      const g = yanitiIsle(ekranRef.current, yanit);
      ekranRef.current = g.ekran;
      setEkran(g.ekran);
      setUyari(g.uyari);
      if (g.pinTemizle) setPin("");
      istekSuruyor.current = false;
      setGonderiliyor(false);
    },
    [katilimciId],
  );

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- anahtar yalnız istemcide, hash'ten okunur
    void istek({});
  }, [istek]);

  const yalnizRakam = (s: string) => s.replace(/[^0-9]/g, "").slice(0, 4);

  if (ekran.tur === "yukleniyor") return <p className="text-kagit/70">Yükleniyor…</p>;

  if (ekran.tur === "hata") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold">Bağlanılamadı</h1>
        <p role="alert" className="text-lg text-kagit/85">
          {ekran.metin}
        </p>
        <button type="button" onClick={() => void istek({})} disabled={gonderiliyor} className="dugme">
          Tekrar dene
        </button>
      </div>
    );
  }

  if (ekran.tur === "gecersiz") {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-extrabold">Link açılamadı</h1>
        <p className="text-lg text-kagit/85">{METIN.linkEksik}</p>
      </div>
    );
  }

  if (ekran.tur === "goster") {
    const { sonuc } = ekran;
    return (
      <div className="space-y-8">
        {sonuc.baslik && <p className="text-lg text-kagit/80">{sonuc.baslik}</p>}
        <div className="kagit-acilis serit px-6 pb-10 pt-6">
          <p className="text-base text-murekkep/70">{METIN.aliciBaslik}</p>
          <p className="mt-2 break-words font-el text-6xl font-bold leading-tight text-nar sm:text-7xl">
            {sonuc.alici}
          </p>
        </div>
        {sonuc.ilkKez ? (
          <p className="rounded-sm border-l-4 border-altin bg-cam-koyu px-4 py-3">{METIN.ilkAcilisNotu}</p>
        ) : (
          <p className="text-kagit/80">{METIN.oncedenAcildi(tarihYaz(sonuc.acilis))}</p>
        )}
        {sonuc.toplamYanlis > 0 && <p className="text-altin">{METIN.yanlisDenemeler(sonuc.toplamYanlis)}</p>}
      </div>
    );
  }

  if (ekran.tur === "pin-belirle") {
    const gonder = (e: React.FormEvent) => {
      e.preventDefault();
      if (pin.length !== 4) return setUyari(METIN.pinBicim);
      if (pin !== pin2) return setUyari(METIN.pinEslesmiyor);
      void istek({ yeniPin: pin });
    };
    return (
      <form onSubmit={gonder} className="space-y-6">
        {ekran.baslik && <p className="text-lg text-kagit/80">{ekran.baslik}</p>}
        <h1 className="text-4xl font-extrabold tracking-tight">Kâğıdın seni bekliyor</h1>
        <p className="text-lg leading-relaxed text-kagit/85">
          Önce 4 haneli bir PIN belirle. Bu link bundan sonra yalnızca bu PIN ile açılır; böylece
          başkası açarsa anlarsın.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm text-kagit/80">PIN</span>
            <input
              value={pin}
              onChange={(e) => setPin(yalnizRakam(e.target.value))}
              inputMode="numeric"
              autoComplete="off"
              type="password"
              placeholder="••••"
              className={pinAlani}
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm text-kagit/80">Tekrar</span>
            <input
              value={pin2}
              onChange={(e) => setPin2(yalnizRakam(e.target.value))}
              inputMode="numeric"
              autoComplete="off"
              type="password"
              placeholder="••••"
              className={pinAlani}
            />
          </label>
        </div>
        {uyari && <p role="alert" className="text-altin">{uyari}</p>}
        <button type="submit" disabled={gonderiliyor} className="dugme text-lg">
          Kâğıdı aç
        </button>
      </form>
    );
  }

  const gonder = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return setUyari(METIN.pinBicim);
    void istek({ pin });
  };
  return (
    <form onSubmit={gonder} className="space-y-6">
      {ekran.baslik && <p className="text-lg text-kagit/80">{ekran.baslik}</p>}
      <h1 className="text-4xl font-extrabold tracking-tight">PIN&apos;ini gir</h1>
      <p className="rounded-sm border-l-4 border-altin bg-cam-koyu px-4 py-3">
        {METIN.oncedenAcildi(tarihYaz(ekran.acilis))}
      </p>
      {ekran.toplamYanlis > 0 && <p className="text-altin">{METIN.yanlisDenemeler(ekran.toplamYanlis)}</p>}
      <label className="block max-w-[14rem]">
        <span className="mb-1 block text-sm text-kagit/80">PIN</span>
        <input
          value={pin}
          onChange={(e) => setPin(yalnizRakam(e.target.value))}
          inputMode="numeric"
          autoComplete="off"
          type="password"
          placeholder="••••"
          className={pinAlani}
        />
      </label>
      {uyari && <p role="alert" className="text-altin">{uyari}</p>}
      <button type="submit" disabled={gonderiliyor} className="dugme text-lg">
        Kâğıdı aç
      </button>
    </form>
  );
}
