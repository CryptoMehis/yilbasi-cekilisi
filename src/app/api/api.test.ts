import { describe, expect, it } from "vitest";
import { POST as acPost } from "./ac/route";
import { POST as olusturPost } from "./cekilis/route";
import { POST as yonetPost } from "./yonet/route";
import { POST as silPost } from "./yonet/sil/route";

function istek(govde: unknown, ham = false): Request {
  return new Request("http://localhost/api", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": "10.0.0.1, 10.0.0.2" },
    body: ham ? String(govde) : JSON.stringify(govde),
  });
}

async function oku(r: Response) {
  return { durum: r.status, veri: await r.json(), onbellek: r.headers.get("cache-control") ?? "" };
}

const GIRDI = { baslik: "Test", isimler: ["Ayşe", "Mehmet", "Zeynep", "Can", "Elif"], yasaklar: [[0, 1]] };

async function olustur() {
  const r = await oku(await olusturPost(istek(GIRDI)));
  expect(r.durum).toBe(200);
  return r.veri as { cekilisId: string; yonetimAnahtari: string };
}

describe("API", () => {
  it("oluştur → yönet → aç akışı", async () => {
    const { cekilisId, yonetimAnahtari } = await olustur();
    const y = await oku(await yonetPost(istek({ cekilisId, yonetimAnahtari })));
    expect(y.durum).toBe(200);
    expect(y.veri.katilimcilar).toHaveLength(5);
    const k = y.veri.katilimcilar[0];
    const a = await oku(await acPost(istek({ katilimciId: k.id, anahtar: k.anahtar })));
    expect(a).toMatchObject({ durum: 200, veri: { durum: "pin-belirle", baslik: "Test" } });
  });

  it("yanıtlar önbelleğe alınmaz", async () => {
    const r = await olusturPost(istek(GIRDI));
    expect(r.headers.get("cache-control")).toContain("no-store");
    const a = await acPost(istek({ katilimciId: "x", anahtar: "y" }));
    expect(a.headers.get("cache-control")).toContain("no-store");
  });

  it("oluşturma hataları", async () => {
    expect(await oku(await olusturPost(istek("{bozuk", true)))).toMatchObject({ durum: 400, veri: { hata: "bicim" } });
    expect(await oku(await olusturPost(istek({ isimler: ["A", "B"], yasaklar: [] })))).toMatchObject({
      durum: 400,
      veri: { hata: "az-kisi" },
    });
    expect(
      await oku(await olusturPost(istek({ isimler: ["A", "B", "C"], yasaklar: [[0, 1]] }))),
    ).toMatchObject({ durum: 422, veri: { hata: "imkansiz" } });
  });

  it("yönetim: yanlış anahtar ve biçimsiz gövde", async () => {
    const { cekilisId } = await olustur();
    expect((await yonetPost(istek({ cekilisId, yonetimAnahtari: "yanlis" }))).status).toBe(404);
    expect((await yonetPost(istek({ cekilisId: 5 }))).status).toBe(400);
    expect((await silPost(istek({ cekilisId, yonetimAnahtari: "yanlis" }))).status).toBe(404);
  });

  it("sil", async () => {
    const { cekilisId, yonetimAnahtari } = await olustur();
    expect(await oku(await silPost(istek({ cekilisId, yonetimAnahtari })))).toMatchObject({
      durum: 200,
      veri: { tamam: true },
    });
    expect((await yonetPost(istek({ cekilisId, yonetimAnahtari }))).status).toBe(404);
  });

  it("aç: geçersiz link 200 ile durum döner, biçimsiz gövde 400", async () => {
    expect(await oku(await acPost(istek({ katilimciId: "x", anahtar: "y" })))).toMatchObject({
      durum: 200,
      veri: { durum: "gecersiz" },
    });
    expect((await acPost(istek({ katilimciId: "x", anahtar: "y", pin: 1234 }))).status).toBe(400);
    expect((await acPost(istek("[]", true))).status).toBe(400);
  });
});
