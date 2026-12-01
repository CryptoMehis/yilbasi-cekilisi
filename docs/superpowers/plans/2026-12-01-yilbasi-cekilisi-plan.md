# Yılbaşı Çekilişi — Uygulama Planı

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Organizatörün bile eşleşmeleri göremediği, "ilk açan kilitler" PIN korumalı, açık kaynak Secret Santa sitesi.

**Architecture:** Next.js App Router; tüm iş mantığı `src/lib/` altında saf TypeScript modülleri (şifreleme, eşleştirme, doğrulama, servis) ve bir `Depo` arayüzü (Upstash Redis + bellek içi). API rotaları ince sarmalayıcı; sayfalar URL `#` kısmındaki anahtarı okuyup `POST` ile API'ye yollayan istemci bileşenleri.

**Tech Stack:** Next.js 16.3.0, React 19.2, TypeScript, Tailwind v4, `@upstash/redis`, `@upstash/ratelimit`, Vitest, Node `crypto`.

**Spec:** `docs/superpowers/specs/2026-12-01-yilbasi-cekilisi-design.md`

## Global Constraints

- Proje kökü: bu depo (`yilbasi-cekilisi`); başka hiçbir depoya yazılmaz.
- Git kimliği depo düzeyinde: `user.name=CryptoMehis`, `user.email=252788078+CryptoMehis@users.noreply.github.com` (global kimlik FARKLI — mutlaka depo düzeyinde ayarla).
- Next.js 16: kod yazmadan önce ilgili rehberi `node_modules/next/dist/docs/` altında oku; `params` bir `Promise`'tir (`await params`).
- Arayüz Türkçe; tüm kullanıcıya görünen metinler `src/lib/metinler.ts` içinde.
- Kişi ve yönetim anahtarları yalnız URL `#` kısmında ve `POST` gövdesinde; hiçbir zaman yol/sorgu parametresinde, logda ya da `wa.me` linkinde.
- Eşleşmenin düz hali hiçbir yere yazılmaz, loglanmaz, API'den (kişinin kendi alıcısı dışında) dönmez.
- Sınırlar: 3–50 kişi; isim 1–40 karakter; başlık 0–60 karakter; PIN tam 4 rakam.
- Tüm Redis anahtarlarına 60 gün TTL (`5_184_000` sn).
- PIN beklemesi: her 5 ardışık yanlışta bekleme; ilki 15 dk, sonra ikiye katlanır, üst sınır yok (son incelemede 24 saatlik tavan spec'e aykırı bulunup kaldırıldı).
- Oluşturma sınırı: IP başına saatte 10.
- Kalıcı kilit YOK, PIN sıfırlama YOK, dilek/bütçe/not alanı YOK.
- Üretimde (`process.env.VERCEL` tanımlı) Redis env yoksa bellek içi depoya düşülmez → hata fırlatılır.

## Review Focus

1. Türkçe büyük/küçük harf: "İrem" ile "irem", "Işıl" ile "ışıl" aynı isim sayılmalı (`toLocaleLowerCase('tr')`); "Ali " ile "Ali" de aynı → test Task 4'te.
2. `#` kısmı kopyalanırken kaybolmuş link (anahtar boş/eksik) → çökme değil "link geçersiz" ekranı → test Task 6'da.
3. Silinmiş ya da süresi dolmuş çekilişin linki → "link geçersiz" (organizatör paneli için "çekiliş bulunamadı") → test Task 6'da.
4. Aynı anda gönderilen çok sayıda yanlış PIN isteği beklemeyi atlatamamalı → test Task 5 (depo sözleşmesi) ve Task 6'da.
5. "Çek" düğmesine çift tıklama iki çekiliş oluşturmamalı → düğme istek süresince devre dışı; Task 8 tarayıcı doğrulamasında.

---

### Task 1: Proje iskeleti

**Files:**
- Create: proje kökü (`create-next-app`), `vitest.config.ts`, `LICENSE` (MIT, "CryptoMehis", 2026), `.claude/launch.json`, `docs/superpowers/specs/2026-12-01-yilbasi-cekilisi-design.md`, `docs/superpowers/plans/2026-12-01-yilbasi-cekilisi-plan.md`
- Modify: `package.json` (scripts `test`, `test:watch`)

**Interfaces:**
- Produces: `npm test` (= `vitest run`), `@/*` → `src/*` takma adı, dev sunucusu adı `cekilis` port 3100.

- [ ] **Step 1:** `npx create-next-app@16.3.0 yilbasi-cekilisi --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm --yes`
- [ ] **Step 2:** Depo düzeyi git kimliğini ayarla (Global Constraints'teki değerler); `git config user.email` çıktısı noreply adresi olmalı.
- [ ] **Step 3:** `npm i @upstash/redis @upstash/ratelimit && npm i -D vitest`
- [ ] **Step 4:** `vitest.config.ts`: `environment: 'node'`, `@` takma adı `src`'ye; `package.json` → `"test": "vitest run"`, `"test:watch": "vitest"`.
- [ ] **Step 5:** Spec ve planı scratchpad'den `docs/superpowers/` altına kopyala. Spec'in depo kopyasından kuruluma özel ayrıntıları (takım adları, yerel yollar) çıkar.
- [ ] **Step 6:** `.claude/launch.json`: `{ name: "cekilis", runtimeExecutable: "npm", runtimeArgs: ["run","dev","--","-p","3100"], port: 3100 }`. `LICENSE` ekle.
- [ ] **Step 7:** Doğrula: `npm run build` başarılı; `npx vitest run --passWithNoTests` başarılı.
- [ ] **Step 8:** Commit: `git add -A && git commit -m "iskelet: Next.js 16 + Tailwind + Vitest, tasarim ve plan belgeleri"`

### Task 2: Şifreleme yardımcıları

**Files:**
- Create: `src/lib/sifre.ts`
- Test: `src/lib/sifre.test.ts`

**Interfaces:**
- Produces:
  - `rastgeleAnahtar(): string` — 32 bayt, base64url
  - `rastgeleKimlik(): string` — 16 bayt, base64url
  - `ozet(metin: string): string` — SHA-256, hex
  - `sabitZamanEsit(a: string, b: string): boolean` — uzunluk farkında false, yoksa `timingSafeEqual`
  - `sifrele(anahtar: string, baglam: string, duz: string, dolgu = 0): string` — AES-256-GCM; anahtar = HKDF-SHA256(ikm = anahtar UTF-8, salt = boş, info = baglam, 32 bayt); düz metin UTF-8 baytları `dolgu` uzunluğuna `0x00` ile doldurulur (`dolgu > 0` ve metin daha uzunsa hata); çıktı base64url(`iv(12) | şifreli | etiket(16)`)
  - `coz(anahtar: string, baglam: string, sifreli: string): string` — sondaki `0x00`'ları atar; yanlış anahtar/bağlamda hata fırlatır
  - `ALICI_DOLGU = 160` (40 karakter × 4 bayt)
  - `pinOzeti(pin: string): string` — `scryptSync(pin, tuz16, 32)`, `"<tuzHex>:<ozetHex>"`
  - `pinDogrula(pin: string, kayit: string): boolean` — sabit zamanlı

- [ ] **Step 1: Testleri yaz**
  - `rastgeleAnahtar` 43 karakter, `/^[A-Za-z0-9_-]+$/`, iki çağrı farklı
  - `rastgeleKimlik` 22 karakter
  - `coz(k, 'alici', sifrele(k, 'alici', 'Şükrü Öğüt', ALICI_DOLGU)) === 'Şükrü Öğüt'`
  - aynı dolguyla `'Al'` ve `'Abdurrahmangazi'` şifreli metinleri eşit uzunlukta
  - farklı anahtarla `coz` hata fırlatır; aynı anahtar farklı bağlamla `coz` hata fırlatır
  - `sifrele(k, 'x', 'a'.repeat(161), 160)` hata fırlatır
  - `pinDogrula('1234', pinOzeti('1234')) === true`, `pinDogrula('1235', …) === false`; aynı PIN'in iki özeti farklı (tuz)
  - `sabitZamanEsit('ab','ab')` true, `('ab','abc')` false
- [ ] **Step 2:** `npm test -- src/lib/sifre.test.ts` → FAIL (modül yok)
- [ ] **Step 3:** `src/lib/sifre.ts`'yi uygula (`node:crypto`: `randomBytes`, `createHash`, `hkdfSync`, `createCipheriv`, `scryptSync`, `timingSafeEqual`)
- [ ] **Step 4:** `npm test -- src/lib/sifre.test.ts` → PASS
- [ ] **Step 5:** Commit: `sifre: AES-GCM + HKDF, dolgu, scrypt PIN ozeti`

### Task 3: Eşleştirme algoritması

**Files:**
- Create: `src/lib/eslestir.ts`
- Test: `src/lib/eslestir.test.ts`

**Interfaces:**
- Produces: `eslestir(n: number, yasaklar: ReadonlyArray<readonly [number, number]>, rastgele?: (ust: number) => number): number[] | null` — `p[i]` = i'nin hediye alacağı kişinin indeksi; `p` bir permütasyon, `p[i] !== i`, her yasak `[a,b]` için `p[a] !== b` ve `p[b] !== a`; tam eşleme yoksa `null`. `rastgele` varsayılanı `crypto.randomInt(0, ust)`.

Yaklaşım: Kuhn artırıcı yol algoritması. Veren sırası ve her verenin aday listesi `rastgele` ile Fisher–Yates karıştırılır; sonra her veren için `dene(v, ziyaret)` özyinelemeli artırıcı yol. n ≤ 50 olduğundan O(n³) yeterli.

- [ ] **Step 1: Testleri yaz**
  - `gecerliMi(p, n, yasaklar)` yardımcısı: permütasyon + kendine yok + yasak yok
  - n=3..50 için yasaksız 200 rastgele tekrar → hep geçerli
  - n=4, yasaklar `[[0,1],[2,3]]` → 500 tekrar hep geçerli
  - n=3, yasaklar `[[0,1]]` → `null` (0 yalnız 2'ye, 1 yalnız 2'ye verebilir)
  - n=4, yasaklar 0'ı herkese yasaklayan `[[0,1],[0,2],[0,3]]` → `null`
  - n=50, her kişi kendi dışında yalnız 1 kişiye verebilecek şekilde yoğun yasak (ör. döngü dışı tüm çiftler yasak) → 100 ms altında sonuç (geçerli ya da null), zaman aşımı yok
  - Dağılım duman testi: n=4 yasaksız 2000 tekrarda 0'ın alıcısı 1,2,3'ün her biri en az %20
  - Sabit `rastgele` (hep 0) verildiğinde deterministik ve geçerli
- [ ] **Step 2:** `npm test -- src/lib/eslestir.test.ts` → FAIL
- [ ] **Step 3:** `eslestir`'i uygula
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** Commit: `eslestir: rastgele siralamali Kuhn eslemesi, yasak ciftler`

### Task 4: Girdi doğrulama

**Files:**
- Create: `src/lib/dogrulama.ts`
- Test: `src/lib/dogrulama.test.ts`

**Interfaces:**
- Produces:
  - `type CekilisGirdisi = { baslik: string; isimler: string[]; yasaklar: [number, number][] }`
  - `girdiyiDogrula(ham: unknown): { tamam: true; deger: CekilisGirdisi } | { tamam: false; hata: HataKodu }`
  - `type HataKodu = 'bicim' | 'az-kisi' | 'cok-kisi' | 'isim-bos' | 'isim-uzun' | 'isim-tekrar' | 'baslik-uzun' | 'yasak-gecersiz'`
  - `isimTemizle(s: string): string` — kontrol karakterlerini sil, boşlukları tekle, kırp
  - `pinGecerli(s: unknown): s is string` — `/^\d{4}$/`
- Ham girdi: `{ baslik?: string, isimler: string[], yasaklar: [number, number][] }`; yasaklar `isimler` indeksleri. Yinelenen yasak çiftleri (ters sırada dahil) tekilleştirilir.

- [ ] **Step 1: Testleri yaz**
  - geçerli 3 isim → `tamam: true`, isimler temizlenmiş
  - 2 isim → `az-kisi`; 51 isim → `cok-kisi`
  - `'İrem'` + `'irem'` → `isim-tekrar`; `'IŞIL'` + `'ışıl'` → `isim-tekrar`; `'Ali '` + `'Ali'` → `isim-tekrar`
  - `'   '` → `isim-bos`; 41 karakter → `isim-uzun`; 40 Türkçe karakter (`'ş'.repeat(40)`) → tamam
  - `'Ay\u0000şe'` → `'Ayşe'`
  - yasak `[0,0]`, `[0,9]`, `[-1,1]`, `[0.5,1]` → `yasak-gecersiz`; `[[0,1],[1,0]]` → tek çift
  - başlık 61 karakter → `baslik-uzun`; başlık yok → `''`
  - `null`, `'x'`, `{isimler: 'a'}` → `bicim`
  - `pinGecerli('0420')` true; `'12a4'`, `'123'`, `'12345'`, `1234` false
- [ ] **Step 2:** → FAIL
- [ ] **Step 3:** Uygula (karşılaştırma anahtarı `isimTemizle(s).toLocaleLowerCase('tr')`)
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** Commit: `dogrulama: isim, yasak ve PIN kurallari`

### Task 5: Depo (Redis + bellek içi)

**Files:**
- Create: `src/lib/depo/tipler.ts`, `src/lib/depo/bellek.ts`, `src/lib/depo/redis.ts`, `src/lib/depo/index.ts`
- Test: `src/lib/depo/sozlesme.ts` (iki uygulamaya da koşulan ortak test paketi), `src/lib/depo/bellek.test.ts`, `src/lib/depo/redis.test.ts` (`describe.skipIf(!process.env.TEST_REDIS_URL)`)

**Interfaces:**
- Produces (`tipler.ts`):
  ```ts
  type CekilisKaydi = { id: string; baslik: string; olusturma: string; yonetimHash: string; katilimcilar: string[] }
  type KatilimciKaydi = {
    id: string; cekilisId: string; ad: string; anahtarHash: string;
    alici: string; anahtarYonetim: string;
    acilis: string | null; pinHash: string | null;
    ardisikYanlis: number; toplamYanlis: number; beklemeBitis: number /* ms, 0 = yok */
  }
  type DenemeSonucu = { durum: 'bekle'; bitis: number } | { durum: 'devam' }
  interface Depo {
    kaydet(c: CekilisKaydi, k: KatilimciKaydi[]): Promise<void>       // hepsi TTL ile
    cekilisGetir(id: string): Promise<CekilisKaydi | null>
    katilimciGetir(id: string): Promise<KatilimciKaydi | null>
    katilimcilariGetir(ids: string[]): Promise<(KatilimciKaydi | null)[]>
    ilkAcilis(id: string, pinHash: string, zaman: string): Promise<boolean> // atomik; acilis zaten varsa false, hiçbir şey yazmaz
    denemeBaslat(id: string, simdi: number): Promise<DenemeSonucu>       // atomik, aşağıda
    dogruPin(id: string): Promise<void>                                   // ardisikYanlis=0, beklemeBitis=0
    yanlisPin(id: string): Promise<number>                                // toplamYanlis++ ve yeni değeri döner
    sil(cekilisId: string): Promise<void>                                 // çekiliş + tüm katılımcıları
  }
  const TTL_SN = 5_184_000
  const BEKLEME_ILK_MS = 15 * 60_000, BEKLEME_UST_MS = 24 * 3_600_000, BEKLEME_ESIK = 5
  ```
  - `denemeBaslat` atomik adımları: `beklemeBitis > simdi` → `{bekle, bitis}`; değilse `ardisikYanlis += 1`; yeni değer `BEKLEME_ESIK`'in katıysa `beklemeBitis = simdi + min(BEKLEME_ILK_MS * 2^(ardisik/5 - 1), BEKLEME_UST_MS)`; `{devam}` döner. (Deneme, PIN kontrolünden ÖNCE sayılır; doğruysa `dogruPin` sıfırlar. Böylece paralel istek seli beklemeyi atlatamaz.)
- Redis anahtarları: `c:<id>` ve `k:<id>` hash'leri; `acilis`/`pinHash` boşsa `''`. `ilkAcilis` ve `denemeBaslat` Lua `EVAL` ile. `HSET`/`HINCRBY` TTL'i korur.
- `index.ts`: `depoAl(): Depo` — `KV_REST_API_URL`+`KV_REST_API_TOKEN` ya da `UPSTASH_REDIS_REST_URL`+`UPSTASH_REDIS_REST_TOKEN` varsa Redis; yoksa `process.env.VERCEL` tanımlıysa `Error('Redis ayarlı değil')`; değilse modül düzeyinde tekil bellek depo (`globalThis` üzerinde, HMR'de kaybolmasın).

- [ ] **Step 1: Sözleşme testlerini yaz** (`depoSozlesmesi(ad, yeniDepo: () => Promise<Depo>)`)
  - kaydet → getir aynı kayıtları döner; bilinmeyen id → `null`
  - `ilkAcilis` ilk çağrıda true, ikincide false ve ilk PIN/zaman korunur
  - `Promise.all` ile 10 eşzamanlı `ilkAcilis` → tam 1 true
  - `denemeBaslat` 5. çağrıda bekleme başlar; 6. çağrı (aynı `simdi`) `{bekle, bitis: simdi + 15 dk}`
  - bitişten sonra 5 deneme daha → bekleme 30 dk; 24 saat üst sınırı aşılmaz
  - `Promise.all` ile 20 eşzamanlı `denemeBaslat` (aynı `simdi`) → en çok 5 tanesi `devam`
  - `dogruPin` sonrası sayaç sıfır, bekleme yok; `toplamYanlis` korunur
  - `sil` sonrası çekiliş ve katılımcılar `null`
- [ ] **Step 2:** `bellek.test.ts` sözleşmeyi koşar → FAIL
- [ ] **Step 3:** `tipler.ts`, `bellek.ts`'yi uygula → PASS
- [ ] **Step 4:** `redis.ts` + Lua betiklerini uygula; `redis.test.ts` aynı sözleşmeyi `TEST_REDIS_URL/TEST_REDIS_TOKEN` ile, her testte rastgele önekli kimliklerle koşar (env yoksa atlanır). Upstash test veritabanı varsa koş ve PASS gör; yoksa atlandığını rapora yaz.
- [ ] **Step 5:** `index.ts`'yi uygula; `npm test` → PASS
- [ ] **Step 6:** Commit: `depo: Redis (Lua ile atomik) ve bellek ici, ortak sozlesme testleri`

### Task 6: Servis katmanı

**Files:**
- Create: `src/lib/servis.ts`
- Test: `src/lib/servis.test.ts` (bellek depo ile)

**Interfaces:**
- Consumes: Task 2–5 tüm dışa aktarımları.
- Produces:
  ```ts
  cekilisOlustur(depo: Depo, g: CekilisGirdisi, simdi: Date):
    Promise<{ tamam: true; cekilisId: string; yonetimAnahtari: string } | { tamam: false; hata: 'imkansiz' }>
  type YonetimGorunumu = { baslik: string; olusturma: string;
    katilimcilar: { id: string; ad: string; anahtar: string; acilis: string | null }[] }
  yonetimGetir(depo: Depo, cekilisId: string, yonetimAnahtari: string): Promise<YonetimGorunumu | null>
  cekilisSil(depo: Depo, cekilisId: string, yonetimAnahtari: string): Promise<boolean>
  type AcIstegi = { katilimciId: string; anahtar: string; pin?: string; yeniPin?: string }
  type AcSonucu =
    | { durum: 'gecersiz' }
    | { durum: 'pin-belirle'; baslik: string }
    | { durum: 'pin-gerekli'; baslik: string; acilis: string; toplamYanlis: number }
    | { durum: 'goster'; baslik: string; alici: string; acilis: string; toplamYanlis: number; ilkKez: boolean }
    | { durum: 'yanlis'; toplamYanlis: number; bekleme: number | null }
    | { durum: 'bekle'; bitis: number }
    | { durum: 'pin-bicim' }
  linkAc(depo: Depo, i: AcIstegi, simdi: Date): Promise<AcSonucu>
  ```
- `cekilisOlustur`: `eslestir` → `null` ise `imkansiz`. Katılımcı sırası `eslestir`'den bağımsız rastgele karıştırılır. Her katılımcı: `anahtar = rastgeleAnahtar()`, `alici = sifrele(anahtar, 'alici', isimler[p[i]], ALICI_DOLGU)`, `anahtarYonetim = sifrele(yonetimAnahtari, 'yonetim:' + katilimciId, anahtar)`.
- `yonetimGetir`/`cekilisSil`: `sabitZamanEsit(ozet(yonetimAnahtari), c.yonetimHash)` değilse `null`/`false`. Görünüm alıcı bilgisi İÇERMEZ.
- `linkAc` karar sırası: kayıt yok ya da anahtar hash'i tutmuyor (boş anahtar dahil) → `gecersiz`; çekiliş kaydı yoksa → `gecersiz`; `acilis` yok: `yeniPin` yoksa `pin-belirle`, `pinGecerli` değilse `pin-bicim`, `ilkAcilis` true ise `goster(ilkKez: true)`, false ise (yarış) yeniden oku ve `pin-gerekli`; `acilis` var: `pin` yoksa `pin-gerekli`, `pinGecerli` değilse `pin-bicim` (deneme sayılmaz), `denemeBaslat` → `bekle` ise `bekle`; PIN doğruysa `dogruPin` + `goster(ilkKez: false)`; yanlışsa `yanlisPin` + `yanlis` (`bekleme` = bu denemeyle başladıysa bitiş, yoksa `null`).

- [ ] **Step 1: Testleri yaz**
  - 5 kişi + yasaklar → her kişinin linkiyle `goster` olan alıcılar birlikte geçerli bir eşleşme (kendine yok, yasak yok, her isim tam bir kez)
  - `imkansiz` (n=3, `[[0,1]]`) → depoya hiçbir şey yazılmaz
  - `yonetimGetir` doğru anahtarla 5 katılımcı ve anahtarlarını döner; yanlış anahtarla `null`; dönen JSON'da hiçbir alıcı adı geçmiyor (alıcı adlarının hepsi katılımcı adı olduğu için: görünümde `alici` alanı yok ve `JSON.stringify` uzunluğu alıcısız şemayla uyumlu — `Object.keys` kontrolü)
  - Depoda saklanan katılımcı kaydında `alici` alanı düz isim içermiyor (`!kayit.alici.includes(ad)` ve base64url)
  - `linkAc`: anahtar `''` → `gecersiz`; yanlış anahtar → `gecersiz`; silinmiş çekiliş → `gecersiz`
  - ilk açılış: pin yok → `pin-belirle`; `yeniPin: '12a4'` → `pin-bicim`; `yeniPin: '0420'` → `goster`, `ilkKez: true`
  - ikinci açılış: pin yok → `pin-gerekli` ve `acilis` ilk açılış zamanı; doğru pin → `goster`, `ilkKez: false`; `yeniPin` ile yeniden PIN belirleme denemesi → `pin-gerekli` (PIN değişmez)
  - 5 yanlış pin → 5.'de `yanlis` ve `bekleme` dolu; 6. doğru pin bile `bekle`; `simdi` 15 dk ileri → doğru pin `goster` ve `toplamYanlis: 5`
  - `cekilisSil` yanlış anahtarla false ve veri duruyor; doğruyla true ve linkler `gecersiz`
- [ ] **Step 2:** → FAIL
- [ ] **Step 3:** Uygula
- [ ] **Step 4:** → PASS
- [ ] **Step 5:** Commit: `servis: cekilis olusturma, yonetim, link acma durum makinesi`

### Task 7: API rotaları, oluşturma sınırı, başlıklar

**Files:**
- Create: `src/lib/sinir.ts`, `src/app/api/cekilis/route.ts`, `src/app/api/yonet/route.ts`, `src/app/api/yonet/sil/route.ts`, `src/app/api/ac/route.ts`
- Modify: `next.config.ts`
- Test: `src/app/api/api.test.ts`

**Interfaces:**
- Consumes: `depoAl`, `servis.ts`, `girdiyiDogrula`.
- Produces (hepsi yalnız `POST`, JSON, `Cache-Control: no-store`):
  - `/api/cekilis` gövde ham girdi → 200 `{cekilisId, yonetimAnahtari}` | 400 `{hata: HataKodu}` | 422 `{hata: 'imkansiz'}` | 429 `{hata: 'sinir'}`
  - `/api/yonet` `{cekilisId, yonetimAnahtari}` → 200 `YonetimGorunumu` | 404 `{hata: 'bulunamadi'}`
  - `/api/yonet/sil` aynı gövde → 200 `{tamam: true}` | 404
  - `/api/ac` `AcIstegi` → 200 `AcSonucu` (`gecersiz` dahil; durum kodu bilgi sızdırmasın diye hep 200)
  - Bozuk JSON → 400 `{hata: 'bicim'}`; string olmayan alanlar → 400.
- `sinir.ts`: `olusturmaIzni(ip: string): Promise<boolean>` — Redis varsa `Ratelimit.slidingWindow(10, '1 h')`, önek `sinir:olustur`; yoksa her zaman true. IP: `x-forwarded-for` ilk değer, yoksa `x-real-ip`, yoksa `'bilinmiyor'`.
- `next.config.ts` `headers()`: tüm yollara `Referrer-Policy: no-referrer`; `/k/:path*` ve `/yonet/:path*` için `X-Robots-Tag: noindex, nofollow`.
- Rotalar istek gövdesini ya da anahtarları `console.*` ile loglamaz.

- [ ] **Step 1: Testleri yaz** — rota `POST` fonksiyonlarını `new Request(...)` ile doğrudan çağır (bellek depo; `process.env.VERCEL` yok):
  - oluştur → 200; yönet → 5 katılımcı; ac (pin-belirle) → 200
  - bozuk JSON → 400 `bicim`; 2 isim → 400 `az-kisi`; imkânsız → 422
  - yanlış yönetim anahtarı → 404
  - ac geçersiz → 200 `{durum: 'gecersiz'}`
  - yanıtlarda `cache-control` `no-store` içeriyor
- [ ] **Step 2:** → FAIL
- [ ] **Step 3:** Uygula (önce `node_modules/next/dist/docs/01-app/01-getting-started/15-route-handlers.md` ve `.../03-api-reference/05-config/01-next-config-js/headers.md` oku)
- [ ] **Step 4:** `npm test` → PASS; `npm run build` → başarılı
- [ ] **Step 5:** Commit: `api: cekilis, yonet, sil, ac rotalari; olusturma siniri; gizlilik basliklari`

### Task 8: Sayfalar

**Files:**
- Create: `src/lib/metinler.ts`, `src/lib/istemci.ts`, `src/components/OlusturmaFormu.tsx`, `src/components/YonetimPaneli.tsx`, `src/components/KisiSayfasi.tsx`, `src/app/yonet/[cekilisId]/page.tsx`, `src/app/k/[katilimciId]/page.tsx`
- Modify: `src/app/page.tsx`, `src/app/layout.tsx` (lang="tr", başlık "Yılbaşı Çekilişi"), `src/app/globals.css`

**Interfaces:**
- Consumes: API sözleşmeleri (Task 7), `HataKodu`, `AcSonucu`, `YonetimGorunumu` tipleri (yalnız `import type`).
- Produces:
  - `istemci.ts`: `postJson<T>(yol: string, govde: unknown): Promise<{ durumKodu: number; veri: T }>`; `hashOku(): string` (`location.hash.slice(1)`, boşsa `''`); `kisiLinki(katilimciId: string, anahtar: string): string` = `` `${location.origin}/k/${katilimciId}#${anahtar}` ``; `yonetimLinki(cekilisId, anahtar)` aynı kalıpla `/yonet/`.
  - `metinler.ts`: her `HataKodu` ve her `AcSonucu['durum']` için Türkçe metin + aşağıdaki sabit metinler.
- Sabit metinler (spec'ten aynen):
  - Yönetim uyarısı: "Bu yönetim linkini sakla; kaybedersen geri alınamaz."
  - Alıcı ekranı: "<alici>'e hediye alıyorsun 🎁" yerine Türkçe ek sorununu önlemek için: "Hediye alacağın kişi: <alici> 🎁"
  - İlk açılış notu: "İsmi not al — PIN'i unutursan kurtarılamaz."
  - Önceden açılmış uyarısı: "Bu link ilk kez <tarih> tarihinde açıldı. Sen açmadıysan organizatöre haber ver."
  - Yanlış deneme uyarısı: "Bu linkte <n> yanlış PIN denemesi yapıldı."
  - İmkânsız: "Bu kısıtlarla çekiliş yapılamıyor."
- Sayfa davranışı:
  - `/` (`OlusturmaFormu`, client): başlık; isim satırları (ekle/sil, Enter yeni satır); yasak çifti için iki `<select>` + "Ekle", eklenen çiftler listesi (sil); "Çek" istek sürerken devre dışı ve tekrar gönderilmez; başarıda `location.assign(yonetimLinki(...))`.
  - `/yonet/[cekilisId]`: sunucu sayfası `metadata.robots = { index: false }`, `params`'ı await edip `YonetimPaneli`'ne `cekilisId` verir. Panel: `hashOku()` boşsa "Link eksik"; `/api/yonet`; liste: ad, durum (⏳ açılmadı / ✅ açıldı + `tr-TR` tarih), "Kopyala" (`navigator.clipboard`), `navigator.share` varsa "Paylaş"; "Tüm linkleri kopyala" (`Ad: link` satırları); "Çekilişi sil" (`confirm` ile, sonra `/`'ye).
  - `/k/[katilimciId]`: `metadata.robots = { index: false }`; `KisiSayfasi`: açılışta `/api/ac` (pinsiz) → duruma göre ekran: `pin-belirle` (iki 4 haneli `inputMode="numeric"` alan, eşleşmezse istemci hatası), `pin-gerekli` (açılış uyarısı her zaman görünür + PIN alanı), `goster`, `yanlis`, `bekle` (bitiş saati), `gecersiz`.
  - Görsel: sade, telefon öncelikli, koyu lacivert zemin + kırmızı/altın vurgular; `frontend-design` yönergesine göre (builder kararı).

- [ ] **Step 1:** `metinler.ts`, `istemci.ts`
- [ ] **Step 2:** Üç bileşen + sayfalar
- [ ] **Step 3:** `npm run build` ve `npm run lint` → hatasız
- [ ] **Step 4: Tarayıcıda uçtan uca doğrula** (`preview_start {name: "cekilis"}`, bellek depo):
  - 4 kişi + 1 yasak → Çek; çift tıklama tek çekiliş üretir (ağ isteklerinde tek `POST /api/cekilis`)
  - Panel 4 kişiyi ⏳ gösterir; 1. linki aç → PIN belirle → isim görünür; panel yenilenince ✅ + tarih
  - 1. linki yeniden aç → açılış uyarısı + PIN; yanlış PIN ×5 → bekleme mesajı
  - Linkin `#` kısmını silip aç → "link geçersiz"
  - 4 linkin gösterdiği isimler birlikte geçerli eşleşme (kendine yok, yasak yok)
  - 375 px genişlikte yatay kaydırma yok
  - `read_network_requests`: hiçbir istek URL'sinde anahtar yok; `preview_logs`'ta anahtar yok
  - Ekran görüntüsü al
- [ ] **Step 5:** Commit: `arayuz: olusturma formu, yonetim paneli, kisi sayfasi`

### Task 9: README ve yayına hazırlık

**Files:**
- Create: `README.md`
- Modify: `.env.example` (oluştur: `KV_REST_API_URL=`, `KV_REST_API_TOKEN=`)

- [ ] **Step 1:** Vercel "Deploy" butonunun güncel sözdizimini Vercel dokümantasyonundan doğrula (Upstash/Redis entegrasyonunu otomatik ekleyen parametre); README'ye ekle.
- [ ] **Step 2:** README (Türkçe + kısa İngilizce özet): ne yapar; nasıl çalışır (ilk açan kilitler, sıfırlama yok, şifreli saklama, `#` anahtar); **Bilinen sınır** (DB + yönetim linki + betik; kodu değiştiren her şeyi görür); link paylaşımında WhatsApp'a kopyala-yapıştır önerisi; yerelde çalıştırma (`npm i && npm run dev`, Redis'siz bellek modu); testler; lisans.
- [ ] **Step 3:** `npm test && npm run build` → PASS
- [ ] **Step 4:** Commit: `readme: kurulum, guvenlik modeli, deploy butonu`
- [ ] **Step 5:** DUR — kullanıcıya sor: GitHub'da public depo oluşturup push etmek ve Vercel projesini kurmak (dışa dönük işlem; kullanıcı onayı olmadan yapılmaz). Onay gelirse: `gh repo create CryptoMehis/<ad> --public --source . --push`; Vercel'de yeni proje + yeni Upstash veritabanı; canlı adreste Task 8 Step 4 kontrollerinin kısa tekrarı.
