import { describe, expect, it } from "vitest";
import { butceYaz } from "./butce";

describe("butceYaz", () => {
  it("Türkçe: aralık, yalnız alt, yalnız üst, eşit uçlar", () => {
    expect(butceYaz({ alt: 300, ust: 500, para: "TRY" }, "tr")).toBe("₺300 – ₺500");
    expect(butceYaz({ alt: 1500, ust: null, para: "TRY" }, "tr")).toBe("En az ₺1.500");
    expect(butceYaz({ alt: null, ust: 500, para: "EUR" }, "tr")).toBe("En çok €500");
    expect(butceYaz({ alt: 400, ust: 400, para: "TRY" }, "tr")).toBe("₺400");
  });

  it("İngilizce", () => {
    expect(butceYaz({ alt: 20, ust: 1500, para: "USD" }, "en")).toBe("$20 – $1,500");
    expect(butceYaz({ alt: 20, ust: null, para: "GBP" }, "en")).toBe("At least £20");
    expect(butceYaz({ alt: null, ust: 50, para: "TRY" }, "en")).toBe("Up to ₺50");
  });
});
