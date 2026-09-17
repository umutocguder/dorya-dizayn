<!-- Created by 11hopem (11 Hopem Software Ltd. Şti.) -->
# Dorya Dizayn — Proje Mimarisi, Standartları ve Kuralları

Bu doküman **Dorya Dizayn** (Lüks İç Mimari Tasarım, Konut/Villa Uygulamaları & Nolte Yetkili Bayi) projesine ait teknik mimariyi, geliştirme standartlarını ve bağlayıcı kuralları belirler.

---

## 1. Proje Özeti ve Vizyonu
- **Proje Adı:** Dorya Dizayn
- **Faaliyet Alanı:** Lüks iç mimari tasarım, anahtar teslim konut/villa uygulamaları, Nolte Küchen mutfak & yaşam alanı entegrasyonu, 3D fotogerçekçi mimari görselleştirme ve mimari danışmanlık.
- **İçerik Durumu:** Şimdilik Dorya Mimarlık (`https://doryamimarlik.com.tr`, `~/mycodespaces/nolte-mimarlik`) sitesinin içeriği ile birebir aynı tutulmaktadır.
- **Konum:** `/Users/umut/Documents/antigravity/jolly-salk`
- **Antigravity ID:** `ca336e55-f4c4-4e47-a589-6f1f7935734e`

---

## 2. Temel Teknolojik Yığın
- **İskelet & Mantık:** Vanilla Modern JavaScript (ES Modules, zero-dependency), HTML5, CSS3 Custom Properties.
- **Test Çatısı:** Node.js Native Test Runner (`node --test 'tests/**/*.test.js'`). Sıfır harici bağımlılık.
- **Hosting & CI/CD:** Vercel Static Hosting (`vercel.json`), GitHub Otomatik Webhook Tetikleme.
- **İletişim & Lead Motoru:** WhatsApp Deep Link API (`src/whatsappConsultant.js`).

---

## 3. Kodlama ve Kalite Standartları
1. **Kaynak Kod Dili (%100 İngilizce):** Değişkenler, fonksiyonlar, sınıflar, mimari modüller, testler ve commit mesajları istisnasız İngilizce yazılır. Kullanıcı arayüzü yüksek standartta Türkçe'dir.
2. **11hopem İmzası:** Bütün kaynak kod ve stil dosyalarının en başında `Created by 11hopem (11 Hopem Software Ltd. Şti.)` telif bloğu yer alır.
3. **Zorunlu Otomatik Test:** Yazılan tüm iş mantığı modülleri (`src/`) için `tests/` altında kapsamlı birim testleri yer alır. Testler geçmeden hiçbir kod pushlanamaz.
4. **Güvenlik ve Hukuki Uyum:** XSS sanitizasyonu, telefon normalizasyonu, KVKK Aydınlatma Metni, Gizlilik Politikası ve Mimari Telif / Yasal Bildirimler eksiksiz sunulur.
5. **Kesin Şirket İzolasyonu:** Şirket projelerine (`/Users/umut/intetra/`) kesinlikle dokunulmaz.
