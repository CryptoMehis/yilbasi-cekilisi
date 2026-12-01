import { describe, expect, it } from "vitest";
import { dilBelirle } from "./dil";

describe("dilBelirle", () => {
  it("çerez seçimi her şeyden önce gelir", () => {
    expect(dilBelirle("en", "tr-TR,tr;q=0.9")).toBe("en");
    expect(dilBelirle("tr", "en-US,en;q=0.9")).toBe("tr");
  });

  it("çerez yoksa tarayıcının ilk tercihi Türkçeyse Türkçe", () => {
    expect(dilBelirle(undefined, "tr-TR,tr;q=0.9,en;q=0.8")).toBe("tr");
    expect(dilBelirle(undefined, "TR")).toBe("tr");
  });

  it("çerez yoksa ve tarayıcı Türkçe değilse İngilizce", () => {
    expect(dilBelirle(undefined, "en-US,en;q=0.9,tr;q=0.8")).toBe("en");
    expect(dilBelirle(undefined, "de-DE")).toBe("en");
  });

  it("hiç bilgi yoksa ya da çerez bozuksa Türkçe", () => {
    expect(dilBelirle(undefined, null)).toBe("tr");
    expect(dilBelirle("fr", null)).toBe("tr");
    expect(dilBelirle("xx", "en-US")).toBe("en");
  });
});
