import { HATA_METNI, METIN, tarihYaz } from "./metinler";
import type { AcSonucu } from "./servis";

export type Ekran =
  | { tur: "yukleniyor" }
  | { tur: "hata"; metin: string }
  | { tur: "gecersiz" }
  | { tur: "pin-belirle"; baslik: string }
  | { tur: "pin-gir"; baslik: string; acilis: string; toplamYanlis: number }
  | { tur: "goster"; sonuc: Extract<AcSonucu, { durum: "goster" }> };

export type Gecis = { ekran: Ekran; uyari: string | null; pinTemizle: boolean };

type Yanit = { durumKodu: number; veri: AcSonucu | null } | "ag-hatasi";

/** `/api/ac` yanıtına göre kişi sayfasının sonraki ekranı. */
export function yanitiIsle(onceki: Ekran, yanit: Yanit): Gecis {
  const kal = (uyari: string | null, pinTemizle = false): Gecis => ({ ekran: onceki, uyari, pinTemizle });
  const git = (ekran: Ekran): Gecis => ({ ekran, uyari: null, pinTemizle: false });

  if (yanit === "ag-hatasi" || yanit.durumKodu !== 200 || !yanit.veri) {
    return onceki.tur === "yukleniyor" || onceki.tur === "hata"
      ? git({ tur: "hata", metin: HATA_METNI.ag })
      : kal(HATA_METNI.ag);
  }

  // İsim bir kez gösterildiyse geç gelen yanıtlar ekranı değiştirmez.
  if (onceki.tur === "goster") return kal(null);

  const v = yanit.veri;
  switch (v.durum) {
    case "gecersiz":
      return git({ tur: "gecersiz" });
    case "pin-belirle":
      return git({ tur: "pin-belirle", baslik: v.baslik });
    case "pin-gerekli":
      return git({ tur: "pin-gir", baslik: v.baslik, acilis: v.acilis, toplamYanlis: v.toplamYanlis });
    case "goster":
      return git({ tur: "goster", sonuc: v });
    case "pin-bicim":
      return kal(METIN.pinBicim);
    case "yanlis":
      return {
        ekran: onceki.tur === "pin-gir" ? { ...onceki, toplamYanlis: v.toplamYanlis } : onceki,
        uyari: v.bekleme ? METIN.bekle(tarihYaz(v.bekleme)) : METIN.pinYanlis,
        pinTemizle: true,
      };
    case "bekle":
      return kal(METIN.bekle(tarihYaz(v.bitis)), true);
  }
}
