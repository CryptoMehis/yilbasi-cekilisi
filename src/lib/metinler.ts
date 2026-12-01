import type { HataKodu } from "./dogrulama";

export const HATA_METNI: Record<HataKodu | "imkansiz" | "sinir" | "ag", string> = {
  bicim: "Form okunamadı. Sayfayı yenileyip tekrar dene.",
  "az-kisi": "En az 3 kişi gerekli.",
  "cok-kisi": "En fazla 50 kişi eklenebilir.",
  "isim-bos": "Boş isim satırı var. Doldur ya da sil.",
  "isim-uzun": "İsimler en fazla 40 karakter olabilir.",
  "isim-tekrar": "Aynı isim iki kez yazılmış. Birini değiştir, örneğin soyadının baş harfini ekle.",
  "baslik-uzun": "Başlık en fazla 60 karakter olabilir.",
  "yasak-gecersiz": "Eşleşmemesi gereken çiftlerden biri hatalı. Listeden kaldırıp yeniden ekle.",
  imkansiz: "Bu kısıtlarla çekiliş yapılamıyor. Birkaç kısıtı kaldırıp tekrar dene.",
  sinir: "Bu bağlantıdan çok fazla çekiliş oluşturuldu. Bir saat sonra tekrar dene.",
  ag: "Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.",
};

export const METIN = {
  siteAdi: "Yılbaşı Çekilişi",
  siteAciklama: "Kimin kime hediye alacağını yalnızca kişinin kendisinin bildiği yılbaşı çekilişi.",
  yonetimUyarisi: "Bu yönetim linkini sakla; kaybedersen geri alınamaz.",
  aliciBaslik: "Hediye alacağın kişi",
  ilkAcilisNotu: "İsmi not al — PIN'i unutursan kurtarılamaz.",
  oncedenAcildi: (tarih: string) =>
    `Bu link ilk kez ${tarih} tarihinde açıldı. Sen açmadıysan organizatöre haber ver.`,
  yanlisDenemeler: (n: number) => `Bu linkte ${n} yanlış PIN denemesi yapıldı.`,
  linkEksik: "Bu link eksik ya da geçersiz. Linki sana gönderilen mesajdan eksiksiz kopyalayıp tekrar aç.",
  yonetimBulunamadi: "Çekiliş bulunamadı. Silinmiş, süresi dolmuş ya da link eksik kopyalanmış olabilir.",
  pinBicim: "PIN 4 rakam olmalı.",
  pinEslesmiyor: "İki PIN aynı değil.",
  pinYanlis: "PIN yanlış.",
  bekle: (saat: string) => `Çok fazla yanlış deneme yapıldı. ${saat} sonrasında tekrar deneyebilirsin.`,
} as const;

export function tarihYaz(iso: string | number): string {
  return new Date(iso).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short" });
}
