export type ParcaTuru = "konfeti" | "kar" | "hediye";

export type Parca = {
  tur: ParcaTuru;
  /** yatay savrulma, vw */
  dx: number;
  /** ilk fırlama yüksekliği, vh (negatif = yukarı) */
  dy: number;
  /** son düşüş, vh */
  dusus: number;
  /** derece */
  donus: number;
  /** ms */
  sure: number;
  /** ms */
  gecikme: number;
  /** px */
  boyut: number;
  renk: string;
};

const RENKLER = ["#b81d34", "#e9b949", "#fff8ea", "#2f7a55"];

/** Sayfa açılışında dağılan parçalar. `rastgele` testte tohumlanır. */
export function parcalarUret(adet: number, rastgele: () => number = Math.random): Parca[] {
  const ara = (alt: number, ust: number) => alt + rastgele() * (ust - alt);
  return Array.from({ length: adet }, () => {
    const r = rastgele();
    const tur: ParcaTuru = r < 0.45 ? "konfeti" : r < 0.75 ? "kar" : "hediye";
    return {
      tur,
      dx: ara(-48, 48),
      dy: ara(-34, -4),
      dusus: ara(60, 95),
      donus: ara(-540, 540),
      sure: Math.round(ara(2400, 3600)),
      gecikme: Math.round(ara(0, 300)),
      boyut: tur === "konfeti" ? ara(7, 12) : tur === "kar" ? ara(14, 22) : ara(18, 26),
      renk: RENKLER[Math.floor(rastgele() * RENKLER.length)],
    };
  });
}
