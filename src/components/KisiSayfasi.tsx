"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { hashOku, postJson } from "@/lib/istemci";
import { butceYaz } from "@/lib/butce";
import { yanitiIsle, type Ekran } from "@/lib/kisiEkrani";
import type { AcSonucu } from "@/lib/servis";
import { useDil } from "./DilSaglayici";
import { Kutlama } from "./Kutlama";

const pinAlani =
  "w-full rounded-sm bg-kagit px-4 py-3 text-center text-3xl tracking-[0.5em] text-murekkep placeholder:text-murekkep/30";

export function KisiSayfasi({ katilimciId }: { katilimciId: string }) {
  const { m, dil } = useDil();
  const [ekran, setEkran] = useState<Ekran>({ tur: "yukleniyor" });
  const [pin, setPin] = useState("");
  const [pin2, setPin2] = useState("");
  const [uyari, setUyari] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const ekranRef = useRef(ekran);
  const istekSuruyor = useRef(false);
  const mRef = useRef(m);
  useEffect(() => {
    mRef.current = m; // dil değişince yeniden istek atmadan yeni sözlük kullanılsın
  }, [m]);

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
      const g = yanitiIsle(ekranRef.current, yanit, mRef.current);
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

  if (ekran.tur === "yukleniyor") return <p className="text-kagit/70">{m.yukleniyor}</p>;

  if (ekran.tur === "hata") {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-extrabold">{m.baglanilamadi}</h1>
        <p role="alert" className="text-lg text-kagit/85">
          {ekran.metin}
        </p>
        <button type="button" onClick={() => void istek({})} disabled={gonderiliyor} className="dugme">
          {m.tekrarDene}
        </button>
      </div>
    );
  }

  if (ekran.tur === "gecersiz") {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-extrabold">{m.linkAcilamadi}</h1>
        <p className="text-lg text-kagit/85">{m.linkEksik}</p>
      </div>
    );
  }

  if (ekran.tur === "goster") {
    const { sonuc } = ekran;
    return (
      <div className="space-y-8">
        {sonuc.baslik && <p className="text-lg text-kagit/80">{sonuc.baslik}</p>}
        {/* İsim göründüğünde ikinci patlama; kâğıt açılmaya başlarken. */}
        <Kutlama baslangic={350} />
        <div className="kagit-acilis serit px-6 pb-10 pt-6">
          <p className="text-base text-murekkep/70">{m.aliciBaslik}</p>
          <p className="mt-2 break-words font-el text-6xl font-bold leading-tight text-nar sm:text-7xl">
            {sonuc.alici}
          </p>
          {sonuc.butce && (
            <p className="mt-4 text-base text-murekkep/80">
              {m.butceEtiket}: <strong className="font-bold text-murekkep">{butceYaz(sonuc.butce, dil)}</strong>
            </p>
          )}
        </div>
        {sonuc.ilkKez ? (
          <p className="rounded-sm border-l-4 border-altin bg-cam-koyu px-4 py-3">{m.ilkAcilisNotu}</p>
        ) : (
          <p className="text-kagit/80">{m.oncedenAcildi(m.tarih(sonuc.acilis))}</p>
        )}
        {sonuc.toplamYanlis > 0 && <p className="text-altin">{m.yanlisDenemeler(sonuc.toplamYanlis)}</p>}
      </div>
    );
  }

  if (ekran.tur === "pin-belirle") {
    const gonder = (e: React.FormEvent) => {
      e.preventDefault();
      if (pin.length !== 4) return setUyari(m.pinBicim);
      if (pin !== pin2) return setUyari(m.pinEslesmiyor);
      void istek({ yeniPin: pin });
    };
    return (
      <form onSubmit={gonder} className="space-y-6">
        {ekran.baslik && <p className="text-lg text-kagit/80">{ekran.baslik}</p>}
        <h1 className="text-4xl font-extrabold tracking-tight">{m.pinBelirleBaslik}</h1>
        <p className="text-lg leading-relaxed text-kagit/85">
          {m.pinBelirleAciklama}
        </p>
        <div className="grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm text-kagit/80">{m.pinEtiket}</span>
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
            <span className="mb-1 block text-sm text-kagit/80">{m.tekrarEtiket}</span>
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
          {m.kagidiAc}
        </button>
      </form>
    );
  }

  const gonder = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 4) return setUyari(m.pinBicim);
    void istek({ pin });
  };
  return (
    <form onSubmit={gonder} className="space-y-6">
      {ekran.baslik && <p className="text-lg text-kagit/80">{ekran.baslik}</p>}
      <h1 className="text-4xl font-extrabold tracking-tight">{m.pinGirBaslik}</h1>
      <p className="rounded-sm border-l-4 border-altin bg-cam-koyu px-4 py-3">
        {m.oncedenAcildi(m.tarih(ekran.acilis))}
      </p>
      {ekran.toplamYanlis > 0 && <p className="text-altin">{m.yanlisDenemeler(ekran.toplamYanlis)}</p>}
      <label className="block max-w-[14rem]">
        <span className="mb-1 block text-sm text-kagit/80">{m.pinEtiket}</span>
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
        {m.kagidiAc}
      </button>
    </form>
  );
}
