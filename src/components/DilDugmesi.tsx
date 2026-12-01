"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { DIL_CEREZI } from "@/lib/dil";
import { useDil } from "./DilSaglayici";

/** Sağ üstteki dil düğmesi: seçimi bir yıl hatırlar, sayfadaki yazılanları silmeden dili değiştirir. */
export function DilDugmesi() {
  const { dil, m } = useDil();
  const router = useRouter();
  const [bekliyor, gecis] = useTransition();
  const diger = dil === "tr" ? "en" : "tr";

  return (
    <button
      type="button"
      lang={diger}
      aria-label={m.dilDugmesi.etiket}
      disabled={bekliyor}
      onClick={() => {
        document.cookie = `${DIL_CEREZI}=${diger}; path=/; max-age=31536000; samesite=lax`;
        gecis(() => router.refresh());
      }}
      className="dugme-ince bg-cam-koyu/60 disabled:opacity-60"
    >
      {m.dilDugmesi.metin}
    </button>
  );
}
