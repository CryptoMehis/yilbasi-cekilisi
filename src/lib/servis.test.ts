import { describe, expect, it } from "vitest";
import { BellekDepo } from "./depo/bellek";
import { BEKLEME_ILK_MS } from "./depo/tipler";
import type { CekilisGirdisi } from "./dogrulama";
import { cekilisOlustur, cekilisSil, linkAc, yonetimGetir, type AcSonucu } from "./servis";

const SIMDI = new Date("2026-12-01T10:00:00.000Z");
const sonra = (ms: number) => new Date(SIMDI.getTime() + ms);

const BES: CekilisGirdisi = {
  baslik: "Okul 2026",
  isimler: ["Ayşe", "Mehmet", "Zeynep", "Can", "Elif"],
  yasaklar: [
    [0, 1],
    [2, 3],
  ],
  butce: { alt: 300, ust: 500, para: "TRY" },
};

async function kur(g: CekilisGirdisi = BES) {
  const depo = new BellekDepo();
  const s = await cekilisOlustur(depo, g, SIMDI);
  if (!s.tamam) throw new Error("kurulamadı");
  const y = await yonetimGetir(depo, s.cekilisId, s.yonetimAnahtari);
  if (!y) throw new Error("yönetim yok");
  return { depo, ...s, yonetim: y };
}

function alici(s: AcSonucu): string {
  if (s.durum !== "goster") throw new Error(`beklenmeyen durum: ${s.durum}`);
  return s.alici;
}

describe("cekilisOlustur", () => {
  it("her link geçerli bir eşleşmenin parçasını gösterir", async () => {
    for (let t = 0; t < 30; t++) {
      const { depo, yonetim } = await kur();
      const eslesme = new Map<string, string>();
      for (const k of yonetim.katilimcilar) {
        const s = await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "1111" }, SIMDI);
        eslesme.set(k.ad, alici(s));
      }
      expect(new Set(eslesme.values())).toEqual(new Set(BES.isimler));
      for (const [veren, alan] of eslesme) expect(alan).not.toBe(veren);
      for (const [a, b] of BES.yasaklar) {
        const [x, y] = [BES.isimler[a], BES.isimler[b]];
        expect(eslesme.get(x)).not.toBe(y);
        expect(eslesme.get(y)).not.toBe(x);
      }
    }
  });

  it("imkânsız kısıtta hata verir ve hiçbir şey yazmaz", async () => {
    const depo = new BellekDepo();
    const s = await cekilisOlustur(depo, { baslik: "", isimler: ["A", "B", "C"], yasaklar: [[0, 1]], butce: null }, SIMDI);
    expect(s).toEqual({ tamam: false, hata: "imkansiz" });
    expect((depo as unknown as { cekilisler: Map<string, unknown> }).cekilisler.size).toBe(0);
  });

  it("depoda alıcı adı düz metin olarak durmaz", async () => {
    const { depo, yonetim } = await kur();
    for (const k of yonetim.katilimcilar) {
      const kayit = await depo.katilimciGetir(k.id);
      expect(kayit?.alici).toMatch(/^[A-Za-z0-9_-]+$/);
      for (const ad of BES.isimler) expect(kayit?.alici).not.toContain(ad);
    }
  });
});

describe("yonetimGetir", () => {
  it("doğru anahtarla isimleri, anahtarları ve durumları verir; alıcıyı vermez", async () => {
    const { yonetim } = await kur();
    expect(yonetim.baslik).toBe("Okul 2026");
    expect(yonetim.butce).toEqual({ alt: 300, ust: 500, para: "TRY" });
    expect(yonetim.katilimcilar.map((k) => k.ad).sort()).toEqual([...BES.isimler].sort());
    for (const k of yonetim.katilimcilar) {
      expect(Object.keys(k).sort()).toEqual(["acilis", "ad", "anahtar", "id"]);
      expect(k.acilis).toBeNull();
    }
  });

  it("yanlış anahtar ya da bilinmeyen çekiliş null", async () => {
    const { depo, cekilisId } = await kur();
    expect(await yonetimGetir(depo, cekilisId, "yanlis")).toBeNull();
    expect(await yonetimGetir(depo, "yok", "yanlis")).toBeNull();
  });

  it("açılan linkin açılış zamanını gösterir", async () => {
    const { depo, cekilisId, yonetimAnahtari, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "1234" }, SIMDI);
    const y = await yonetimGetir(depo, cekilisId, yonetimAnahtari);
    expect(y?.katilimcilar.find((x) => x.id === k.id)?.acilis).toBe(SIMDI.toISOString());
  });
});

describe("linkAc", () => {
  it("eksik, yanlış ya da bilinmeyen link geçersiz", async () => {
    const { depo, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: "" }, SIMDI)).toEqual({ durum: "gecersiz" });
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: "yanlis" }, SIMDI)).toEqual({ durum: "gecersiz" });
    expect(await linkAc(depo, { katilimciId: "yok", anahtar: k.anahtar }, SIMDI)).toEqual({ durum: "gecersiz" });
  });

  it("ilk açılış: PIN ister, biçimsiz PIN'i reddeder, sonra gösterir", async () => {
    const { depo, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar }, SIMDI)).toEqual({
      durum: "pin-belirle",
      baslik: "Okul 2026",
    });
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "12a4" }, SIMDI)).toEqual({
      durum: "pin-bicim",
    });
    const s = await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "0420" }, SIMDI);
    expect(s).toMatchObject({
      durum: "goster",
      ilkKez: true,
      acilis: SIMDI.toISOString(),
      toplamYanlis: 0,
      butce: { alt: 300, ust: 500, para: "TRY" },
    });
  });

  it("sonraki açılış: açılış zamanıyla PIN ister, PIN değiştirilemez", async () => {
    const { depo, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    const ilk = alici(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "0420" }, SIMDI));
    const t = sonra(60_000);
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar }, t)).toEqual({
      durum: "pin-gerekli",
      baslik: "Okul 2026",
      acilis: SIMDI.toISOString(),
      toplamYanlis: 0,
    });
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "9999" }, t)).toMatchObject({
      durum: "pin-gerekli",
    });
    const s = await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, pin: "0420" }, t);
    expect(s).toMatchObject({ durum: "goster", ilkKez: false, acilis: SIMDI.toISOString() });
    expect(alici(s)).toBe(ilk);
  });

  it("biçimsiz PIN deneme sayılmaz", async () => {
    const { depo, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "0420" }, SIMDI);
    for (let i = 0; i < 10; i++) {
      expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, pin: "abc" }, SIMDI)).toEqual({
        durum: "pin-bicim",
      });
    }
    expect((await depo.katilimciGetir(k.id))?.ardisikYanlis).toBe(0);
  });

  it("5 yanlış PIN beklemeyi başlatır; süre dolunca doğru PIN çalışır", async () => {
    const { depo, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "0420" }, SIMDI);
    for (let i = 1; i <= 4; i++) {
      expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, pin: "1111" }, SIMDI)).toEqual({
        durum: "yanlis",
        toplamYanlis: i,
        bekleme: null,
      });
    }
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, pin: "1111" }, SIMDI)).toEqual({
      durum: "yanlis",
      toplamYanlis: 5,
      bekleme: SIMDI.getTime() + BEKLEME_ILK_MS,
    });
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, pin: "0420" }, SIMDI)).toEqual({
      durum: "bekle",
      bitis: SIMDI.getTime() + BEKLEME_ILK_MS,
    });
    const s = await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, pin: "0420" }, sonra(BEKLEME_ILK_MS));
    expect(s).toMatchObject({ durum: "goster", toplamYanlis: 5 });
  });

  it("eşzamanlı yanlış PIN seli en çok 5 deneme yapabilir", async () => {
    const { depo, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, yeniPin: "0420" }, SIMDI);
    const sonuclar = await Promise.all(
      Array.from({ length: 30 }, (_, i) =>
        linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar, pin: String(1000 + i) }, SIMDI),
      ),
    );
    expect(sonuclar.filter((s) => s.durum === "yanlis")).toHaveLength(5);
  });
});

describe("cekilisSil", () => {
  it("yanlış anahtarla silmez, doğruyla siler", async () => {
    const { depo, cekilisId, yonetimAnahtari, yonetim } = await kur();
    const k = yonetim.katilimcilar[0];
    expect(await cekilisSil(depo, cekilisId, "yanlis")).toBe(false);
    expect(await yonetimGetir(depo, cekilisId, yonetimAnahtari)).not.toBeNull();
    expect(await cekilisSil(depo, cekilisId, yonetimAnahtari)).toBe(true);
    expect(await linkAc(depo, { katilimciId: k.id, anahtar: k.anahtar }, SIMDI)).toEqual({ durum: "gecersiz" });
    expect(await yonetimGetir(depo, cekilisId, yonetimAnahtari)).toBeNull();
  });
});
