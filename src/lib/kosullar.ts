import type { Dil } from "./dil";
import { REKLAM_EPOSTA } from "./reklam";

export const KOSULLAR_GUNCELLEME = "2026-12-01";

type Bolum = { baslik: string; paragraflar: string[] };
type Kosullar = { baslik: string; guncelleme: string; giris: string; bolumler: Bolum[] };

const tr: Kosullar = {
  baslik: "Kullanım şartları ve gizlilik",
  guncelleme: "Son güncelleme: 1 Aralık 2026",
  giris:
    "Bu siteyi kullanarak, örneğin bir çekiliş oluşturarak ya da sana gönderilen bir linki açarak, aşağıdaki şartları kabul etmiş olursun.",
  bolumler: [
    {
      baslik: "1. Hizmet",
      paragraflar: [
        "Bu site arkadaş grupları için ücretsiz, eğlence amaçlı bir hediye çekilişi aracıdır. Yalnızca kimin kime hediye alacağını rastgele eşleştirir.",
        "Hizmet “olduğu gibi” sunulur. Kesintisiz, hatasız ya da her zaman erişilebilir olacağı garanti edilmez. Hizmet önceden haber verilmeden değiştirilebilir ya da durdurulabilir.",
      ],
    },
    {
      baslik: "2. Kullanıcının sorumlulukları",
      paragraflar: [
        "Çekilişe yalnızca katılmayı kabul eden kişilerin adlarını gir. Gerçek ad yerine takma ad ya da kısaltma da kullanabilirsin.",
        "Ad dışında kişisel veri girme: T.C. kimlik numarası, telefon, adres, sağlık bilgisi gibi bilgiler bu sitede kullanılmamalıdır. 18 yaşından küçüklerin adları yalnızca velisinin bilgisiyle girilmelidir.",
        "Hukuka aykırı, hakaret içeren ya da başkalarının haklarını ihlal eden içerik girmek yasaktır.",
        "Her linki yalnızca ilgili kişiye gönder; başkasının linkini açma. Yönetim linkini ve PIN'ini saklamak senin sorumluluğundadır. Kaybolan yönetim linki ve unutulan PIN kurtarılamaz.",
      ],
    },
    {
      baslik: "3. Hediyeler ve katılımcılar",
      paragraflar: [
        "Site hediye satmaz, ödeme almaz ve hiçbir alışverişe aracılık etmez. Hediyenin seçimi, bütçesi, teslimi ve katılımcılar arasındaki her türlü anlaşmazlık tamamen katılımcılar arasındadır; site bunlara taraf değildir.",
      ],
    },
    {
      baslik: "4. Sorumluluğun sınırı",
      paragraflar: [
        "Yürürlükteki mevzuatın izin verdiği ölçüde; hizmet kesintisi, veri kaybı, kaybolan linkler, unutulan PIN'ler, linklerin yanlış kişilere iletilmesi ya da çekiliş sonuçlarından doğabilecek doğrudan veya dolaylı zararlardan sorumluluk kabul edilmez.",
      ],
    },
    {
      baslik: "5. Kişisel veriler (KVKK ve GDPR)",
      paragraflar: [
        "İşlenen veriler: çekilişin adı ve varsa bütçesi, katılımcı adları, şifreli eşleşme bilgisi, her linkin ilk açılış zamanı, PIN'in geri çevrilemez özeti (PIN'in kendisi saklanmaz) ve yanlış PIN deneme sayıları. Kötüye kullanımı önlemek için çekiliş oluşturan bağlantının IP adresi en fazla 1 saat tutulur. Barındırma sağlayıcısı teknik erişim kayıtları tutabilir.",
        "Kimin kime çıktığı, yalnızca o kişinin linkindeki anahtarla çözülebilen şekilde şifreli saklanır. Amaç, siteyi işleten dahil kimsenin eşleşmeleri görmemesidir.",
        "Amaç ve hukuki sebep: veriler yalnızca çekiliş hizmetini sunmak ve kötüye kullanımı önlemek için, hizmetin ifası ve meşru menfaat kapsamında işlenir. Pazarlama ya da profilleme amacıyla kullanılmaz, satılmaz.",
        "Saklama süresi: her çekiliş oluşturulduktan 60 gün sonra kendiliğinden silinir. Organizatör çekilişi istediği an yönetim sayfasından silebilir.",
        "Aktarım: veriler barındırma (Vercel) ve veritabanı (Upstash) hizmet sağlayıcılarının yurt dışında bulunabilecek sunucularında saklanır. Siteyi kullanarak bu aktarıma onay vermiş olursun.",
        `Haklar: KVKK'nın 11. maddesi ve GDPR kapsamındaki bilgi alma, düzeltme ve silme gibi haklarını ${REKLAM_EPOSTA} adresine yazarak kullanabilirsin. Site hesap tutmadığı için talebin hangi çekilişle ilgili olduğunu göstermen gerekebilir; en hızlı yol organizatörün çekilişi silmesidir.`,
      ],
    },
    {
      baslik: "6. Çerezler",
      paragraflar: [
        "Site yalnızca seçtiğin dili hatırlamak için “dil” adlı bir çerez kullanır (1 yıl). Reklam, analiz ya da izleme çerezi kullanılmaz.",
      ],
    },
    {
      baslik: "7. Reklamlar",
      paragraflar: [
        `Sitede reklam alanları bulunur. Reklam içerikleri ve bunlardan doğan sorumluluk reklam verene aittir. Reklam vermek için: ${REKLAM_EPOSTA}. Dışarıdan bir reklam sağlayıcısı eklenirse bu metin güncellenir.`,
      ],
    },
    {
      baslik: "8. Açık kaynak",
      paragraflar: [
        "Sitenin kaynak kodu MIT lisansıyla GitHub'da yayımlanır. Başkalarının bu koddan kurduğu siteler kendi işletenlerinin sorumluluğundadır; bu şartlar yalnızca bu site için geçerlidir.",
      ],
    },
    {
      baslik: "9. Değişiklikler, uygulanacak hukuk ve iletişim",
      paragraflar: [
        "Bu şartlar güncellenebilir; güncel metin her zaman bu sayfadadır. Türkiye Cumhuriyeti hukuku uygulanır; tüketici mevzuatından doğan hakların saklıdır.",
        `İletişim: ${REKLAM_EPOSTA}`,
      ],
    },
  ],
};

const en: Kosullar = {
  baslik: "Terms of use and privacy",
  guncelleme: "Last updated: 1 December 2026",
  giris:
    "By using this site, for example by creating a draw or opening a link sent to you, you accept the terms below.",
  bolumler: [
    {
      baslik: "1. The service",
      paragraflar: [
        "This site is a free gift-draw tool for groups of friends, made for fun. It only randomly matches who buys a gift for whom.",
        "The service is provided “as is”. It is not guaranteed to be uninterrupted, error-free or always available, and it may be changed or discontinued without notice.",
      ],
    },
    {
      baslik: "2. Your responsibilities",
      paragraflar: [
        "Only enter the names of people who agreed to take part. You can use nicknames or initials instead of real names.",
        "Do not enter personal data other than names: ID numbers, phone numbers, addresses, health information and the like must not be used on this site. Names of people under 18 should only be entered with a parent's knowledge.",
        "Unlawful or offensive content, or content that infringes the rights of others, is not allowed.",
        "Send each link only to the person it belongs to, and do not open anyone else's link. Keeping your management link and PIN safe is your responsibility. A lost management link or a forgotten PIN cannot be recovered.",
      ],
    },
    {
      baslik: "3. Gifts and participants",
      paragraflar: [
        "The site does not sell gifts, take payments or act as an intermediary in any purchase. Choosing, budgeting and delivering gifts, and any disagreement between participants, are entirely between the participants; the site is not a party to them.",
      ],
    },
    {
      baslik: "4. Limitation of liability",
      paragraflar: [
        "To the extent permitted by applicable law, no liability is accepted for direct or indirect damage arising from service interruptions, data loss, lost links, forgotten PINs, links sent to the wrong people, or the results of a draw.",
      ],
    },
    {
      baslik: "5. Personal data (GDPR and Turkish KVKK)",
      paragraflar: [
        "Data processed: the draw name and budget (if any), participant names, the encrypted match, the time each link was first opened, a one-way hash of the PIN (the PIN itself is not stored) and the number of wrong PIN attempts. To prevent abuse, the IP address of the connection creating a draw is kept for at most 1 hour. The hosting provider may keep technical access logs.",
        "Who drew whom is stored encrypted and can only be decrypted with the key in that person's own link. The aim is that nobody, including the site operator, sees the matches.",
        "Purpose and legal basis: data is processed only to provide the draw and to prevent abuse, on the basis of performing the service and legitimate interest. It is never used for marketing or profiling, and never sold.",
        "Retention: every draw is deleted automatically 60 days after it is created. The organiser can delete a draw at any time from the management page.",
        "Transfers: data is stored on servers of the hosting (Vercel) and database (Upstash) providers, which may be located abroad. By using the site you agree to this transfer.",
        `Your rights: you can exercise your rights to access, correct or delete data under the GDPR and the Turkish KVKK by writing to ${REKLAM_EPOSTA}. As the site keeps no accounts, you may need to show which draw your request relates to; the fastest way is for the organiser to delete the draw.`,
      ],
    },
    {
      baslik: "6. Cookies",
      paragraflar: [
        "The site uses a single cookie called “dil” to remember your language choice (1 year). No advertising, analytics or tracking cookies are used.",
      ],
    },
    {
      baslik: "7. Advertising",
      paragraflar: [
        `The site contains advertising spaces. Advertisers are responsible for their ads and their content. To advertise: ${REKLAM_EPOSTA}. If an external ad provider is added, this text will be updated.`,
      ],
    },
    {
      baslik: "8. Open source",
      paragraflar: [
        "The source code of this site is published on GitHub under the MIT licence. Sites that others set up from this code are the responsibility of their own operators; these terms apply to this site only.",
      ],
    },
    {
      baslik: "9. Changes, governing law and contact",
      paragraflar: [
        "These terms may be updated; the current version is always on this page. The laws of the Republic of Türkiye apply; your statutory consumer rights remain unaffected.",
        `Contact: ${REKLAM_EPOSTA}`,
      ],
    },
  ],
};

export function kosullar(dil: Dil): Kosullar {
  return dil === "en" ? en : tr;
}
