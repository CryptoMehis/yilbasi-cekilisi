import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { redisAyari } from "./depo";

let sinirlayici: Ratelimit | null | undefined;

function sinirlayiciAl(): Ratelimit | null {
  if (sinirlayici !== undefined) return sinirlayici;
  const ayar = redisAyari();
  sinirlayici = ayar
    ? new Ratelimit({
        redis: new Redis(ayar),
        limiter: Ratelimit.slidingWindow(10, "1 h"),
        prefix: "sinir:olustur",
      })
    : null;
  return sinirlayici;
}

/** İstemci IP'si: proxy başlıklarından ilk değer. */
export function istemciIp(istek: Request): string {
  const ileri = istek.headers.get("x-forwarded-for");
  if (ileri) return ileri.split(",")[0].trim();
  return istek.headers.get("x-real-ip") ?? "bilinmiyor";
}

/** IP başına saatte 10 çekiliş oluşturma. Redis yoksa (yerel) sınır yok. */
export async function olusturmaIzni(ip: string): Promise<boolean> {
  const s = sinirlayiciAl();
  if (!s) return true;
  return (await s.limit(ip)).success;
}
