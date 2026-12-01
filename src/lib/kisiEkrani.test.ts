import { describe, expect, it } from "vitest";
import { yanitiIsle, type Ekran } from "./kisiEkrani";
import { sozluk } from "./metinler";

const m = sozluk("tr");
const en = sozluk("en");

const yukleniyor: Ekran = { tur: "yukleniyor" };
const pinGir: Ekran = { tur: "pin-gir", baslik: "", acilis: "2026-12-01T10:00:00.000Z", toplamYanlis: 0 };

describe("yanitiIsle", () => {
  it("ilk yüklemede ağ hatası tekrar denenebilir hata ekranı açar", () => {
    expect(yanitiIsle(yukleniyor, "ag-hatasi", m).ekran).toEqual({ tur: "hata", metin: m.hata.ag });
  });

  it("ilk yüklemede 5xx yanıtı 'link geçersiz' değil hata ekranıdır", () => {
    const s = yanitiIsle(yukleniyor, { durumKodu: 500, veri: null }, m);
    expect(s.ekran.tur).toBe("hata");
  });

  it("PIN formundayken ağ hatası formu korur ve uyarı gösterir", () => {
    const s = yanitiIsle(pinGir, "ag-hatasi", m);
    expect(s.ekran).toBe(pinGir);
    expect(s.uyari).toBe(m.hata.ag);
  });

  it("geçersiz durum link geçersiz ekranıdır", () => {
    expect(yanitiIsle(yukleniyor, { durumKodu: 200, veri: { durum: "gecersiz" } }, m).ekran).toEqual({
      tur: "gecersiz",
    });
  });

  it("isim gösterildikten sonra gelen geç bir pin-gerekli yanıtı ekranı değiştirmez", () => {
    const goster: Ekran = {
      tur: "goster",
      sonuc: { durum: "goster", baslik: "", alici: "Zeynep", acilis: "x", toplamYanlis: 0, ilkKez: true, butce: null },
    };
    const s = yanitiIsle(goster, {
      durumKodu: 200,
      veri: { durum: "pin-gerekli", baslik: "", acilis: "x", toplamYanlis: 0 },
    }, m);
    expect(s.ekran).toBe(goster);
  });

  it("yanlış PIN sayacı günceller ve PIN alanını temizler", () => {
    const s = yanitiIsle(pinGir, { durumKodu: 200, veri: { durum: "yanlis", toplamYanlis: 2, bekleme: null } }, m);
    expect(s).toEqual({ ekran: { ...pinGir, toplamYanlis: 2 }, uyari: m.pinYanlis, pinTemizle: true });
  });

  it("uyarıyı verilen sözlüğün dilinde yazar", () => {
    expect(yanitiIsle(pinGir, "ag-hatasi", en).uyari).toBe(en.hata.ag);
  });
});
