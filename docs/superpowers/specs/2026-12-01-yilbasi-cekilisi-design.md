# Yılbaşı Çekilişi — Tasarım

Tarih: 2026-12-01 · Durum: onay bekliyor

## Amaç ve neden

Arkadaş grubu için yılbaşı hediye çekilişi (Secret Santa) sitesi. Herkes tam
olarak bir kişiye hediye alır, herkese tam olarak bir kişi alır. Kimse kimin
kime aldığını bilmez — **organizatör dahil**; her kişi yalnızca kendi çıkan
kişiyi görür. Bazı çiftler birbirine çıkmamalı (sevgililer, kardeşler vb.).

Açık kaynak (ayrı public depo), Vercel'de ücretsiz `*.vercel.app` adresiyle
yayında. Başkaları da tek tıkla kendi kopyasını kurabilmeli.

## Hedefler

- Herkes kendi çekilişini oluşturabilir (site tek gruba özel değil).
- Organizatör: isimleri + "birbirine çıkmasın" çiftlerini girer, çeker, kişiye
  özel linkleri alır ve dağıtır.
- Kişi linkini açınca **yalnızca kime alacağını (isim)** görür (kullanıcı kararı).
- **İlk açan kilitler** (kullanıcı kararı): linki ilk açan 4 haneli PIN
  belirler; sonraki açılışlar PIN ister. Linki sahibinden önce açan olursa
  sahibi ilk açışında bunu **her zaman** görür.
- **Sıfırlama yok** (kullanıcı kararı): PIN hiçbir şekilde sıfırlanamaz. Böylece
  gizlice bakmanın tek yolu sahibinden önce açmak olur, o da her zaman yakalanır.
- Organizatör panelinde yalnızca durum: açılmadı / açıldı (tarih). Eşleşme
  asla görünmez.

## Hedef dışı

- Dilek listesi, tarih, not alanları. (Bütçe sonradan eklendi, kullanıcı isteği: isteğe bağlı alt/üst tutar + para birimi; kâğıtta ve panelde görünür.)
- PIN sıfırlama / kurtarma. PIN'i ve ismi unutan olursa organizatör yeni
  çekiliş yapar (herkese yeni link).
- E-posta/SMS gönderimi, kullanıcı hesabı, özel alan adı.
- Çekilişten sonra düzenleme (değiştirmek = sil + yeniden oluştur).
- Ek diller. (Sonradan eklendi, kullanıcı isteği: Türkçe + İngilizce; ilk açılışta tarayıcı dili, sağ üstte düğme, seçim `dil` çerezinde. Metinler `src/lib/metinler.ts`.)
- Siteyi kuran kişinin bilerek hilesine karşı koruma (aşağıda "Bilinen sınır").

## Anti-hedefler

- Organizatörün arayüzden ya da veritabanı panelinden kolayca eşleşmeleri görmesi.
- Kendine çıkma, bir kişiye iki kişi, yasak çiftin çıkması.
- Linkin iz bırakmadan açılabilmesi.
- Link anahtarının sunucu loglarına ya da üçüncü taraflara düşmesi.

## Kısıtlar

- Vercel + Upstash Redis ücretsiz katman.
- Açık kaynak: güvenlik "kodu kimse görmez" varsayımına dayanamaz.

## Yaklaşımlar

1. **Next.js (App Router) + Upstash Redis — SEÇİLDİ (kullanıcı kararı).**
   Yaygın ve tanıdık yapı; "Deploy to Vercel" butonu Upstash'i otomatik bağlar.
2. Sade HTML + Vercel fonksiyonları + Upstash — daha az bağımlılık, ama
   yönlendirme/form işleri elle; katkıcılar için daha az tanıdık.
3. Next.js + Postgres — ilişkisel veri yok, fazlalık.

Veritabanısız çözüm elendi: linkin açıldığını hatırlayamaz, kilit çalışmaz.

## Tasarım

### Akış

```
ORGANİZATÖR                                ARKADAŞ
1. / → başlık, isimler, "çıkmasın"
   çiftleri → Çek
2. /yonet/<id>#<yonetimAnahtari>      →   Link gelir: /k/<kid>#<anahtar>
   linkleri kopyalar                       3. İlk açış: 4 haneli PIN belirler
3. Panel: Ayşe ✅ açtı (1 Ara 21:04)        4. "Zeynep'e hediye alıyorsun 🎁"
          Mehmet ⏳ açmadı                     "İsmi not al, PIN kurtarılamaz"
                                           5. Sonraki açışlar: PIN ister
```

### Sayfalar

- `/` — kısa tanıtım + oluşturma formu:
  - Başlık (isteğe bağlı, örn. "Okul arkadaşları 2026") — *benim kararım*.
  - İsimler: 3–50 kişi, isim 1–40 karakter, kırpılmış, büyük/küçük harf
    duyarsız benzersiz.
  - Kısıtlar: iki açılır listeden çift seç → ekle/kaldır. **İki yönlü**
    (A–B: A→B de B→A da yasak).
  - "Çek" → sunucu çeker. İmkânsızsa: "Bu kısıtlarla çekiliş yapılamıyor"
    (çekiliş oluşturulmaz).
- `/yonet/<cekilisId>#<yonetimAnahtari>` — organizatör paneli:
  - Her kişi: isim, "Linki kopyala" (telefonda sistem paylaşım menüsü,
    `navigator.share`), durum (açılmadı / açıldı + tarih).
  - "Tüm linkleri kopyala" (isim: link listesi) — *benim kararım*.
  - "Çekilişi sil" (onaylı).
  - Uyarı: "Bu yönetim linkini sakla; kaybedersen geri alınamaz."
- `/k/<katilimciId>#<anahtar>` — kişi sayfası:
  - İlk açılış: PIN belirle (4 rakam, tekrar gir) → isim + "İsmi not al,
    PIN'i unutursan kurtarılamaz".
  - Sonraki açılışlar: PIN iste → isim.
  - Uyarılar: "Bu link ilk kez <tarih> tarihinde açıldı" (her girişte
    gösterilir; sen açmadıysan organizatöre haber ver), "X yanlış PIN
    denemesi yapıldı".

`/k` ve `/yonet`: `noindex`, `Referrer-Policy: no-referrer`.

### Anahtarlar URL'nin `#` kısmında

Kişi ve yönetim anahtarları fragment'ta (`#...`) durur; tarayıcı bunu
sunucuya göndermez → loglara düşmez. Sayfa JS'i anahtarı `POST` gövdesinde
yollar. `wa.me?text=` paylaşım linki **kullanılmaz** (anahtarlı link Meta'ya
sorgu olarak gider) — *benim kararım*.

### Çekiliş algoritması (sunucuda)

- İki parçalı eşleme (Kuhn / artırıcı yol): "veren" ve "alan" tarafları,
  izinli kenarlar (kendisi ve yasaklar hariç). Kişi sırası ve komşu listeleri
  `crypto.randomInt` ile karıştırılır → rastgele sonuç. Her zaman polinom
  zamanlı; tam eşleme yoksa "imkânsız". 2'li döngülere (A→B, B→A) izin var.
  Tam düzgün dağılım şart değil. — *benim kararım*
- Eşleşme aynı istekte şifrelenir; düz hali yazılmaz, loglanmaz, dönmez.

### Veri modeli (Redis) ve şifreleme

Tüm anahtarlar 60 gün TTL — *benim kararım*.

```
cekilis:<cekilisId>  (JSON)
  baslik, olusturma, yonetimHash = SHA-256(yonetimAnahtari)
  katilimcilar: [katilimciId, ...]   # sıra rastgele

katilimci:<katilimciId>  (JSON)
  cekilisId, ad (düz — organizatör zaten biliyor)
  anahtarHash = SHA-256(anahtar)
  alici = AES-256-GCM(HKDF(anahtar, "alici"), alıcı adı 64 bayta dolgulu)
  anahtarYonetim = AES-256-GCM(HKDF(yonetimAnahtari, katilimciId), anahtar)
  acilis: null | ISO tarih      # bir kez yazılır, asla silinmez
  pinHash: null | scrypt(pin, tuz)
  ardisikYanlis, toplamYanlis, beklemeBitis: null | ISO tarih
```

- `anahtar`, `yonetimAnahtari`: 32 bayt rastgele, base64url. Kimlikler: 16 bayt.
- Dolgu: şifreli metnin uzunluğu ismi ele vermez.
- Kişi anahtarları yönetim anahtarıyla şifreli saklanır → panel linkleri
  her zaman gösterebilir. Organizatör linkleri zaten dağıttığı için tehdit
  modelini kötüleştirmez.

### PIN deneme sınırı (kalıcı kilit yok)

Sıfırlama olmadığı için kalıcı kilit, linki sonsuza dek kapatırdı (organizatör
kasten kilitleyebilirdi). Bunun yerine **artan bekleme** — *benim kararım*:
5 ardışık yanlıştan sonra 15 dk, sonraki her 5 yanlışta süre ikiye katlanır.
Doğru PIN ardışık sayacı sıfırlar; `toplamYanlis` kalır ve sahibine gösterilir.
10.000 olasılıklı PIN bu hızla pratikte kırılamaz.

### API

- `POST /api/cekilis` {baslik, isimler, yasaklar} → {cekilisId, yonetimAnahtari}
  ya da 422 {hata}. IP başına saatte 10 oluşturma (`@upstash/ratelimit`).
- `POST /api/yonet` {cekilisId, yonetimAnahtari} → isimler, linkler, durumlar.
- `POST /api/yonet/sil` {cekilisId, yonetimAnahtari} → her şey silinir.
- `POST /api/ac` {katilimciId, anahtar, pin?, yeniPin?}:
  - Anahtar eşleşmezse 404 "link geçersiz".
  - acilis yok, yeniPin yok → {durum: "pin-belirle"}.
  - acilis yok + yeniPin → **atomik** (Lua/EVAL): acilis yoksa PIN + acilis
    yaz; aynı anda iki ilk açılışta yalnız biri kazanır → {alici}.
  - acilis var, bekleme sürüyor → {durum: "bekle", bitis}.
  - acilis var + pin doğru → {alici, acilis, toplamYanlis}.
  - acilis var + pin yanlış → sayaçlar++, gerekirse bekleme → {durum: "yanlis"}.
  - Karşılaştırmalar sabit zamanlı (`timingSafeEqual`).

### Depo ve yayın

- Public GitHub deposu; commitler GitHub noreply e-postasıyla (kişisel e-posta
  görünmesin).
- Vercel'de ücretsiz `*.vercel.app` adresi. Linkler istek origin'inden
  üretilir (alan adına bağımlı değil).
- Her kurulum kendi, ayrı Upstash veritabanını kullanır.
- MIT lisansı, Türkçe README (+ kısa İngilizce özet), "Deploy to Vercel" butonu.

### Bilinen sınır (README'de yazılır)

Veritabanına erişimi olan biri (siteyi kuran) + yönetim linki + küçük bir
betik → eşleşmeler çevrimdışı çözülebilir. Bu, uygulamanın içinden
mümkün değil; bilerek hile gerektirir. Kodu değiştiren biri zaten her şeyi
görebilir. Kullanıcı bunu kabul etti.

### Test

- Vitest: algoritma (kendine çıkmama, yasaklar, tam permütasyon, imkânsız
  durumlar, çok sayıda rastgele tekrar), şifreleme gidiş-dönüş + dolgu,
  `/api/ac` durum makinesi (bellek içi depo ile), bekleme süreleri.
- Depo katmanı arayüz arkasında: Redis (üretim) ve bellek içi (test + env
  yoksa yerel geliştirme) — *benim kararım*.

## Builder'a bırakılanlar

- Görsel tasarım (sade, telefon öncelikli, yılbaşı havası).
- Bileşen/dosya yapısı, hata metinlerinin tam ifadesi.
- Next.js 16 sürüm farkları: `node_modules/next/dist/docs/` okunarak.
