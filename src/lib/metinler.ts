import type { Dil } from "./dil";
import type { HataKodu } from "./dogrulama";

type HataAnahtari = HataKodu | "imkansiz" | "sinir" | "ag";

const tarihYazici = (yerel: string) => (iso: string | number) =>
  new Date(iso).toLocaleString(yerel, { dateStyle: "long", timeStyle: "short" });

const tr = {
  tarih: tarihYazici("tr-TR"),
  siteAdi: "Yılbaşı Çekilişi",
  siteAciklama: "Kimin kime hediye alacağını yalnızca kişinin kendisinin bildiği yılbaşı çekilişi.",
  kaynakKodu: "Kaynak kodu GitHub'da",
  kosullarLinki: "Kullanım şartları ve gizlilik",
  dilDugmesi: { metin: "English", etiket: "Switch to English" },
  yukleniyor: "Yükleniyor…",
  sayfaBasligi: { yonetim: "Çekiliş yönetimi", kisi: "Çekiliş sonucun" },

  hata: {
    bicim: "Form okunamadı. Sayfayı yenileyip tekrar dene.",
    "az-kisi": "En az 3 kişi gerekli.",
    "cok-kisi": "En fazla 50 kişi eklenebilir.",
    "isim-bos": "Boş isim satırı var. Doldur ya da sil.",
    "isim-uzun": "İsimler en fazla 40 karakter olabilir.",
    "isim-tekrar": "Aynı isim iki kez yazılmış. Birini değiştir, örneğin soyadının baş harfini ekle.",
    "baslik-uzun": "Başlık en fazla 60 karakter olabilir.",
    "yasak-gecersiz": "Eşleşmemesi gereken çiftlerden biri hatalı. Listeden kaldırıp yeniden ekle.",
    "butce-gecersiz": "Bütçe geçersiz. Tutarlar 0 ile 10.000.000 arasında tam sayı olmalı ve en az tutar en çok tutardan büyük olmamalı.",
    imkansiz: "Bu kısıtlarla çekiliş yapılamıyor. Birkaç kısıtı kaldırıp tekrar dene.",
    sinir: "Bu bağlantıdan çok fazla çekiliş oluşturuldu. Bir saat sonra tekrar dene.",
    ag: "Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.",
  } satisfies Record<HataAnahtari, string>,

  giris: {
    baslik: ["Yılbaşı", "çekilişi"],
    aciklama:
      "İsimleri yaz, çekilişi yap, herkese kendi linkini gönder. Herkes yalnızca kime hediye alacağını görür. Organizatör bile göremez.",
  },
  form: {
    cekilisAdi: "Çekilişin adı (isteğe bağlı)",
    cekilisAdiOrnek: "Okul arkadaşları 2026",
    kimlerVar: "Kimler var?",
    kimlerVarAciklama: "Her satıra bir kişi. Enter yeni satır açar.",
    kisiAdi: (i: number) => `${i}. kişinin adı`,
    kisiYer: (i: number) => `${i}. kişi`,
    satirSil: (ad: string) => `${ad} satırını sil`,
    kisiEkle: "Kişi ekle",
    cikmasin: "Birbirine çıkmasın",
    cikmasinAciklama: "Sevgililer, kardeşler… Seçtiğin iki kişi iki yönde de birbirine çıkmaz.",
    birinciKisi: "Birinci kişi",
    ikinciKisi: "İkinci kişi",
    kisiSec: "Kişi seç",
    ile: "ile",
    ekle: "Ekle",
    cift: (a: string, b: string) => `${a} ve ${b}`,
    kaldir: "Kaldır",
    cekilisiYap: "Çekilişi yap",
    cekiliyor: "Çekiliyor…",
    sonraNot: "Sonra her kişiye özel bir link alacaksın. Kimin kime çıktığını sen de göremezsin.",
    butce: "Bütçe (isteğe bağlı)",
    butceAciklama: "Herkes hediyesini bu aralıkta alır. Birini boş bırakabilirsin.",
    butceAlt: "En az",
    butceUst: "En çok",
    paraBirimi: "Para birimi",
    onay: ["Çekilişi yaparak ", "kullanım şartlarını", " kabul etmiş ve listedeki herkesin katılmayı kabul ettiğini onaylamış olursun."],
  },
  panel: {
    varsayilanBaslik: "Çekiliş hazır",
    ozet: (toplam: number, acilan: number) =>
      `Herkese kendi linkini gönder. ${toplam} kişiden ${acilan} kişi linkini açtı.`,
    uyari: "Bu yönetim linkini sakla; kaybedersen geri alınamaz.",
    uyariDevam:
      "Bu sayfanın adresini yer imlerine ekle ya da kendine gönder. Linkler kişiye özeldir; başkasının linkini açma, açılış kaydedilir.",
    acti: (tarih: string) => `Açtı, ${tarih}`,
    acmadi: "Henüz açmadı",
    linkiKopyala: "Linki kopyala",
    kopyalandi: "Kopyalandı",
    paylas: "Paylaş",
    paylasMetni: (ad: string, link: string) => `${ad}, yılbaşı çekilişi linkin: ${link}`,
    tumLinkler: "Tüm linkleri kopyala",
    yenile: "Durumu yenile",
    sil: "Çekilişi sil",
    silOnay: "Çekiliş silinsin mi? Tüm linkler çalışmaz hale gelir ve bu geri alınamaz.",
    yeniCekilis: "Yeni çekiliş yap",
    bulunamadi: "Çekiliş bulunamadı. Silinmiş, süresi dolmuş ya da link eksik kopyalanmış olabilir.",
  },

  aliciBaslik: "Hediye alacağın kişi",
  butceEtiket: "Bütçe",
  ilkAcilisNotu: "İsmi not al — PIN'i unutursan kurtarılamaz.",
  oncedenAcildi: (tarih: string) =>
    `Bu link ilk kez ${tarih} tarihinde açıldı. Sen açmadıysan organizatöre haber ver.`,
  yanlisDenemeler: (n: number) => `Bu linkte ${n} yanlış PIN denemesi yapıldı.`,
  linkAcilamadi: "Link açılamadı",
  linkEksik: "Bu link eksik ya da geçersiz. Linki sana gönderilen mesajdan eksiksiz kopyalayıp tekrar aç.",
  baglanilamadi: "Bağlanılamadı",
  tekrarDene: "Tekrar dene",
  pinBicim: "PIN 4 rakam olmalı.",
  pinEslesmiyor: "İki PIN aynı değil.",
  pinYanlis: "PIN yanlış.",
  bekle: (saat: string) => `Çok fazla yanlış deneme yapıldı. ${saat} sonrasında tekrar deneyebilirsin.`,
  pinBelirleBaslik: "Kâğıdın seni bekliyor",
  pinBelirleAciklama:
    "Önce 4 haneli bir PIN belirle. Bu link bundan sonra yalnızca bu PIN ile açılır; böylece başkası açarsa anlarsın.",
  pinEtiket: "PIN",
  tekrarEtiket: "Tekrar",
  kagidiAc: "Kâğıdı aç",
  pinGirBaslik: "PIN'ini gir",
  reklam: { etiket: "Reklam alanı", metin: "Reklam için lütfen iletişime geçiniz", iframeBaslik: "Reklam" },
};

export type Sozluk = typeof tr;

const en: Sozluk = {
  tarih: tarihYazici("en-GB"),
  siteAdi: "Secret Santa",
  siteAciklama: "A Secret Santa draw where only you know who you are buying a gift for.",
  kaynakKodu: "Source code on GitHub",
  kosullarLinki: "Terms and privacy",
  dilDugmesi: { metin: "Türkçe", etiket: "Türkçeye geç" },
  yukleniyor: "Loading…",
  sayfaBasligi: { yonetim: "Manage draw", kisi: "Your draw" },

  hata: {
    bicim: "The form could not be read. Refresh the page and try again.",
    "az-kisi": "You need at least 3 people.",
    "cok-kisi": "You can add up to 50 people.",
    "isim-bos": "There is an empty name row. Fill it in or remove it.",
    "isim-uzun": "Names can be up to 40 characters.",
    "isim-tekrar": "The same name appears twice. Change one, for example by adding a surname initial.",
    "baslik-uzun": "The title can be up to 60 characters.",
    "yasak-gecersiz": "One of the excluded pairs is invalid. Remove it and add it again.",
    "butce-gecersiz": "Invalid budget. Amounts must be whole numbers from 0 to 10,000,000, and the minimum cannot exceed the maximum.",
    imkansiz: "No draw is possible with these exclusions. Remove a few and try again.",
    sinir: "Too many draws were created from this connection. Try again in an hour.",
    ag: "Could not reach the server. Check your connection and try again.",
  },

  giris: {
    baslik: ["Secret", "Santa"],
    aciklama:
      "Write the names, make the draw, send everyone their own link. Each person sees only who they are buying for. Not even the organiser can see.",
  },
  form: {
    cekilisAdi: "Name of the draw (optional)",
    cekilisAdiOrnek: "School friends 2026",
    kimlerVar: "Who is taking part?",
    kimlerVarAciklama: "One person per row. Enter adds a new row.",
    kisiAdi: (i: number) => `Name of person ${i}`,
    kisiYer: (i: number) => `Person ${i}`,
    satirSil: (ad: string) => `Remove ${ad}`,
    kisiEkle: "Add person",
    cikmasin: "Keep apart",
    cikmasinAciklama: "Couples, siblings… The two people you pick will not draw each other, either way.",
    birinciKisi: "First person",
    ikinciKisi: "Second person",
    kisiSec: "Pick someone",
    ile: "and",
    ekle: "Add",
    cift: (a: string, b: string) => `${a} and ${b}`,
    kaldir: "Remove",
    cekilisiYap: "Make the draw",
    cekiliyor: "Drawing…",
    sonraNot: "Next you get a private link for each person. You will not see who drew whom either.",
    butce: "Budget (optional)",
    butceAciklama: "Everyone buys a gift within this range. You can leave one end empty.",
    butceAlt: "Minimum",
    butceUst: "Maximum",
    paraBirimi: "Currency",
    onay: ["By making the draw you accept the ", "terms of use", " and confirm that everyone on the list agreed to take part."],
  },
  panel: {
    varsayilanBaslik: "Your draw is ready",
    ozet: (toplam: number, acilan: number) =>
      `Send everyone their own link. ${acilan} of ${toplam} people have opened theirs.`,
    uyari: "Keep this management link; if you lose it, it cannot be recovered.",
    uyariDevam:
      "Bookmark this page or send its address to yourself. Links are personal; do not open someone else's link, every opening is recorded.",
    acti: (tarih: string) => `Opened ${tarih}`,
    acmadi: "Not opened yet",
    linkiKopyala: "Copy link",
    kopyalandi: "Copied",
    paylas: "Share",
    paylasMetni: (ad: string, link: string) => `${ad}, here is your Secret Santa link: ${link}`,
    tumLinkler: "Copy all links",
    yenile: "Refresh status",
    sil: "Delete draw",
    silOnay: "Delete this draw? All links will stop working. This cannot be undone.",
    yeniCekilis: "Make a new draw",
    bulunamadi: "Draw not found. It may have been deleted, expired, or the link was copied incompletely.",
  },

  aliciBaslik: "You are buying a gift for",
  butceEtiket: "Budget",
  ilkAcilisNotu: "Write the name down — a forgotten PIN cannot be recovered.",
  oncedenAcildi: (tarih: string) =>
    `This link was first opened on ${tarih}. If that was not you, tell the organiser.`,
  yanlisDenemeler: (n: number) => `${n} wrong PIN attempts were made on this link.`,
  linkAcilamadi: "Link could not be opened",
  linkEksik: "This link is incomplete or invalid. Copy the whole link from the message you received and open it again.",
  baglanilamadi: "Could not connect",
  tekrarDene: "Try again",
  pinBicim: "The PIN must be 4 digits.",
  pinEslesmiyor: "The two PINs do not match.",
  pinYanlis: "Wrong PIN.",
  bekle: (saat: string) => `Too many wrong attempts. You can try again after ${saat}.`,
  pinBelirleBaslik: "Your slip is waiting",
  pinBelirleAciklama:
    "First set a 4-digit PIN. From now on this link opens only with that PIN, so you will know if someone else opens it.",
  pinEtiket: "PIN",
  tekrarEtiket: "Again",
  kagidiAc: "Open the slip",
  pinGirBaslik: "Enter your PIN",
  reklam: { etiket: "Advertising space", metin: "For advertising, please contact", iframeBaslik: "Advertisement" },
};

export function sozluk(dil: Dil): Sozluk {
  return dil === "en" ? en : tr;
}
