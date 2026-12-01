import { BellekDepo } from "./bellek";
import { RedisDepo } from "./redis";
import type { Depo } from "./tipler";

export type { Depo } from "./tipler";

/** Vercel/Upstash entegrasyonunun eklediği iki olası env adı çifti. */
export function redisAyari(): { url: string; token: string } | null {
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url, token } : null;
}

const kuresel = globalThis as unknown as { __cekilisDepo?: Depo };

/**
 * Redis ayarlıysa Redis; değilse yerelde bellek içi depo. Vercel'de Redis yoksa
 * veriler kaybolmasın diye hata fırlatır.
 */
export function depoAl(): Depo {
  if (kuresel.__cekilisDepo) return kuresel.__cekilisDepo;
  const ayar = redisAyari();
  if (ayar) {
    kuresel.__cekilisDepo = new RedisDepo(ayar);
  } else if (process.env.VERCEL) {
    throw new Error("Redis ayarlı değil: KV_REST_API_URL ve KV_REST_API_TOKEN gerekli");
  } else {
    kuresel.__cekilisDepo = new BellekDepo();
  }
  return kuresel.__cekilisDepo;
}
