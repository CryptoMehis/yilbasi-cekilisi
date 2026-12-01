import type { CekilisKaydi, Depo, KatilimciKaydi } from "./depo/tipler";
import { pinGecerli, type Butce, type CekilisGirdisi } from "./dogrulama";
import { eslestir } from "./eslestir";
import {
  ALICI_DOLGU,
  coz,
  ozet,
  pinDogrula,
  pinOzeti,
  rastgeleAnahtar,
  rastgeleKimlik,
  sabitZamanEsit,
  sifrele,
} from "./sifre";
import { randomInt } from "node:crypto";

export type YonetimGorunumu = {
  baslik: string;
  butce: Butce | null;
  olusturma: string;
  katilimcilar: { id: string; ad: string; anahtar: string; acilis: string | null }[];
};

export type AcIstegi = { katilimciId: string; anahtar: string; pin?: string; yeniPin?: string };

export type AcSonucu =
  | { durum: "gecersiz" }
  | { durum: "pin-belirle"; baslik: string }
  | { durum: "pin-gerekli"; baslik: string; acilis: string; toplamYanlis: number }
  | {
      durum: "goster";
      baslik: string;
      alici: string;
      acilis: string;
      toplamYanlis: number;
      ilkKez: boolean;
      butce: Butce | null;
    }
  | { durum: "yanlis"; toplamYanlis: number; bekleme: number | null }
  | { durum: "bekle"; bitis: number }
  | { durum: "pin-bicim" };

const yonetimBaglami = (katilimciId: string) => `yonetim:${katilimciId}`;

function karistir<T>(dizi: T[]): T[] {
  for (let i = dizi.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [dizi[i], dizi[j]] = [dizi[j], dizi[i]];
  }
  return dizi;
}

export async function cekilisOlustur(
  depo: Depo,
  g: CekilisGirdisi,
  simdi: Date,
): Promise<{ tamam: true; cekilisId: string; yonetimAnahtari: string } | { tamam: false; hata: "imkansiz" }> {
  const p = eslestir(g.isimler.length, g.yasaklar);
  if (!p) return { tamam: false, hata: "imkansiz" };

  const cekilisId = rastgeleKimlik();
  const yonetimAnahtari = rastgeleAnahtar();
  const katilimcilar: KatilimciKaydi[] = g.isimler.map((ad, i) => {
    const id = rastgeleKimlik();
    const anahtar = rastgeleAnahtar();
    return {
      id,
      cekilisId,
      ad,
      anahtarHash: ozet(anahtar),
      alici: sifrele(anahtar, "alici", g.isimler[p[i]], ALICI_DOLGU),
      anahtarYonetim: sifrele(yonetimAnahtari, yonetimBaglami(id), anahtar),
      acilis: null,
      pinHash: null,
      ardisikYanlis: 0,
      toplamYanlis: 0,
      beklemeBitis: 0,
    };
  });
  karistir(katilimcilar);

  const cekilis: CekilisKaydi = {
    id: cekilisId,
    baslik: g.baslik,
    olusturma: simdi.toISOString(),
    yonetimHash: ozet(yonetimAnahtari),
    katilimcilar: katilimcilar.map((k) => k.id),
    butce: g.butce,
  };
  await depo.kaydet(cekilis, katilimcilar);
  return { tamam: true, cekilisId, yonetimAnahtari };
}

async function yetkiliCekilis(depo: Depo, cekilisId: string, yonetimAnahtari: string) {
  const c = await depo.cekilisGetir(cekilisId);
  if (!c || !sabitZamanEsit(ozet(yonetimAnahtari), c.yonetimHash)) return null;
  return c;
}

export async function yonetimGetir(
  depo: Depo,
  cekilisId: string,
  yonetimAnahtari: string,
): Promise<YonetimGorunumu | null> {
  const c = await yetkiliCekilis(depo, cekilisId, yonetimAnahtari);
  if (!c) return null;
  const kayitlar = await depo.katilimcilariGetir(c.katilimcilar);
  const katilimcilar: YonetimGorunumu["katilimcilar"] = [];
  for (const k of kayitlar) {
    if (!k) continue;
    katilimcilar.push({
      id: k.id,
      ad: k.ad,
      anahtar: coz(yonetimAnahtari, yonetimBaglami(k.id), k.anahtarYonetim),
      acilis: k.acilis,
    });
  }
  return { baslik: c.baslik, butce: c.butce, olusturma: c.olusturma, katilimcilar };
}

export async function cekilisSil(depo: Depo, cekilisId: string, yonetimAnahtari: string): Promise<boolean> {
  const c = await yetkiliCekilis(depo, cekilisId, yonetimAnahtari);
  if (!c) return false;
  await depo.sil(cekilisId);
  return true;
}

export async function linkAc(depo: Depo, i: AcIstegi, simdi: Date): Promise<AcSonucu> {
  if (!i.anahtar) return { durum: "gecersiz" };
  const k = await depo.katilimciGetir(i.katilimciId);
  if (!k || !sabitZamanEsit(ozet(i.anahtar), k.anahtarHash)) return { durum: "gecersiz" };
  const c = await depo.cekilisGetir(k.cekilisId);
  if (!c) return { durum: "gecersiz" };

  const goster = (acilis: string, toplamYanlis: number, ilkKez: boolean): AcSonucu => ({
    durum: "goster",
    baslik: c.baslik,
    alici: coz(i.anahtar, "alici", k.alici),
    acilis,
    toplamYanlis,
    ilkKez,
    butce: c.butce,
  });
  const pinGerekli = (x: KatilimciKaydi): AcSonucu => ({
    durum: "pin-gerekli",
    baslik: c.baslik,
    acilis: x.acilis ?? "",
    toplamYanlis: x.toplamYanlis,
  });

  if (!k.acilis) {
    if (i.yeniPin === undefined) return { durum: "pin-belirle", baslik: c.baslik };
    if (!pinGecerli(i.yeniPin)) return { durum: "pin-bicim" };
    const zaman = simdi.toISOString();
    if (await depo.ilkAcilis(k.id, pinOzeti(i.yeniPin), zaman)) return goster(zaman, 0, true);
    const guncel = await depo.katilimciGetir(k.id);
    return guncel ? pinGerekli(guncel) : { durum: "gecersiz" };
  }

  if (i.pin === undefined) return pinGerekli(k);
  if (!pinGecerli(i.pin)) return { durum: "pin-bicim" };

  const deneme = await depo.denemeBaslat(k.id, simdi.getTime());
  if (deneme.durum === "bekle") return { durum: "bekle", bitis: deneme.bitis };

  if (k.pinHash && pinDogrula(i.pin, k.pinHash)) {
    await depo.dogruPin(k.id);
    return goster(k.acilis, k.toplamYanlis, false);
  }

  const toplamYanlis = await depo.yanlisPin(k.id);
  const guncel = await depo.katilimciGetir(k.id);
  const bekleme = guncel && guncel.beklemeBitis > simdi.getTime() ? guncel.beklemeBitis : null;
  return { durum: "yanlis", toplamYanlis, bekleme };
}
