import { randomInt } from "node:crypto";

type Rastgele = (ust: number) => number;

const varsayilanRastgele: Rastgele = (ust) => randomInt(0, ust);

function karistir<T>(dizi: T[], rastgele: Rastgele): T[] {
  for (let i = dizi.length - 1; i > 0; i--) {
    const j = rastgele(i + 1);
    [dizi[i], dizi[j]] = [dizi[j], dizi[i]];
  }
  return dizi;
}

/**
 * Hediye eşleştirmesi: `p[i]`, i'nin hediye alacağı kişinin indeksidir.
 * Kimse kendine çıkmaz; her yasak `[a, b]` iki yönde de uygulanır.
 * Rastgele sıralı Kuhn (artırıcı yol) iki parçalı eşlemesi — her zaman polinom
 * zamanlı. Tam eşleme yoksa `null`.
 */
export function eslestir(
  n: number,
  yasaklar: ReadonlyArray<readonly [number, number]>,
  rastgele: Rastgele = varsayilanRastgele,
): number[] | null {
  const yasak = Array.from({ length: n }, () => new Set<number>());
  for (const [a, b] of yasaklar) {
    yasak[a].add(b);
    yasak[b].add(a);
  }

  const adaylar: number[][] = [];
  for (let v = 0; v < n; v++) {
    const liste: number[] = [];
    for (let a = 0; a < n; a++) if (a !== v && !yasak[v].has(a)) liste.push(a);
    adaylar.push(karistir(liste, rastgele));
  }

  const alanin = new Array<number>(n).fill(-1); // alanin[a] = a'ya veren kişi

  function dene(v: number, ziyaret: boolean[]): boolean {
    for (const a of adaylar[v]) {
      if (ziyaret[a]) continue;
      ziyaret[a] = true;
      if (alanin[a] === -1 || dene(alanin[a], ziyaret)) {
        alanin[a] = v;
        return true;
      }
    }
    return false;
  }

  const verenler = karistir(Array.from({ length: n }, (_, i) => i), rastgele);
  for (const v of verenler) {
    if (!dene(v, new Array<boolean>(n).fill(false))) return null;
  }

  const p = new Array<number>(n);
  for (let a = 0; a < n; a++) p[alanin[a]] = a;
  return p;
}
