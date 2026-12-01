import { afterEach, describe, expect, it } from "vitest";
import { hashOku } from "./istemci";

const kuresel = globalThis as unknown as { location?: { hash: string } };

describe("hashOku", () => {
  afterEach(() => {
    delete kuresel.location;
  });

  it("anahtarı # sonrasından okur", () => {
    kuresel.location = { hash: "#abc_-123" };
    expect(hashOku()).toBe("abc_-123");
  });

  it("# yoksa boş", () => {
    kuresel.location = { hash: "" };
    expect(hashOku()).toBe("");
  });

  it("bozuk yüzde kodlamasında hata fırlatmaz, boş döner", () => {
    kuresel.location = { hash: "#abc%E0%A4%A" };
    expect(hashOku()).toBe("");
  });
});
