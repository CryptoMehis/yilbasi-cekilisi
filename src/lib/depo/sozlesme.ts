import { describe, expect, it } from "vitest";
import { rastgeleKimlik } from "../sifre";
import { BEKLEME_ILK_MS, type CekilisKaydi, type Depo, type KatilimciKaydi } from "./tipler";

function ornek(kisi = 3): { c: CekilisKaydi; k: KatilimciKaydi[] } {
  const cekilisId = rastgeleKimlik();
  const k: KatilimciKaydi[] = Array.from({ length: kisi }, (_, i) => ({
    id: rastgeleKimlik(),
    cekilisId,
    ad: i === 0 ? "123" : `Kişi ${i}`,
    anahtarHash: `hash${i}`,
    alici: `sifreli${i}`,
    anahtarYonetim: `yon${i}`,
    acilis: null,
    pinHash: null,
    ardisikYanlis: 0,
    toplamYanlis: 0,
    beklemeBitis: 0,
  }));
  const c: CekilisKaydi = {
    id: cekilisId,
    baslik: "true",
    olusturma: "2026-12-01T10:00:00.000Z",
    yonetimHash: "yhash",
    katilimcilar: k.map((x) => x.id),
    butce: { alt: 300, ust: null, para: "EUR" },
  };
  return { c, k };
}

const SIMDI = 1_800_000_000_000;

/** Her `Depo` uygulamasının uyması gereken davranış. */
export function depoSozlesmesi(ad: string, yeniDepo: () => Depo) {
  describe(`Depo sözleşmesi: ${ad}`, () => {
    it("kaydedileni aynen geri verir (sayı/JSON benzeri dizeler dahil)", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      await d.kaydet(c, k);
      expect(await d.cekilisGetir(c.id)).toEqual(c);
      expect(await d.katilimciGetir(k[0].id)).toEqual(k[0]);
      expect(await d.katilimcilariGetir([k[1].id, "yok", k[2].id])).toEqual([k[1], null, k[2]]);
    });

    it("bütçesiz çekiliş null bütçeyle geri gelir", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      const butcesiz = { ...c, butce: null };
      await d.kaydet(butcesiz, k);
      expect(await d.cekilisGetir(c.id)).toEqual(butcesiz);
    });

    it("bilinmeyen kimlik null", async () => {
      const d = yeniDepo();
      expect(await d.cekilisGetir(rastgeleKimlik())).toBeNull();
      expect(await d.katilimciGetir(rastgeleKimlik())).toBeNull();
    });

    it("ilkAcilis yalnız bir kez yazar", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      await d.kaydet(c, k);
      expect(await d.ilkAcilis(k[0].id, "pin1", "2026-12-01T11:00:00.000Z")).toBe(true);
      expect(await d.ilkAcilis(k[0].id, "pin2", "2026-12-01T12:00:00.000Z")).toBe(false);
      const kayit = await d.katilimciGetir(k[0].id);
      expect(kayit?.pinHash).toBe("pin1");
      expect(kayit?.acilis).toBe("2026-12-01T11:00:00.000Z");
    });

    it("eşzamanlı ilk açılışlardan tam biri kazanır", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      await d.kaydet(c, k);
      const sonuclar = await Promise.all(
        Array.from({ length: 10 }, (_, i) => d.ilkAcilis(k[1].id, `pin${i}`, "2026-12-01T11:00:00.000Z")),
      );
      expect(sonuclar.filter(Boolean)).toHaveLength(1);
    });

    it("5. denemede bekleme başlar ve her 5 yanlışta üst sınırsız katlanır", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      await d.kaydet(c, k);
      const id = k[0].id;
      let simdi = SIMDI;
      for (let i = 0; i < 5; i++) expect(await d.denemeBaslat(id, simdi)).toEqual({ durum: "devam" });
      expect(await d.denemeBaslat(id, simdi)).toEqual({ durum: "bekle", bitis: simdi + BEKLEME_ILK_MS });

      simdi += BEKLEME_ILK_MS;
      for (let i = 0; i < 5; i++) expect((await d.denemeBaslat(id, simdi)).durum).toBe("devam");
      expect(await d.denemeBaslat(id, simdi)).toEqual({ durum: "bekle", bitis: simdi + 2 * BEKLEME_ILK_MS });

      for (let tur = 0; tur < 8; tur++) {
        const s = await d.denemeBaslat(id, simdi);
        if (s.durum === "bekle") simdi = s.bitis;
        for (let i = 0; i < 5; i++) await d.denemeBaslat(id, simdi);
      }
      const son = await d.denemeBaslat(id, simdi);
      expect(son.durum).toBe("bekle");
      // 10. tur: 15 dk × 2^9 = 128 saat (24 saatlik bir tavan olmamalı)
      if (son.durum === "bekle") expect(son.bitis - simdi).toBe(BEKLEME_ILK_MS * 2 ** 9);
    });

    it("eşzamanlı deneme seli beklemeyi atlatamaz", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      await d.kaydet(c, k);
      const sonuclar = await Promise.all(Array.from({ length: 20 }, () => d.denemeBaslat(k[2].id, SIMDI)));
      expect(sonuclar.filter((s) => s.durum === "devam")).toHaveLength(5);
    });

    it("dogruPin ardışık sayacı ve beklemeyi sıfırlar, toplam korunur", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      await d.kaydet(c, k);
      const id = k[0].id;
      for (let i = 0; i < 5; i++) {
        await d.denemeBaslat(id, SIMDI);
        expect(await d.yanlisPin(id)).toBe(i + 1);
      }
      await d.dogruPin(id);
      const kayit = await d.katilimciGetir(id);
      expect(kayit).toMatchObject({ ardisikYanlis: 0, beklemeBitis: 0, toplamYanlis: 5 });
      expect(await d.denemeBaslat(id, SIMDI)).toEqual({ durum: "devam" });
    });

    it("sil her şeyi kaldırır", async () => {
      const d = yeniDepo();
      const { c, k } = ornek();
      await d.kaydet(c, k);
      await d.sil(c.id);
      expect(await d.cekilisGetir(c.id)).toBeNull();
      for (const x of k) expect(await d.katilimciGetir(x.id)).toBeNull();
    });
  });
}
