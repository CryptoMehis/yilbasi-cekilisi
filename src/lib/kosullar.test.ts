import { describe, expect, it } from "vitest";
import { KOSULLAR_GUNCELLEME, kosullar } from "./kosullar";
import { REKLAM_EPOSTA } from "./reklam";

describe("kullanım şartları", () => {
  it("iki dilde aynı sayıda bölüm, hiçbiri boş değil", () => {
    const tr = kosullar("tr");
    const en = kosullar("en");
    expect(tr.bolumler.length).toBeGreaterThanOrEqual(8);
    expect(en.bolumler.length).toBe(tr.bolumler.length);
    for (const b of [...tr.bolumler, ...en.bolumler]) {
      expect(b.baslik).not.toBe("");
      expect(b.paragraflar.length).toBeGreaterThan(0);
    }
  });

  it("iletişim adresi, saklama süresi ve çerez bilgisi yer alır", () => {
    const duz = (d: "tr" | "en") =>
      kosullar(d).bolumler.flatMap((b) => [b.baslik, ...b.paragraflar]).join("\n");
    expect(duz("tr")).toContain(REKLAM_EPOSTA);
    expect(duz("en")).toContain(REKLAM_EPOSTA);
    expect(duz("tr")).toContain("60 gün");
    expect(duz("en")).toContain("60 days");
    expect(duz("tr")).toMatch(/çerez/i);
    expect(duz("en")).toMatch(/cookie/i);
    expect(duz("tr")).toContain("KVKK");
  });

  it("güncelleme tarihi geçerli bir ISO tarih", () => {
    expect(Number.isNaN(Date.parse(KOSULLAR_GUNCELLEME))).toBe(false);
  });
});
