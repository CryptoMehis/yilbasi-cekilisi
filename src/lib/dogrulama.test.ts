import { describe, expect, it } from "vitest";
import { girdiyiDogrula, isimTemizle, pinGecerli } from "./dogrulama";

function hata(ham: unknown) {
  const s = girdiyiDogrula(ham);
  return s.tamam ? null : s.hata;
}

const uc = ["Ayşe", "Mehmet", "Zeynep"];

describe("girdiyiDogrula", () => {
  it("geçerli girdiyi temizleyip kabul eder", () => {
    const s = girdiyiDogrula({ baslik: "  Okul 2026 ", isimler: [" Ayşe ", "Mehmet  Can", "Zeynep"], yasaklar: [[0, 1]] });
    expect(s).toEqual({
      tamam: true,
      deger: { baslik: "Okul 2026", isimler: ["Ayşe", "Mehmet Can", "Zeynep"], yasaklar: [[0, 1]], butce: null },
    });
  });

  it("başlık yoksa boş dize", () => {
    const s = girdiyiDogrula({ isimler: uc, yasaklar: [] });
    expect(s.tamam && s.deger.baslik).toBe("");
  });

  it("kişi sayısı sınırları", () => {
    expect(hata({ isimler: ["A", "B"], yasaklar: [] })).toBe("az-kisi");
    const elliBir = Array.from({ length: 51 }, (_, i) => `Kişi ${i}`);
    expect(hata({ isimler: elliBir, yasaklar: [] })).toBe("cok-kisi");
    expect(hata({ isimler: elliBir.slice(0, 50), yasaklar: [] })).toBeNull();
  });

  it("Türkçe büyük/küçük harf ve boşluk farkı aynı isim sayılır", () => {
    expect(hata({ isimler: ["İrem", "irem", "Ali"], yasaklar: [] })).toBe("isim-tekrar");
    expect(hata({ isimler: ["IŞIL", "ışıl", "Ali"], yasaklar: [] })).toBe("isim-tekrar");
    expect(hata({ isimler: ["Ali ", "Ali", "Veli"], yasaklar: [] })).toBe("isim-tekrar");
    expect(hata({ isimler: ["Irmak", "İrmak", "Ali"], yasaklar: [] })).toBeNull();
  });

  it("isim uzunluğu", () => {
    expect(hata({ isimler: ["   ", "A", "B"], yasaklar: [] })).toBe("isim-bos");
    expect(hata({ isimler: ["a".repeat(41), "A", "B"], yasaklar: [] })).toBe("isim-uzun");
    expect(hata({ isimler: ["ş".repeat(40), "A", "B"], yasaklar: [] })).toBeNull();
  });

  it("yasak çiftleri doğrulanır ve tekilleştirilir", () => {
    for (const y of [[0, 0], [0, 9], [-1, 1], [0.5, 1], ["0", 1], [0]]) {
      expect(hata({ isimler: uc, yasaklar: [y] })).toBe("yasak-gecersiz");
    }
    const s = girdiyiDogrula({ isimler: uc, yasaklar: [[0, 1], [1, 0], [0, 1]] });
    expect(s.tamam && s.deger.yasaklar).toEqual([[0, 1]]);
  });

  it("başlık uzunluğu", () => {
    expect(hata({ baslik: "x".repeat(61), isimler: uc, yasaklar: [] })).toBe("baslik-uzun");
  });

  it("biçimsiz girdi", () => {
    for (const ham of [null, "x", 5, {}, { isimler: "a", yasaklar: [] }, { isimler: uc }, { isimler: [1, 2, 3], yasaklar: [] }, { baslik: 5, isimler: uc, yasaklar: [] }]) {
      expect(hata(ham)).toBe("bicim");
    }
  });
});

describe("bütçe", () => {
  const temel = { isimler: uc, yasaklar: [] };
  const butce = (b: unknown) => {
    const s = girdiyiDogrula({ ...temel, butce: b });
    return s.tamam ? s.deger.butce : s.hata;
  };

  it("bütçe yoksa ya da iki uç da boşsa null", () => {
    expect(butce(undefined)).toBeNull();
    expect(butce(null)).toBeNull();
    expect(butce({ alt: null, ust: null, para: "TRY" })).toBeNull();
  });

  it("alt ve üst tutar, para birimi varsayılanı TRY", () => {
    expect(butce({ alt: 300, ust: 500 })).toEqual({ alt: 300, ust: 500, para: "TRY" });
    expect(butce({ alt: 300, para: "EUR" })).toEqual({ alt: 300, ust: null, para: "EUR" });
    expect(butce({ ust: 1000, para: "USD" })).toEqual({ alt: null, ust: 1000, para: "USD" });
    expect(butce({ alt: 0, ust: 0 })).toEqual({ alt: 0, ust: 0, para: "TRY" });
  });

  it("geçersiz bütçeler", () => {
    for (const b of [
      { alt: 500, ust: 300 },
      { alt: -1 },
      { ust: 10_000_001 },
      { alt: 12.5 },
      { alt: "300" },
      { alt: 300, para: "JPY" },
      "300",
    ]) {
      expect(butce(b), JSON.stringify(b)).toBe("butce-gecersiz");
    }
  });
});

describe("isimTemizle", () => {
  it("kontrol karakterlerini siler ve boşlukları tekler", () => {
    expect(isimTemizle("Ay\u0000şe")).toBe("Ayşe");
    expect(isimTemizle("  Can \t  Er \n")).toBe("Can Er");
  });
});

describe("pinGecerli", () => {
  it("yalnız tam 4 rakam", () => {
    expect(pinGecerli("0420")).toBe(true);
    for (const p of ["12a4", "123", "12345", 1234, "١٢٣٤", " 123", undefined]) {
      expect(pinGecerli(p)).toBe(false);
    }
  });
});
