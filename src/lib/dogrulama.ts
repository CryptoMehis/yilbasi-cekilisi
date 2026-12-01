export const SINIR = {
  enAzKisi: 3,
  enCokKisi: 50,
  isimUzunluk: 40,
  baslikUzunluk: 60,
  butceUst: 10_000_000,
} as const;

export const PARA_BIRIMLERI = ["TRY", "USD", "EUR", "GBP"] as const;
export type ParaBirimi = (typeof PARA_BIRIMLERI)[number];
/** Organizatörün isteğe bağlı bütçesi; uçlardan biri boş olabilir. */
export type Butce = { alt: number | null; ust: number | null; para: ParaBirimi };

export type CekilisGirdisi = {
  baslik: string;
  isimler: string[];
  yasaklar: [number, number][];
  butce: Butce | null;
};

export type HataKodu =
  | "bicim"
  | "az-kisi"
  | "cok-kisi"
  | "isim-bos"
  | "isim-uzun"
  | "isim-tekrar"
  | "baslik-uzun"
  | "yasak-gecersiz"
  | "butce-gecersiz";

export type DogrulamaSonucu =
  | { tamam: true; deger: CekilisGirdisi }
  | { tamam: false; hata: HataKodu };

const KONTROL = /[\u0000-\u001f\u007f-\u009f]/g;

export function isimTemizle(s: string): string {
  return s.replace(/\s+/g, " ").replace(KONTROL, "").replace(/ {2,}/g, " ").trim();
}

function karsilastirmaAnahtari(s: string): string {
  return isimTemizle(s).toLocaleLowerCase("tr");
}

export function pinGecerli(s: unknown): s is string {
  return typeof s === "string" && /^[0-9]{4}$/.test(s);
}

function tamSayiMi(x: unknown): x is number {
  return typeof x === "number" && Number.isInteger(x);
}

function butceDogrula(ham: unknown): { tamam: true; deger: Butce | null } | { tamam: false } {
  if (ham === undefined || ham === null) return { tamam: true, deger: null };
  if (typeof ham !== "object" || Array.isArray(ham)) return { tamam: false };
  const { alt, ust, para } = ham as Record<string, unknown>;
  const tutar = (x: unknown): number | null | false =>
    x === undefined || x === null ? null : tamSayiMi(x) && x >= 0 && x <= SINIR.butceUst ? x : false;
  const a = tutar(alt);
  const u = tutar(ust);
  if (a === false || u === false) return { tamam: false };
  const p = para === undefined ? "TRY" : para;
  if (!PARA_BIRIMLERI.includes(p as ParaBirimi)) return { tamam: false };
  if (a !== null && u !== null && a > u) return { tamam: false };
  if (a === null && u === null) return { tamam: true, deger: null };
  return { tamam: true, deger: { alt: a, ust: u, para: p as ParaBirimi } };
}

export function girdiyiDogrula(ham: unknown): DogrulamaSonucu {
  if (typeof ham !== "object" || ham === null) return { tamam: false, hata: "bicim" };
  const { baslik, isimler, yasaklar, butce } = ham as Record<string, unknown>;

  if (baslik !== undefined && typeof baslik !== "string") return { tamam: false, hata: "bicim" };
  if (!Array.isArray(isimler) || !isimler.every((i) => typeof i === "string")) {
    return { tamam: false, hata: "bicim" };
  }
  if (!Array.isArray(yasaklar)) return { tamam: false, hata: "bicim" };

  const temizBaslik = baslik === undefined ? "" : isimTemizle(baslik);
  if ([...temizBaslik].length > SINIR.baslikUzunluk) return { tamam: false, hata: "baslik-uzun" };

  if (isimler.length < SINIR.enAzKisi) return { tamam: false, hata: "az-kisi" };
  if (isimler.length > SINIR.enCokKisi) return { tamam: false, hata: "cok-kisi" };

  const temizIsimler: string[] = [];
  const gorulen = new Set<string>();
  for (const ham of isimler as string[]) {
    const isim = isimTemizle(ham);
    if (isim.length === 0) return { tamam: false, hata: "isim-bos" };
    if ([...isim].length > SINIR.isimUzunluk) return { tamam: false, hata: "isim-uzun" };
    const anahtar = karsilastirmaAnahtari(isim);
    if (gorulen.has(anahtar)) return { tamam: false, hata: "isim-tekrar" };
    gorulen.add(anahtar);
    temizIsimler.push(isim);
  }

  const n = temizIsimler.length;
  const ciftler: [number, number][] = [];
  const gorulenCift = new Set<string>();
  for (const y of yasaklar) {
    if (!Array.isArray(y) || y.length !== 2) return { tamam: false, hata: "yasak-gecersiz" };
    const [a, b] = y as unknown[];
    if (!tamSayiMi(a) || !tamSayiMi(b) || a < 0 || b < 0 || a >= n || b >= n || a === b) {
      return { tamam: false, hata: "yasak-gecersiz" };
    }
    const [k, b2] = a < b ? [a, b] : [b, a];
    const anahtar = `${k}-${b2}`;
    if (gorulenCift.has(anahtar)) continue;
    gorulenCift.add(anahtar);
    ciftler.push([k, b2]);
  }

  const b = butceDogrula(butce);
  if (!b.tamam) return { tamam: false, hata: "butce-gecersiz" };

  return { tamam: true, deger: { baslik: temizBaslik, isimler: temizIsimler, yasaklar: ciftler, butce: b.deger } };
}
