export const SINIR = {
  enAzKisi: 3,
  enCokKisi: 50,
  isimUzunluk: 40,
  baslikUzunluk: 60,
} as const;

export type CekilisGirdisi = {
  baslik: string;
  isimler: string[];
  yasaklar: [number, number][];
};

export type HataKodu =
  | "bicim"
  | "az-kisi"
  | "cok-kisi"
  | "isim-bos"
  | "isim-uzun"
  | "isim-tekrar"
  | "baslik-uzun"
  | "yasak-gecersiz";

export type DogrulamaSonucu =
  | { tamam: true; deger: CekilisGirdisi }
  | { tamam: false; hata: HataKodu };

// eslint-disable-next-line no-control-regex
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

export function girdiyiDogrula(ham: unknown): DogrulamaSonucu {
  if (typeof ham !== "object" || ham === null) return { tamam: false, hata: "bicim" };
  const { baslik, isimler, yasaklar } = ham as Record<string, unknown>;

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

  return { tamam: true, deger: { baslik: temizBaslik, isimler: temizIsimler, yasaklar: ciftler } };
}
