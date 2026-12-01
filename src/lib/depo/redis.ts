import { Redis } from "@upstash/redis";
import {
  BEKLEME_ESIK,
  BEKLEME_ILK_MS,
  TTL_SN,
  type CekilisKaydi,
  type Depo,
  type DenemeSonucu,
  type KatilimciKaydi,
} from "./tipler";

const cAnahtar = (id: string) => `c:${id}`;
const kAnahtar = (id: string) => `k:${id}`;

const ILK_ACILIS = `
if redis.call('EXISTS', KEYS[1]) == 0 then return 0 end
local a = redis.call('HGET', KEYS[1], 'acilis')
if a and a ~= '' then return 0 end
redis.call('HSET', KEYS[1], 'acilis', ARGV[2], 'pinHash', ARGV[1])
return 1
`;

// ARGV: simdi, esik, ilkMs
const DENEME_BASLAT = `
if redis.call('EXISTS', KEYS[1]) == 0 then return {'devam', '0'} end
local simdi = tonumber(ARGV[1])
local bitis = tonumber(redis.call('HGET', KEYS[1], 'beklemeBitis') or '0') or 0
if bitis > simdi then return {'bekle', string.format('%.0f', bitis)} end
local a = redis.call('HINCRBY', KEYS[1], 'ardisikYanlis', 1)
local esik = tonumber(ARGV[2])
if a % esik == 0 then
  local sure = tonumber(ARGV[3]) * (2 ^ (a / esik - 1))
  redis.call('HSET', KEYS[1], 'beklemeBitis', string.format('%.0f', simdi + sure))
end
return {'devam', '0'}
`;

const DOGRU_PIN = `
if redis.call('EXISTS', KEYS[1]) == 0 then return 0 end
redis.call('HSET', KEYS[1], 'ardisikYanlis', '0', 'beklemeBitis', '0')
return 1
`;

const YANLIS_PIN = `
if redis.call('EXISTS', KEYS[1]) == 0 then return 0 end
return redis.call('HINCRBY', KEYS[1], 'toplamYanlis', 1)
`;

function duzListeyiNesneyeCevir(dizi: unknown): Record<string, string> | null {
  if (!Array.isArray(dizi) || dizi.length === 0) return null;
  const nesne: Record<string, string> = {};
  for (let i = 0; i < dizi.length; i += 2) nesne[String(dizi[i])] = String(dizi[i + 1]);
  return nesne;
}

function cekilisCoz(h: Record<string, string> | null, id: string): CekilisKaydi | null {
  if (!h) return null;
  return {
    id,
    baslik: h.baslik ?? "",
    olusturma: h.olusturma ?? "",
    yonetimHash: h.yonetimHash ?? "",
    katilimcilar: JSON.parse(h.katilimcilar ?? "[]") as string[],
    butce: h.butce ? (JSON.parse(h.butce) as CekilisKaydi["butce"]) : null,
  };
}

function katilimciCoz(h: Record<string, string> | null, id: string): KatilimciKaydi | null {
  if (!h) return null;
  return {
    id,
    cekilisId: h.cekilisId ?? "",
    ad: h.ad ?? "",
    anahtarHash: h.anahtarHash ?? "",
    alici: h.alici ?? "",
    anahtarYonetim: h.anahtarYonetim ?? "",
    acilis: h.acilis ? h.acilis : null,
    pinHash: h.pinHash ? h.pinHash : null,
    ardisikYanlis: Number(h.ardisikYanlis ?? 0),
    toplamYanlis: Number(h.toplamYanlis ?? 0),
    beklemeBitis: Number(h.beklemeBitis ?? 0),
  };
}

function katilimciAlanlari(k: KatilimciKaydi): Record<string, string> {
  return {
    cekilisId: k.cekilisId,
    ad: k.ad,
    anahtarHash: k.anahtarHash,
    alici: k.alici,
    anahtarYonetim: k.anahtarYonetim,
    acilis: k.acilis ?? "",
    pinHash: k.pinHash ?? "",
    ardisikYanlis: String(k.ardisikYanlis),
    toplamYanlis: String(k.toplamYanlis),
    beklemeBitis: String(k.beklemeBitis),
  };
}

export class RedisDepo implements Depo {
  readonly redis: Redis;

  constructor(ayar: { url: string; token: string }) {
    // Otomatik JSON çözümleme kapalı: "123" gibi isimler sayıya dönmesin.
    this.redis = new Redis({ url: ayar.url, token: ayar.token, automaticDeserialization: false });
  }

  async kaydet(c: CekilisKaydi, k: KatilimciKaydi[]): Promise<void> {
    const tx = this.redis.multi();
    tx.hset(cAnahtar(c.id), {
      baslik: c.baslik,
      olusturma: c.olusturma,
      yonetimHash: c.yonetimHash,
      katilimcilar: JSON.stringify(c.katilimcilar),
      butce: c.butce ? JSON.stringify(c.butce) : "",
    });
    tx.expire(cAnahtar(c.id), TTL_SN);
    for (const x of k) {
      tx.hset(kAnahtar(x.id), katilimciAlanlari(x));
      tx.expire(kAnahtar(x.id), TTL_SN);
    }
    await tx.exec();
  }

  async cekilisGetir(id: string): Promise<CekilisKaydi | null> {
    return cekilisCoz(duzListeyiNesneyeCevir(await this.redis.hgetall(cAnahtar(id))), id);
  }

  async katilimciGetir(id: string): Promise<KatilimciKaydi | null> {
    return katilimciCoz(duzListeyiNesneyeCevir(await this.redis.hgetall(kAnahtar(id))), id);
  }

  async katilimcilariGetir(ids: string[]): Promise<(KatilimciKaydi | null)[]> {
    if (ids.length === 0) return [];
    const p = this.redis.pipeline();
    for (const id of ids) p.hgetall(kAnahtar(id));
    const sonuc = await p.exec();
    return sonuc.map((h, i) => katilimciCoz(duzListeyiNesneyeCevir(h), ids[i]));
  }

  async ilkAcilis(id: string, pinHash: string, zaman: string): Promise<boolean> {
    const s = await this.redis.eval(ILK_ACILIS, [kAnahtar(id)], [pinHash, zaman]);
    return Number(s) === 1;
  }

  async denemeBaslat(id: string, simdi: number): Promise<DenemeSonucu> {
    const s = (await this.redis.eval(
      DENEME_BASLAT,
      [kAnahtar(id)],
      [String(simdi), String(BEKLEME_ESIK), String(BEKLEME_ILK_MS)],
    )) as [string, string];
    if (s[0] === "bekle") return { durum: "bekle", bitis: Number(s[1]) };
    return { durum: "devam" };
  }

  async dogruPin(id: string): Promise<void> {
    await this.redis.eval(DOGRU_PIN, [kAnahtar(id)], []);
  }

  async yanlisPin(id: string): Promise<number> {
    return Number(await this.redis.eval(YANLIS_PIN, [kAnahtar(id)], []));
  }

  async sil(cekilisId: string): Promise<void> {
    const c = await this.cekilisGetir(cekilisId);
    if (!c) return;
    await this.redis.del(cAnahtar(cekilisId), ...c.katilimcilar.map(kAnahtar));
  }
}
