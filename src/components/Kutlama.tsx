"use client";

import { useEffect, useState } from "react";
import { parcalarUret, type Parca } from "@/lib/kutlama";

const ADET = 70;

function Sekil({ p }: { p: Parca }) {
  if (p.tur === "hediye") return <span style={{ fontSize: p.boyut }}>🎁</span>;
  if (p.tur === "kar") return <span style={{ fontSize: p.boyut, color: "#ffffff" }}>❄</span>;
  return (
    <span
      style={{ display: "block", width: p.boyut * 0.55, height: p.boyut, background: p.renk, borderRadius: 1 }}
    />
  );
}

/**
 * Bileşen ekrana geldiğinde bir kez: konfeti, kar tanesi ve küçük hediyeler etrafa dağılır.
 * Sayfa açılışında (layout) ve kâğıttaki isim göründüğünde (kişi sayfası) kullanılır.
 * `baslangic`: patlamanın başlaması için beklenecek süre (ms).
 */
export function Kutlama({ baslangic = 0 }: { baslangic?: number }) {
  const [parcalar, setParcalar] = useState<Parca[]>([]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- rastgele parçalar yalnız istemcide üretilir
    setParcalar(parcalarUret(ADET));
    const sayac = setTimeout(() => setParcalar([]), 4200 + baslangic);
    return () => clearTimeout(sayac);
  }, [baslangic]);

  if (parcalar.length === 0) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {parcalar.map((p, i) => (
        <span
          key={i}
          className="kutlama-parca"
          style={
            {
              "--dx": `${p.dx}vw`,
              "--dy": `${p.dy}vh`,
              "--dusus": `${p.dusus}vh`,
              "--donus": `${p.donus}deg`,
              animationDuration: `${p.sure}ms`,
              animationDelay: `${p.gecikme + baslangic}ms`,
            } as React.CSSProperties
          }
        >
          <Sekil p={p} />
        </span>
      ))}
    </div>
  );
}
