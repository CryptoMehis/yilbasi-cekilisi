import { describe, expect, it } from "vitest";
import { yanitiIsle, type Ekran } from "./kisiEkrani";
import { HATA_METNI, METIN } from "./metinler";

const yukleniyor: Ekran = { tur: "yukleniyor" };
const pinGir: Ekran = { tur: "pin-gir", baslik: "", acilis: "2026-12-01T10:00:00.000Z", toplamYanlis: 0 };

describe("yanitiIsle", () => {
  it("ilk yüklemede ağ hatası tekrar denenebilir hata ekranı açar", () => {
    expect(yanitiIsle(yukleniyor, "ag-hatasi").ekran).toEqual({ tur: "hata", metin: HATA_METNI.ag });
  });

  it("ilk yüklemede 5xx yanıtı 'link geçersiz' değil hata ekranıdır", () => {
    const s = yanitiIsle(yukleniyor, { durumKodu: 500, veri: null });
    expect(s.ekran.tur).toBe("hata");
  });

  it("PIN formundayken ağ hatası formu korur ve uyarı gösterir", () => {
    const s = yanitiIsle(pinGir, "ag-hatasi");
    expect(s.ekran).toBe(pinGir);
    expect(s.uyari).toBe(HATA_METNI.ag);
  });

  it("geçersiz durum link geçersiz ekranıdır", () => {
    expect(yanitiIsle(yukleniyor, { durumKodu: 200, veri: { durum: "gecersiz" } }).ekran).toEqual({
      tur: "gecersiz",
    });
  });

  it("isim gösterildikten sonra gelen geç bir pin-gerekli yanıtı ekranı değiştirmez", () => {
    const goster: Ekran = {
      tur: "goster",
      sonuc: { durum: "goster", baslik: "", alici: "Zeynep", acilis: "x", toplamYanlis: 0, ilkKez: true },
    };
    const s = yanitiIsle(goster, {
      durumKodu: 200,
      veri: { durum: "pin-gerekli", baslik: "", acilis: "x", toplamYanlis: 0 },
    });
    expect(s.ekran).toBe(goster);
  });

  it("yanlış PIN sayacı günceller ve PIN alanını temizler", () => {
    const s = yanitiIsle(pinGir, { durumKodu: 200, veri: { durum: "yanlis", toplamYanlis: 2, bekleme: null } });
    expect(s).toEqual({ ekran: { ...pinGir, toplamYanlis: 2 }, uyari: METIN.pinYanlis, pinTemizle: true });
  });
});
