# Yılbaşı Çekilişi

Arkadaş grupları için yılbaşı hediye çekilişi. Herkes tam olarak bir kişiye hediye alır ve
yalnızca **kendi** kime alacağını görür. Organizatör de dahil hiç kimse kimin kime çıktığını göremez.

Site Türkçe ve İngilizce. İlk açılışta tarayıcının diline göre başlar; sağ üstteki düğmeyle
dil değiştirilir ve seçim hatırlanır.

[![Vercel'e kur](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FCryptoMehis%2Fyilbasi-cekilisi&project-name=yilbasi-cekilisi&repository-name=yilbasi-cekilisi&stores=%5B%7B%22type%22%3A%22integration%22%2C%22integrationSlug%22%3A%22upstash%22%2C%22productSlug%22%3A%22upstash-kv%22%2C%22protocol%22%3A%22storage%22%7D%5D)

## Nasıl kullanılır

1. Ana sayfada isimleri yaz. Birbirine çıkmaması gereken çiftleri (sevgililer, kardeşler…) seç.
2. **Çekilişi yap**. Organizatör paneli açılır: buradaki adresi sakla, kaybedilirse geri alınamaz.
3. Herkese kendi linkini gönder (WhatsApp'a kopyala-yapıştır yeterli).
4. Linki ilk açan kişi 4 haneli bir PIN belirler ve kime hediye alacağını görür.
   Link bundan sonra yalnızca bu PIN ile açılır.

## Kimse nasıl göremiyor?

- **Linki ilk açan kilitler.** Biri linki sahibinden önce açarsa, sahibi linki açtığında
  "Bu link ilk kez … tarihinde açıldı" uyarısını görür. Gizlice bakan yakalanır.
- **PIN sıfırlanamaz.** Sıfırlama olsaydı organizatör linki sıfırlayıp gizlice bakabilirdi.
  PIN'i ve ismi unutan olursa organizatör yeni bir çekiliş yapar.
- **Deneme sınırı.** 5 yanlış PIN'den sonra 15 dakika bekleme gelir; her 5 yanlışta süre
  ikiye katlanır (30 dk, 1 sa, 2 sa…). 60 gün boyunca en fazla ~65 tahmin yapılabilir.
  Yine de 1234, 0000 ya da doğum yılı gibi kolay PIN'ler seçmeyin.
- **Eşleşmeler şifreli saklanır.** Her kişinin alıcısı, o kişinin linkindeki anahtarla
  AES-256-GCM ile şifrelenir. İsim uzunluğu dolguyla gizlenir. Veritabanına bakan biri
  yalnızca isimleri ve anlamsız şifreli metin görür.
- **Anahtar sunucuya gitmez.** Anahtar linkin `#` kısmındadır. Tarayıcılar bu kısmı
  sunucuya göndermez, bu yüzden sunucu loglarına düşmez.
- Çekilişler **60 gün sonra** kendiliğinden silinir.

### Bilinen sınır

Siteyi kuran kişi veritabanına erişebilir. Yönetim linki de elindeyse küçük bir betik
yazarak eşleşmeleri çözebilir. Bu sitenin içinden yapılamaz, bilerek hile yapmak gerekir.
Kodu değiştiren biri zaten her şeyi görebilir. Bu yüzden çekilişi organizatörün
güvendiğiniz biri olduğu ya da siteyi çekilişe katılmayan birinin kurduğu bir ortamda yapın.

## Kendi sitenizi kurun

Yukarıdaki **Vercel'e kur** butonu depoyu kopyalar ve ücretsiz bir Upstash Redis
veritabanı bağlar. Ek ayar gerekmez; site `*.vercel.app` adresinizde açılır.

Elle kurulum: Vercel projesine bir Upstash Redis veritabanı bağlayın. Gerekli ortam
değişkenleri (`.env.example`):

```
KV_REST_API_URL=
KV_REST_API_TOKEN=
```

(`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` adları da kabul edilir.)

**Reklam alanları:** Geniş ekranda sağda ve solda, telefonda alt bilginin üstünde birer
iframe vardır. Varsayılan içerik sitenin kendi `/vitrin` sayfasıdır (iletişim e-postası
`src/lib/reklam.ts` içinde). Gerçek bir reklam adresine geçmek için `REKLAM_URL` ortam
değişkenini tanımlayın; dış adresler yalıtılmış (sandbox) iframe'de açılır. Kullanım
şartlarındaki reklam ve çerez bölümlerini de buna göre güncelleyin (`src/lib/kosullar.ts`).

## Geliştirme

```bash
npm install
npm run dev
```

Redis ayarlı değilse yerelde bellek içi depo kullanılır; sunucu yeniden başlayınca veriler
silinir. Vercel'de Redis ayarı yoksa site hata verir, veriler sessizce kaybolmaz.

```bash
npm test
```

Redis sözleşme testleri `TEST_REDIS_URL` ve `TEST_REDIS_TOKEN` verilince gerçek bir
Upstash (ya da [serverless-redis-http](https://github.com/hiett/serverless-redis-http))
sunucusuna karşı da koşar.

Yapı: Next.js 16, Tailwind CSS 4, Upstash Redis, Vitest. İş mantığı `src/lib/` altındadır
(`eslestir.ts`, `sifre.ts`, `servis.ts`, `depo/`).

## English

A Secret Santa site where nobody, including the organizer, can see who drew whom.
Each person gets a private link; the first opener sets a 4-digit PIN, so peeking
before the owner is always detected. Assignments are encrypted with a key that lives
only in the link's `#fragment`. Deploy with the button above (Next.js + Upstash Redis on Vercel).
The UI is available in English and Turkish: it follows the browser language on first visit,
and the button in the top-right corner switches and remembers it.

## Lisans

MIT
