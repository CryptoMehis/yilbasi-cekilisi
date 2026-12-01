import type { Dil } from "./dil";
import type { Butce } from "./dogrulama";

const YEREL: Record<Dil, string> = { tr: "tr-TR", en: "en-US" };

/** "₺300 – ₺500", "En az ₺300", "Up to $50"… */
export function butceYaz(b: Butce, dil: Dil): string {
  const bicim = new Intl.NumberFormat(YEREL[dil], {
    style: "currency",
    currency: b.para,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: 0,
  });
  if (b.alt !== null && b.ust !== null) {
    return b.alt === b.ust ? bicim.format(b.alt) : `${bicim.format(b.alt)} – ${bicim.format(b.ust)}`;
  }
  if (b.alt !== null) return dil === "tr" ? `En az ${bicim.format(b.alt)}` : `At least ${bicim.format(b.alt)}`;
  return dil === "tr" ? `En çok ${bicim.format(b.ust ?? 0)}` : `Up to ${bicim.format(b.ust ?? 0)}`;
}
