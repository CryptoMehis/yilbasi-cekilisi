import {
  createCipheriv,
  createDecipheriv,
  createHash,
  hkdfSync,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

/** Alıcı adı için sabit dolgu: 40 karakter × en çok 4 bayt (UTF-8). */
export const ALICI_DOLGU = 160;

const IV_UZUNLUK = 12;
const ETIKET_UZUNLUK = 16;

export function rastgeleAnahtar(): string {
  return randomBytes(32).toString("base64url");
}

export function rastgeleKimlik(): string {
  return randomBytes(16).toString("base64url");
}

export function ozet(metin: string): string {
  return createHash("sha256").update(metin, "utf8").digest("hex");
}

export function sabitZamanEsit(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  if (ab.length !== bb.length) return false;
  return timingSafeEqual(ab, bb);
}

function anahtarTuret(anahtar: string, baglam: string): Buffer {
  return Buffer.from(
    hkdfSync("sha256", Buffer.from(anahtar, "utf8"), Buffer.alloc(0), baglam, 32),
  );
}

export function sifrele(anahtar: string, baglam: string, duz: string, dolgu = 0): string {
  let veri = Buffer.from(duz, "utf8");
  if (dolgu > 0) {
    if (veri.length > dolgu) throw new Error("Metin dolgu uzunluğunu aşıyor");
    veri = Buffer.concat([veri, Buffer.alloc(dolgu - veri.length)]);
  }
  const iv = randomBytes(IV_UZUNLUK);
  const sifreleyici = createCipheriv("aes-256-gcm", anahtarTuret(anahtar, baglam), iv);
  const sifreli = Buffer.concat([sifreleyici.update(veri), sifreleyici.final()]);
  return Buffer.concat([iv, sifreli, sifreleyici.getAuthTag()]).toString("base64url");
}

export function coz(anahtar: string, baglam: string, sifreli: string): string {
  const veri = Buffer.from(sifreli, "base64url");
  if (veri.length < IV_UZUNLUK + ETIKET_UZUNLUK) throw new Error("Şifreli veri bozuk");
  const iv = veri.subarray(0, IV_UZUNLUK);
  const etiket = veri.subarray(veri.length - ETIKET_UZUNLUK);
  const govde = veri.subarray(IV_UZUNLUK, veri.length - ETIKET_UZUNLUK);
  const cozucu = createDecipheriv("aes-256-gcm", anahtarTuret(anahtar, baglam), iv);
  cozucu.setAuthTag(etiket);
  const duz = Buffer.concat([cozucu.update(govde), cozucu.final()]);
  let son = duz.length;
  while (son > 0 && duz[son - 1] === 0) son--;
  return duz.subarray(0, son).toString("utf8");
}

export function pinOzeti(pin: string): string {
  const tuz = randomBytes(16);
  return `${tuz.toString("hex")}:${scryptSync(pin, tuz, 32).toString("hex")}`;
}

export function pinDogrula(pin: string, kayit: string): boolean {
  const [tuzHex, ozetHex] = kayit.split(":");
  if (!tuzHex || !ozetHex || ozetHex.length !== 64) return false;
  const beklenen = Buffer.from(ozetHex, "hex");
  const gelen = scryptSync(pin, Buffer.from(tuzHex, "hex"), 32);
  return timingSafeEqual(beklenen, gelen);
}
