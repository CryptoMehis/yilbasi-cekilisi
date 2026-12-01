import { describe, expect, it } from "vitest";
import {
  ALICI_DOLGU,
  coz,
  ozet,
  pinDogrula,
  pinOzeti,
  rastgeleAnahtar,
  rastgeleKimlik,
  sabitZamanEsit,
  sifrele,
} from "./sifre";

const BASE64URL = /^[A-Za-z0-9_-]+$/;

describe("rastgele değerler", () => {
  it("anahtar 32 bayt base64url ve her seferinde farklı", () => {
    const a = rastgeleAnahtar();
    expect(a).toHaveLength(43);
    expect(a).toMatch(BASE64URL);
    expect(rastgeleAnahtar()).not.toBe(a);
  });

  it("kimlik 16 bayt base64url", () => {
    const k = rastgeleKimlik();
    expect(k).toHaveLength(22);
    expect(k).toMatch(BASE64URL);
  });
});

describe("ozet", () => {
  it("SHA-256 hex üretir", () => {
    expect(ozet("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });
});

describe("sifrele / coz", () => {
  it("Türkçe isim gidiş-dönüş", () => {
    const k = rastgeleAnahtar();
    const s = sifrele(k, "alici", "Şükrü Öğüt", ALICI_DOLGU);
    expect(s).toMatch(BASE64URL);
    expect(s).not.toContain("Şükrü");
    expect(coz(k, "alici", s)).toBe("Şükrü Öğüt");
  });

  it("dolgu ile kısa ve uzun isimler aynı uzunlukta", () => {
    const k = rastgeleAnahtar();
    const kisa = sifrele(k, "alici", "Al", ALICI_DOLGU);
    const uzun = sifrele(k, "alici", "Abdurrahmangazi", ALICI_DOLGU);
    expect(kisa.length).toBe(uzun.length);
  });

  it("dolgusuz şifreleme de çözülür", () => {
    const k = rastgeleAnahtar();
    const icerik = rastgeleAnahtar();
    expect(coz(k, "yonetim:x", sifrele(k, "yonetim:x", icerik))).toBe(icerik);
  });

  it("farklı anahtarla çözülemez", () => {
    const s = sifrele(rastgeleAnahtar(), "alici", "Ayşe", ALICI_DOLGU);
    expect(() => coz(rastgeleAnahtar(), "alici", s)).toThrow();
  });

  it("aynı anahtar farklı bağlamla çözülemez", () => {
    const k = rastgeleAnahtar();
    const s = sifrele(k, "alici", "Ayşe", ALICI_DOLGU);
    expect(() => coz(k, "baska", s)).toThrow();
  });

  it("dolgudan uzun metin hata verir", () => {
    expect(() => sifrele(rastgeleAnahtar(), "x", "a".repeat(161), 160)).toThrow();
  });
});

describe("PIN", () => {
  it("doğru PIN doğrulanır, yanlış PIN reddedilir", () => {
    const k = pinOzeti("1234");
    expect(pinDogrula("1234", k)).toBe(true);
    expect(pinDogrula("1235", k)).toBe(false);
  });

  it("aynı PIN'in iki özeti farklı (tuz)", () => {
    expect(pinOzeti("1234")).not.toBe(pinOzeti("1234"));
  });

  it("bozuk kayıt false döner", () => {
    expect(pinDogrula("1234", "bozuk")).toBe(false);
  });
});

describe("sabitZamanEsit", () => {
  it("eşit ve farklı uzunluklu dizeler", () => {
    expect(sabitZamanEsit("ab", "ab")).toBe(true);
    expect(sabitZamanEsit("ab", "ac")).toBe(false);
    expect(sabitZamanEsit("ab", "abc")).toBe(false);
  });
});
