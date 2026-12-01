import { describe, expect, it } from "vitest";
import { parcalarUret } from "./kutlama";

function tohumlu(tohum: number) {
  let s = tohum;
  return () => {
    s = (s * 1103515245 + 12345) % 2 ** 31;
    return s / 2 ** 31;
  };
}

describe("parcalarUret", () => {
  it("istenen sayıda parça, üç tür de var", () => {
    const p = parcalarUret(70, tohumlu(1));
    expect(p).toHaveLength(70);
    const turler = new Set(p.map((x) => x.tur));
    expect(turler).toEqual(new Set(["konfeti", "kar", "hediye"]));
  });

  it("türlerin payı yaklaşık konfeti %45, kar %30, hediye %25", () => {
    const p = parcalarUret(1000, tohumlu(7));
    const say = (t: string) => p.filter((x) => x.tur === t).length;
    expect(say("konfeti")).toBeGreaterThan(380);
    expect(say("konfeti")).toBeLessThan(520);
    expect(say("kar")).toBeGreaterThan(230);
    expect(say("hediye")).toBeGreaterThan(180);
  });

  it("değerler ekranda kalacak sınırlar içinde", () => {
    for (const x of parcalarUret(500, tohumlu(3))) {
      expect(Math.abs(x.dx)).toBeLessThanOrEqual(48); // vw
      expect(x.dy).toBeLessThanOrEqual(-4); // vh, yukarı fırlar
      expect(x.dy).toBeGreaterThanOrEqual(-34);
      expect(x.dusus).toBeGreaterThanOrEqual(60);
      expect(x.sure).toBeGreaterThanOrEqual(2400);
      expect(x.sure).toBeLessThanOrEqual(3600);
      expect(x.gecikme).toBeLessThanOrEqual(300);
    }
  });

  it("aynı tohumla aynı sonuç", () => {
    expect(parcalarUret(20, tohumlu(9))).toEqual(parcalarUret(20, tohumlu(9)));
  });
});
