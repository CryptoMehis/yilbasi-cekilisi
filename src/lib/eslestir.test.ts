import { describe, expect, it } from "vitest";
import { eslestir } from "./eslestir";

type Yasak = readonly [number, number];

function gecerliMi(p: number[] | null, n: number, yasaklar: readonly Yasak[]): boolean {
  if (!p || p.length !== n) return false;
  if (new Set(p).size !== n) return false;
  for (let i = 0; i < n; i++) {
    if (p[i] < 0 || p[i] >= n || p[i] === i) return false;
  }
  for (const [a, b] of yasaklar) {
    if (p[a] === b || p[b] === a) return false;
  }
  return true;
}

describe("eslestir", () => {
  it("yasaksız gruplarda hep geçerli permütasyon üretir", () => {
    for (let n = 3; n <= 50; n++) {
      for (let t = 0; t < 200 / 10; t++) {
        expect(gecerliMi(eslestir(n, []), n, [])).toBe(true);
      }
    }
  });

  it("yasak çiftleri iki yönde de uygular", () => {
    const yasaklar: Yasak[] = [
      [0, 1],
      [2, 3],
    ];
    for (let t = 0; t < 500; t++) {
      expect(gecerliMi(eslestir(4, yasaklar), 4, yasaklar)).toBe(true);
    }
  });

  it("3 kişide bir yasak çift imkânsızdır", () => {
    expect(eslestir(3, [[0, 1]])).toBeNull();
  });

  it("birinin herkese yasaklı olduğu durum imkânsızdır", () => {
    expect(
      eslestir(4, [
        [0, 1],
        [0, 2],
        [0, 3],
      ]),
    ).toBeNull();
  });

  it("yoğun yasaklı 50 kişide hızlı sonuç verir", () => {
    // Herkes yalnız i+1 ve i-1 (mod n) dışındaki herkese yasaklı → tek seçenekli döngüler.
    const n = 50;
    const yasaklar: Yasak[] = [];
    for (let a = 0; a < n; a++) {
      for (let b = a + 1; b < n; b++) {
        const komsu = b === a + 1 || (a === 0 && b === n - 1);
        if (!komsu) yasaklar.push([a, b]);
      }
    }
    const bas = performance.now();
    const p = eslestir(n, yasaklar);
    expect(performance.now() - bas).toBeLessThan(100);
    expect(gecerliMi(p, n, yasaklar)).toBe(true);
  });

  it("yoğun yasakla imkânsız 50 kişi de hızlı biter", () => {
    const n = 50;
    const yasaklar: Yasak[] = [];
    for (let b = 1; b < n; b++) yasaklar.push([0, b]);
    const bas = performance.now();
    expect(eslestir(n, yasaklar)).toBeNull();
    expect(performance.now() - bas).toBeLessThan(100);
  });

  it("sonuçlar rastgele dağılır", () => {
    const sayac = [0, 0, 0, 0];
    for (let t = 0; t < 2000; t++) sayac[eslestir(4, [])![0]]++;
    for (const alici of [1, 2, 3]) expect(sayac[alici]).toBeGreaterThan(400);
  });

  it("sabit rastgele kaynağıyla deterministik ve geçerli", () => {
    const sifir = () => 0;
    const a = eslestir(6, [[0, 1]], sifir);
    expect(gecerliMi(a, 6, [[0, 1]])).toBe(true);
    expect(eslestir(6, [[0, 1]], sifir)).toEqual(a);
  });
});
