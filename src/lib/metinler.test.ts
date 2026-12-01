import { describe, expect, it } from "vitest";
import { sozluk } from "./metinler";

function anahtarlar(nesne: object, onek = ""): string[] {
  return Object.entries(nesne).flatMap(([k, v]) =>
    v && typeof v === "object" ? anahtarlar(v, `${onek}${k}.`) : [`${onek}${k}`],
  );
}

describe("sözlük", () => {
  it("İngilizce sözlük Türkçe ile aynı anahtarlara sahip ve boş metin yok", () => {
    const tr = sozluk("tr");
    const en = sozluk("en");
    expect(anahtarlar(en).sort()).toEqual(anahtarlar(tr).sort());
    for (const s of [tr, en]) {
      for (const [k, v] of Object.entries(s.hata)) expect(v, k).not.toBe("");
    }
  });

  it("tarihi dile göre yazar", () => {
    const iso = "2026-12-01T18:11:00.000Z";
    expect(sozluk("tr").tarih(iso)).toMatch(/Aralık 2026/);
    expect(sozluk("en").tarih(iso)).toMatch(/December 2026/);
  });

  it("İngilizce metinler Türkçe karakter içermez", () => {
    const en = sozluk("en");
    const duz = anahtarlar(en)
      .filter((yol) => !yol.startsWith("dilDugmesi.")) // "Türkçe" düğmesi Türkçe yazılır
      .map((yol) => yol.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], en))
      .filter((v): v is string => typeof v === "string");
    for (const metin of duz) expect(metin).not.toMatch(/[çğıöşüÇĞİÖŞÜ]/);
  });
});
