# NEÜ Kardiyoloji – Yeni Web Sitesi (`web/`)

Bu klasör, `neu-cardio.com.tr` için yeni sitenin kaynak kodudur. Depo kökündeki
Streamlit uygulaması (`web_app.py`, `KARDİYO-APP.py`) **ayrıdır ve değiştirilmez**;
yalnızca içerik ve fikir kaynağı olarak kullanıldı.

**Teknoloji:** Next.js (App Router, TypeScript) + Tailwind CSS · Barındırma: Vercel ·
Veritabanı/Giriş: Supabase (EU – Frankfurt).

## Modüller

| Sayfa | Yol | Durum |
|---|---|---|
| Klinik haberleri | `/haberler` | Örnek içerik |
| Güncel literatür | `/literatur` | PubMed'den günlük otomatik (konu filtresi + klinik yayınları) |
| Eğitim | `/egitim` | Simülasyonlar + diyastolik fonksiyon aracı |
| Soru bankası | `/soru-bankasi` | Google tablosundan (Streamlit ile aynı) pratik / sınav / seri modları |
| Klinik çalışmalar | `/calismalar` | Yalnızca giriş yapan ekibe görünür (isimler dahil) |
| Veri girişi | `/calismalar/[slug]/veri-girisi` | Çalışıyor: şifreli giriş, Google Sheets'e yazar |
| Ekip girişi | `/giris` | E-posta + şifre (Supabase Auth) |
| KVKK | `/kvkk` | Taslak metin (hukuk onayı gerekli) |

İçerikler şimdilik `lib/content.ts` içinde; veritabanı şeması `supabase/schema.sql`.

## Otomatik literatür (PubMed)

`/literatur` sayfası PubMed E-utilities ile önde gelen kardiyoloji dergilerinin son 14 günlük
makalelerini listeler (konu filtresiyle) ve adres alanında "Necmettin Erbakan" + kardiyoloji geçen
yayınları "Kliniğimizden yayınlar" bölümünde gösterir. Yanıtlar 24 saat önbellekte tutulur.
Dergi listesi, konular ve kurum sorgusu `lib/pubmed.ts` içinde. İsteğe bağlı `NCBI_API_KEY`
ortam değişkeni (ücretsiz, NCBI hesabından) daha yüksek istek limiti sağlar.

## Soru bankası (Google Sheets'ten okur)

`/soru-bankasi` soruları Streamlit'in kullandığı soru tablosundan okur (`lib/questionBank.ts`),
tabloya hiçbir şey yazmaz. Sayfa en fazla 5 dakikada bir yenilenir.

- Metin soruları: tablonun **3. sekmesi**. Fotoğraflı: `Fotograflar`, videolu: `Videolar` sekmesi.
- Başlıklar: `SoruID | Aktif | Kategori | Soru | A | B | C | D | E | Dogru | Aciklama | Kaynak`
  (+ `GorselDosya` / `VideoDosya`). Yalnızca `Aktif` = TRUE/1/evet satırlar gelir; boş seçenekler gizlenir.
  `Dogru` harf (B) ya da seçeneğin metni olabilir.
- Fotoğraf/video dosyaları Streamlit'in Drive klasöründen adıyla bulunur ve `/api/soru-medya`
  üzerinden servis hesabıyla aktarılır (klasörün herkese açık olması gerekmez).
- Bağlantı kurulamazsa sayfa çökmez; uyarıyla örnek sorular (`lib/sampleQuestions.ts`) gösterilir.
- Pratik mod Streamlit'teki 3B kalp atlasıdır (`public/simulasyon/kalp-atlasi.html`). Metin soruları
  `Anatomi` kolonu, yoksa Kategori + soru metniyle yapılara eşleşir (`lib/atlasTopics.ts`, Streamlit kurallarıyla aynı).
- Kişisel ilerleme, yanlışlar ve en iyi seri yalnızca kullanıcının tarayıcısında tutulur.
- Gereken ortam değişkenleri veri girişiyle aynı: `GOOGLE_CLIENT_EMAIL`, `GOOGLE_PRIVATE_KEY`.
  İsteğe bağlı: `QUESTION_SHEET_ID`, `QUESTION_MEDIA_FOLDER_ID`. Yerel deneme için
  `QUESTION_BANK_FIXTURE` (Sheets yanıtı biçiminde JSON dosyası).

## Asistanlar İçin

`/asistan` altında üç bölüm; hepsi aynı soru tablosundan okunur (`lib/questionBank.ts`):

| Bölüm | Yol | Kaynak |
|---|---|---|
| Teorik Soru Bankası | `/asistan/soru-bankasi` | `SoruBankasi` (3.) sekmesi, metin soruları |
| Doppler Hemodinami | `/asistan/doppler` | `Fotograflar` / `Videolar` satırları, dosyası Drive'da **doppler hemodinami** klasöründe |
| Kliniğimizden Vakalar | `/asistan/vakalar` | `Fotograflar` / `Videolar` satırları, dosyası Drive'da **Neu vakalar** klasöründe |

Görselli sorunun bölümü dosyanın Drive alt klasöründen anlaşılır (`lib/driveMedia.ts`); klasör
bulunamazsa Kaynak kolonunda kitap adı geçiyorsa Doppler'e, geçmiyorsa Vakalar'a düşer.
`GorselURL` / `VideoURL` kolonuna dosya adı (ör. `dh_vaka01_lvot_cw.png`) yazılır. Eski `/soru-bankasi` yönlenir.

Vakalar'da aynı dosyayı kullanan satırlar tek kartta, tablo sırasıyla açılır. Aynı vakanın soruları farklı dosya
kullanıyorsa satırların isteğe bağlı `Vaka` kolonuna aynı değer (ör. `mitral-prolapsus-01`) yazılır; sonraki görüntü
kendi sorusu açılana kadar kilitli görünür. Ekranda tek soru durur; ileri düğmesi soru çözülünce açılır.

## EKG Odası (`/ekg`)

| Bölüm | Yol | Erişim |
|---|---|---|
| Simülasyon (36 vaka) ve Yaklaşım | `/ekg/simulasyon` | Herkese açık |
| Örnek EKG'ler (500 sentetik EKG) | `/ekg/okuma` | Ekip girişi ya da stajyer şifresi |
| Gerçek EKG'ler (eklenince görünür) | `/ekg/gercek` | Ekip girişi ya da stajyer şifresi |
| Vizite katıl | `/ekg/katil?kod=…` | Herkese açık (6 haneli kod / karekod) |
| Vizit aç, sonuçlar, stajyer şifresi | `/ekg/yarisma` | Ekip girişi |

- **Kurulum:** `supabase/ekg-odasi.sql` Supabase → SQL Editor'da bir kez çalıştırılır. Yeni ortam değişkeni gerekmez.
- **Sayfa:** `public/simulasyon/ekg/` tek sayfa, üç sekme (`index.html`, `oda.css`, `oda.js`). Tasarım, vakalar ve hasta görselleri `NEU-EKG-Odasi.html` dosyasından.
  `vakalar.js` 36 vaka ve yaklaşım kartları, `sim-ekg.js` bu vakaların EKG'si, `ekg.js` 500 EKG'nin üreteci, ortak EKG kâğıdı ve Yaklaşım'daki tek vuruluk patern çizimleri (`desen`).
  Hastalar kurgusaldır.
- **Örnek EKG bankası:** `tools/ekg-bankasi/` altındaki `uret.js` (1–100), `ek1.js`, `ek2.js`, `ek3.js` (101–500) düzenlenir, `node tools/ekg-bankasi/uret.js` ile `web/lib/ekgBankasi.json` yeniden üretilir.
  Bankayı `/api/ekg-bankasi` yalnızca yetkili kullanıcıya verir; yarışmacı yalnızca o an sorulan EKG'nin çizim verisini alır.
- **İngilizcesi:** `/en/ekg` altında aynı sayfalar. `index-en.html` + `vakalar-en.js` (36 vaka, yaklaşım kartları), `lib/ekgBankasiEn.json` (500 EKG, Türkçe metne göre eşlenir).
  Türkçe metin değişirse İngilizcesi de güncellenir; banka için `node tools/ekg-bankasi/en-kontrol.js` eksikleri listeler. Yarışma, açıldığı sayfanın dilinde kaydedilir (`/en/ekg/yarisma` → İngilizce sorular).
- **Gerçek EKG ekleme:** görsel Drive'da soru görselleri klasörünün altındaki **EKG** klasörüne, satır soru tablosunun `Fotograflar`
  sekmesine eklenir (Kategori `EKG - …`, dosya adı `GorselURL`). Depo herkese açık olduğu için gerçek EKG'ler **asla** depoya konmaz.
  Ad, TC, protokol no ve tarih yüklemeden önce görselden silinmelidir.
- **Yarışma:** doğru cevap süre bitene kadar telefona gönderilmez. Sonuçlar 180 gün saklanır, hoca silebilir.

## Klinik çalışma veri girişi (Google Sheets)

Şimdilik veriler veritabanına değil, **Google Sheets**'e yazılır (Streamlit ile aynı mantık).
Yeni çalışmalar ileride Supabase'e alınabilir.

- 5 çalışmanın formları Streamlit'teki formlardan çıkarıldı (`lib/studyForms.data.ts`);
  sütun adları Streamlit ile aynıdır. BMI, BSA, LAVI, PASP, TAPSE/PASP gibi değerler
  sunucuda aynı formüllerle hesaplanır (`lib/studyForms.ts`).
- Her çalışma aynı tablonun içinde **ayrı bir sekmeye** yazılır (`WEB - H-Type HT`, `WEB - AFMR` ...;
  bkz. `lib/studyConfig.ts`). Sekme yoksa ilk kayıtta oluşur. Streamlit'in sekmelerine dokunulmaz.
- `KayıtID` = katılımcı kodu + ziyaret + tarih. Aynı KayıtID tekrar kaydedilirse satır güncellenir.
- Her satıra `Etik Kurul No` ve `Kayıt Zamanı` eklenir.
- Giriş: kişiye özel **e-posta + şifre** (Supabase Auth). Supabase'de yalnızca kullanıcı hesapları
  tutulur, çalışma verisi tutulmaz. Her satıra kaydeden kişinin e-postası (`Kaydeden`) yazılır.
- Etik kurul onay numarası opsiyonel: `lib/content.ts` içinde girilirse gösterilir ve her satıra yazılır.

**Vercel ortam değişkenleri:** `GOOGLE_CLIENT_EMAIL` ve `GOOGLE_PRIVATE_KEY` (Streamlit
secrets'taki `[gcp_service_account]` bölümünden `client_email` ve `private_key`). Tablo kimliği
ve Supabase değerleri kodda tanımlı. Servis hesabının e-postası tabloya **Düzenleyici**
olarak paylaşılmış olmalı (Streamlit için zaten paylaşılmış durumda).

### Kullanıcı hesapları (Supabase)

1. supabase.com → New project, bölge **Central EU (Frankfurt)**.
2. Authentication → Sign In / Providers → **Email** açık; **"Allow new users to sign up" KAPALI**
   (böylece dışarıdan kimse hesap açamaz).
3. Kullanıcı eklemek: Authentication → Users → **Add user → Create new user** → e-posta + şifre,
   "Auto Confirm User" işaretli. Hesabı kapatmak için aynı ekrandan kullanıcıyı silin.
4. Proje adresi ve publishable anahtar `lib/supabaseConfig.ts` içinde tanımlı; Vercel'e ayrıca girmeye gerek yok.

Şifre sıfırlama şimdilik yönetici tarafından (Users ekranından) yapılır.

## Etik / KVKK ilkeleri (veri girişi)

- Ad, TC kimlik no, telefon, dosya/protokol numarası tutulmaz; hasta yalnızca
  çalışmaya özel takma kodla (ör. `HT-001`) tanımlanır. Eşleştirme listesi sitede değil,
  sorumlu araştırmacıda kalır.
- Serbest metin alanlarında telefon/TC gibi uzun rakam dizileri reddedilir.
- Sitede kayıt listeleme/görüntüleme yok; veriler yalnızca tabloya yetkili kişilerce erişilir.
- İleride Supabase'e geçilen çalışmalarda `supabase/schema.sql` (rol bazlı erişim, `audit_log`,
  AB-Frankfurt) kullanılacak.

## Yerelde çalıştırma

```bash
cd web
npm install
cp .env.example .env.local   # Supabase anahtarlarını girin (opsiyonel)
npm run dev                  # http://localhost:3000
```

## Vercel'e yayın

1. vercel.com → **Add New → Project** → GitHub'dan `neu-kardiyo-app` deposunu seçin.
2. **Root Directory** = `web` (önemli: Streamlit kodu kökte kalır).
3. Framework otomatik "Next.js" gelir. Environment Variables bölümüne `.env.example`
   içindeki değişkenleri ekleyin → **Deploy**.
4. Project → **Settings → Domains** → `neu-cardio.com.tr` ve `www.neu-cardio.com.tr` ekleyin.

## METUnic DNS kayıtları

METUnic panelinde alan adı → DNS yönetimi bölümüne şunları ekleyin
(Vercel'in Domains ekranında gösterdiği değerler esastır, farklıysa onları kullanın):

| Tür | Ad (Host) | Değer |
|---|---|---|
| A | `@` | `76.76.21.21` |
| CNAME | `www` | `cname.vercel-dns.com` |

- `@` için mevcut başka A/AAAA kaydı varsa (park sayfası vb.) silin.
- E-posta kullanıyorsanız MX kayıtlarına dokunmayın.
- Yayılma genelde birkaç dakika–birkaç saat sürer; Vercel SSL sertifikasını otomatik üretir.
