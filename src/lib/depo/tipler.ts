import type { Butce } from "../dogrulama";

export type CekilisKaydi = {
  id: string;
  baslik: string;
  olusturma: string;
  yonetimHash: string;
  katilimcilar: string[];
  butce: Butce | null;
};

export type KatilimciKaydi = {
  id: string;
  cekilisId: string;
  ad: string;
  anahtarHash: string;
  alici: string;
  anahtarYonetim: string;
  acilis: string | null;
  pinHash: string | null;
  ardisikYanlis: number;
  toplamYanlis: number;
  /** ms cinsinden zaman damgası; 0 = bekleme yok */
  beklemeBitis: number;
};

export type DenemeSonucu = { durum: "bekle"; bitis: number } | { durum: "devam" };

export interface Depo {
  /** Çekilişi ve katılımcıları TTL ile yazar. */
  kaydet(c: CekilisKaydi, k: KatilimciKaydi[]): Promise<void>;
  cekilisGetir(id: string): Promise<CekilisKaydi | null>;
  katilimciGetir(id: string): Promise<KatilimciKaydi | null>;
  katilimcilariGetir(ids: string[]): Promise<(KatilimciKaydi | null)[]>;
  /** Atomik: açılış yoksa PIN ve açılış zamanını yazar, true döner; varsa hiçbir şey yazmaz. */
  ilkAcilis(id: string, pinHash: string, zaman: string): Promise<boolean>;
  /**
   * Atomik, PIN kontrolünden ÖNCE çağrılır: bekleme sürüyorsa `bekle`; değilse ardışık
   * yanlış sayacını artırır, eşiğin katına ulaştıysa beklemeyi başlatır ve `devam` döner.
   */
  denemeBaslat(id: string, simdi: number): Promise<DenemeSonucu>;
  /** Ardışık sayacı ve beklemeyi sıfırlar (toplam korunur). */
  dogruPin(id: string): Promise<void>;
  /** Toplam yanlış sayısını artırır ve yeni değeri döner. */
  yanlisPin(id: string): Promise<number>;
  /** Çekilişi ve tüm katılımcılarını siler. */
  sil(cekilisId: string): Promise<void>;
}

export const TTL_SN = 5_184_000; // 60 gün
export const BEKLEME_ESIK = 5;
export const BEKLEME_ILK_MS = 15 * 60_000;

/**
 * `ardisik` eşiğin katıysa başlayacak bekleme süresi (ms), değilse 0. Üst sınır yok:
 * 15 dk, 30 dk, 1 sa, 2 sa… 60 günlük ömür boyunca toplam ~65 tahmin yapılabilir.
 */
export function beklemeSuresi(ardisik: number): number {
  if (ardisik <= 0 || ardisik % BEKLEME_ESIK !== 0) return 0;
  const kat = ardisik / BEKLEME_ESIK - 1;
  return BEKLEME_ILK_MS * 2 ** kat;
}
