/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const STUDIO_PROFILE = {
  projectName: "Dorya Dizayn",
  brandName: "Dorya Dizayn",
  originalBrandName: "Dorya Mimarlık",
  officialTitle: "DORYA MİMARLIK MAKİNA İNŞAAT MOBİLYA GIDA SAN.TİC.LTD.ŞTİ.",
  founder: "Mimar Aysun Özçelik",
  founderTitle: "Kurucu & Baş Mimar",
  experienceYears: 25,
  city: "Konya",
  district: "Meram",
  address: "Şeyh Sadrettin Mah. Ferit Paşa Cad. 42040 Meram / KONYA",
  phone: "0332 320 00 07",
  phoneFormatted: "(0332) 320 00 07",
  whatsapp: "905354031363",
  email: "info@doryamimarlik.com.tr",
  googleMapsUrl: "https://maps.google.com/?q=Şeyh+Sadrettin+Mah.+Ferit+Paşa+Cad.+42040+Meram+Konya",
  dealership: "Alman Mutfak & Gardırop Sistemleri Yetkili Bayi",
  philosophy: "Yaşam alanlarında estetiği ön plana çıkartıp, projelerimize sanatımızı yansıtıyoruz. Altına imzamızı attığımız her proje ticari boyutun ötesinde mekan ruhu ve yeni bir heyecan taşır.",
  history: "Bugünkü başarılı ve öncü tasarım vizyonunun temeli Dorya Dizayn – Eurodecor işbirliği ile atıldı. Yaklaşık 12 yıl süren başarılı birlikteliğin ardından, Dorya Dizayn kendi özgün tasarımları ve Alman mutfak ve gardırop sistemleriyle Konya ve Türkiye genelinde seçkin mekanlara imza atmaya devam etmektedir."
};

export const STUDIO_METRICS = [
  { value: "25+", label: "Yıllık Tecrübe", note: "Konya ve Türkiye genelinde çeyrek asırlık mimari birikim" },
  { value: "21+", label: "İkonik Proje", note: "Villa, rezidans, ticari ve konsept yapılar" },
  { value: "28+", label: "Kurumsal Referans", note: "Konya'nın lider inşaat ve gayrimenkul markaları" },
  { value: "%100", label: "Özel Üretim", note: "Anahtar teslim şantiye ve atölye işçiliği" }
];

export const PROJECT_CATEGORIES = [
  { id: "all", label: "Tüm Projeler", labelEn: "All Projects" },
  { id: "residential", label: "Villa & Konut", labelEn: "Villa & Residence" },
  { id: "before-after", label: "Öncesi / Sonrası", labelEn: "Before & After" },
  { id: "commercial", label: "Ticari & Mağaza", labelEn: "Commercial & Retail" },
  { id: "concept", label: "Tasarım & Konsept", labelEn: "Design & Concept" }
];

export const PROJECTS = [
  {
    id: "yakapark-konutlari",
    title: "Yakapark Konutları Dekorasyonu",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Meram / Konya",
    year: "2021",
    summary: "Konfor, fonksiyonellik ve çağdaş estetiğin harmanlandığı lüks rezidans iç mimari uygulaması.",
    coverImage: "assets/images/projeler/yakapark-konutlari/9.webp",
    images: [
      "assets/images/projeler/yakapark-konutlari/9.webp",
      "assets/images/projeler/yakapark-konutlari/1.webp",
      "assets/images/projeler/yakapark-konutlari/8.webp",
      "assets/images/projeler/yakapark-konutlari/2.webp",
      "assets/images/projeler/yakapark-konutlari/3.webp",
      "assets/images/projeler/yakapark-konutlari/4.webp",
      "assets/images/projeler/yakapark-konutlari/5.webp",
      "assets/images/projeler/yakapark-konutlari/6.webp",
      "assets/images/projeler/yakapark-konutlari/7.webp"
    ]
  },
  {
    id: "villa-dekorasyonu-1",
    title: "Meram Villa Dekorasyonu I",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2020",
    summary: "Geniş salon, galeri boşluğu ve özel üretim ahşap lambri detaylarıyla zenginleştirilmiş villa yaşam alanı.",
    coverImage: "assets/images/projeler/villa-dekorasyonu-1/4.webp",
    images: [
      "assets/images/projeler/villa-dekorasyonu-1/1.webp",
      "assets/images/projeler/villa-dekorasyonu-1/2.webp",
      "assets/images/projeler/villa-dekorasyonu-1/3.webp",
      "assets/images/projeler/villa-dekorasyonu-1/4.webp",
      "assets/images/projeler/villa-dekorasyonu-1/5.webp",
      "assets/images/projeler/villa-dekorasyonu-1/6.webp"
    ]
  },
  {
    id: "villa-dekorasyonu-2",
    title: "Özel Konut Villa Dekorasyonu II",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2021",
    summary: "Açık plan mutfak, ada tezgah entegrasyonu ve doğal taş yüzeylerin hakim olduğu modern villa dönüşümü.",
    coverImage: "assets/images/projeler/villa-dekorasyonu-2/cover.webp",
    images: [
      "assets/images/projeler/villa-dekorasyonu-2/cover.webp",
      "assets/images/projeler/villa-dekorasyonu-2/1.webp",
      "assets/images/projeler/villa-dekorasyonu-2/2.webp",
      "assets/images/projeler/villa-dekorasyonu-2/3.webp",
      "assets/images/projeler/villa-dekorasyonu-2/5.webp"
    ]
  },
  {
    id: "villa-dekorasyonu-3",
    title: "Prestij Villa Dekorasyonu III",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2021",
    summary: "Gizli aydınlatma bantları, monolitik şömine tasarımı ve akustik ahşap kaplamalarla donatılmış elit yaşam alanı.",
    coverImage: "assets/images/projeler/villa-dekorasyonu-3/cover.webp",
    images: [
      "assets/images/projeler/villa-dekorasyonu-3/cover.webp",
      "assets/images/projeler/villa-dekorasyonu-3/5.webp",
      "assets/images/projeler/villa-dekorasyonu-3/2.webp",
      "assets/images/projeler/villa-dekorasyonu-3/3.webp",
      "assets/images/projeler/villa-dekorasyonu-3/4.webp"
    ]
  },
  {
    id: "ikiz-villa-dekorasyonu",
    title: "İkiz Villa İç Mimari Projesi",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Meram / Konya",
    year: "2020",
    summary: "Simetrik mimari kurguyu kişiye özel zevklerle ayrıştıran çift konut iç tasarım ve anahtar teslim uygulaması.",
    coverImage: "assets/images/projeler/ikiz-villa-dekorasyonu/6.webp",
    images: [
      "assets/images/projeler/ikiz-villa-dekorasyonu/6.webp",
      "assets/images/projeler/ikiz-villa-dekorasyonu/7.webp",
      "assets/images/projeler/ikiz-villa-dekorasyonu/1.webp",
      "assets/images/projeler/ikiz-villa-dekorasyonu/2.webp",
      "assets/images/projeler/ikiz-villa-dekorasyonu/3.webp"
    ]
  },
  {
    id: "mutfak-dekorasyonu",
    title: "Konsept Mutfak Yaşam Alanı",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2021",
    summary: "Alman mutfak mekanizmaları, mat lake kapaklar ve ergonomik depolama adasıyla donatılmış mutfak projesi.",
    coverImage: "assets/images/projeler/mutfak-dekorasyonu/1.webp",
    images: [
      "assets/images/projeler/mutfak-dekorasyonu/1.webp",
      "assets/images/projeler/mutfak-dekorasyonu/2.webp"
    ]
  },
  {
    id: "numune-daire-1",
    title: "Lüks Numune Daire Dekorasyonu I",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Selçuklu / Konya",
    year: "2020",
    summary: "Konut satış ofisleri ve gayrimenkul projeleri için tasarlanan yüksek standartlı örnek daire projesi.",
    coverImage: "assets/images/projeler/numune-daire/cover.webp",
    images: [
      "assets/images/projeler/numune-daire/cover.webp",
      "assets/images/projeler/numune-daire/3.webp",
      "assets/images/projeler/numune-daire/2.webp"
    ]
  },
  {
    id: "numune-daire-2",
    title: "Rezidans Numune Daire II",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2021",
    summary: "Ferah renk paleti, fonksiyonel giyinme odası ve özel banyo mobilyaları içeren mimari model daire.",
    coverImage: "assets/images/projeler/numune-daire-2/cover.webp",
    images: [
      "assets/images/projeler/numune-daire-2/cover.webp",
      "assets/images/projeler/numune-daire-2/2.webp",
      "assets/images/projeler/numune-daire-2/3.webp"
    ]
  },
  {
    id: "numune-daire-3",
    title: "Panorama Numune Daire III",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2021",
    summary: "Yalın çizgiler, gizli raylı kapak sistemleri ve estetik tavan aydınlatma kombinasyonu.",
    coverImage: "assets/images/projeler/numune-daire-3/7.webp",
    images: [
      "assets/images/projeler/numune-daire-3/7.webp",
      "assets/images/projeler/numune-daire-3/1.webp",
      "assets/images/projeler/numune-daire-3/2.webp",
      "assets/images/projeler/numune-daire-3/3.webp"
    ]
  },
  {
    id: "daire-dekorasyonu-1",
    title: "Şehir Dairesi İç Mimari Uygulaması I",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2020",
    summary: "Modern kent yaşamına uygun akılcı mekan bölüntüleri ve sıcak malzeme seçkisi.",
    coverImage: "assets/images/projeler/daire-dekorasyonu/1.webp",
    images: [
      "assets/images/projeler/daire-dekorasyonu/1.webp",
      "assets/images/projeler/daire-dekorasyonu/2.webp",
      "assets/images/projeler/daire-dekorasyonu/3.webp"
    ]
  },
  {
    id: "daire-dekorasyonu-2",
    title: "Rezidans Daire Dekorasyonu II",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2021",
    summary: "Açık ton parkeler, brüt beton dokulu duvarlar ve minimalist mobilya uyumu.",
    coverImage: "assets/images/projeler/daire-dekorasyonu-2/cover.webp",
    images: [
      "assets/images/projeler/daire-dekorasyonu-2/cover.webp",
      "assets/images/projeler/daire-dekorasyonu-2/1.webp",
      "assets/images/projeler/daire-dekorasyonu-2/2.webp",
      "assets/images/projeler/daire-dekorasyonu-2/3.webp"
    ]
  },
  {
    id: "daire-dekorasyonu-3",
    title: "Özel Konut Daire Tasarımı III",
    category: "residential",
    categoryLabel: "Villa & Konut",
    location: "Konya",
    year: "2021",
    summary: "Ferah salon, özel çalışma köşesi ve tasarım kitaplık ünitesiyle tamamlanan konut.",
    coverImage: "assets/images/projeler/daire-dekorasyonu-3/2.webp",
    images: [
      "assets/images/projeler/daire-dekorasyonu-3/2.webp",
      "assets/images/projeler/daire-dekorasyonu-3/1.webp"
    ]
  },
  {
    id: "magaza-dekorasyonu",
    title: "Premium Mağaza & Showroom Tasarımı",
    category: "commercial",
    categoryLabel: "Ticari & Mağaza",
    location: "Konya",
    year: "2021",
    summary: "Müşteri akışını yönlendiren vitrin kurgusu, özel aydınlatma senaryoları ve prestijli teşhir üniteleri.",
    coverImage: "assets/images/projeler/magaza-dekorasyonu/20.webp",
    images: [
      "assets/images/projeler/magaza-dekorasyonu/20.webp",
      "assets/images/projeler/magaza-dekorasyonu/1.webp",
      "assets/images/projeler/magaza-dekorasyonu/2.webp",
      "assets/images/projeler/magaza-dekorasyonu/3.webp",
      "assets/images/projeler/magaza-dekorasyonu/4.webp"
    ]
  },
  {
    id: "eczane-dekorasyonu",
    title: "Modern Sağlık & Eczane Mekan Tasarımı",
    category: "commercial",
    categoryLabel: "Ticari & Mağaza",
    location: "Konya",
    year: "2021",
    summary: "Hijyenik yüzeyler, hızlı erişimli ilaç çekmece modülleri ve danışma bankosu entegrasyonu.",
    coverImage: "assets/images/projeler/eczane-dekorasyonu/1.webp",
    images: [
      "assets/images/projeler/eczane-dekorasyonu/1.webp",
      "assets/images/projeler/eczane-dekorasyonu/2.webp",
      "assets/images/projeler/eczane-dekorasyonu/3.webp"
    ]
  },
  {
    id: "kafe-dekorasyonu",
    title: "Kafe & Gastronomi Konsepti (Karakalem & 3D)",
    category: "commercial",
    categoryLabel: "Ticari & Mağaza",
    location: "Konya",
    year: "2020",
    summary: "Karakalem eskizlerden 3D modellemeye ve uygulamaya aktarılan samimi kafe ve bistro deneyimi.",
    coverImage: "assets/images/projeler/kafe-dekorasyonu/15.webp",
    images: [
      "assets/images/projeler/kafe-dekorasyonu/15.webp",
      "assets/images/projeler/kafe-dekorasyonu/18.webp",
      "assets/images/projeler/kafe-dekorasyonu/22.webp",
      "assets/images/projeler/kafe-dekorasyonu/1.webp",
      "assets/images/projeler/kafe-dekorasyonu/2.webp",
      "assets/images/projeler/kafe-dekorasyonu/3.webp"
    ]
  },
  {
    id: "antalya-villa",
    title: "Antalya Akdeniz Villa Renovasyonu",
    category: "before-after",
    categoryLabel: "Öncesi / Sonrası",
    location: "Antalya",
    year: "2021",
    isBeforeAfter: true,
    summary: "Eski tip yazlık villanın açık plan Akdeniz stili ferah bir rezidansa tam dönüşümü.",
    coverImage: "assets/images/projeler/antalya-villa/4.webp",
    images: [
      "assets/images/projeler/antalya-villa/4.webp",
      "assets/images/projeler/antalya-villa/6.webp",
      "assets/images/projeler/antalya-villa/8.webp",
      "assets/images/projeler/antalya-villa/2.webp",
      "assets/images/projeler/antalya-villa/10.webp"
    ]
  },
  {
    id: "garden-villa",
    title: "Garden Villaları Yenileme Projesi",
    category: "before-after",
    categoryLabel: "Öncesi / Sonrası",
    location: "Konya",
    year: "2020",
    isBeforeAfter: true,
    summary: "Bahçe ile iç mekan sınırlarını kaldıran boydan cam cephe ve peyzaj entegrasyonu.",
    coverImage: "assets/images/projeler/garden-villa/2.webp",
    images: [
      "assets/images/projeler/garden-villa/2.webp",
      "assets/images/projeler/garden-villa/4.webp",
      "assets/images/projeler/garden-villa/6.webp",
      "assets/images/projeler/garden-villa/1.webp",
      "assets/images/projeler/garden-villa/3.webp"
    ]
  },
  {
    id: "seminer-salonu",
    title: "Kurumsal Seminer & Konferans Salonu",
    category: "before-after",
    categoryLabel: "Öncesi / Sonrası",
    location: "Konya",
    year: "2020",
    isBeforeAfter: true,
    summary: "Akustik duvar panelleri, kademeli oturma düzeni ve görsel sunum altyapısıyla salon dönüşümü.",
    coverImage: "assets/images/projeler/seminer-salonu/4.webp",
    images: [
      "assets/images/projeler/seminer-salonu/4.webp",
      "assets/images/projeler/seminer-salonu/2.webp",
      "assets/images/projeler/seminer-salonu/1.webp",
      "assets/images/projeler/seminer-salonu/3.webp"
    ]
  },
  {
    id: "cephe-uygulamasi",
    title: "Modern Dış Cephe Mimari Giydirme",
    category: "before-after",
    categoryLabel: "Öncesi / Sonrası",
    location: "Konya",
    year: "2020",
    isBeforeAfter: true,
    summary: "Geleneksel yapı kabuğunun kompozit, kompakt laminant ve taş kaplamalarla modernize edilmesi.",
    coverImage: "assets/images/projeler/cephe-uygulamasi/2.webp",
    images: [
      "assets/images/projeler/cephe-uygulamasi/2.webp",
      "assets/images/projeler/cephe-uygulamasi/1.webp"
    ]
  },
  {
    id: "ankara-cankaya",
    title: "Ankara Çankaya Lüks Salon Tasarımı",
    category: "concept",
    categoryLabel: "Tasarım & Konsept",
    location: "Çankaya / Ankara",
    year: "2021",
    summary: "3D fotogerçekçi görselleştirmelerle modellenen mermer şömine, pirinç detaylı aydınlatma ve salon kurgusu.",
    coverImage: "assets/images/projeler/ankara-cankaya/1.webp",
    images: [
      "assets/images/projeler/ankara-cankaya/1.webp",
      "assets/images/projeler/ankara-cankaya/2.webp",
      "assets/images/projeler/ankara-cankaya/3.webp",
      "assets/images/projeler/ankara-cankaya/4.webp"
    ]
  },
  {
    id: "fransa-salon-tasarimi",
    title: "Fransa Haute-Couture Salon & Gelinlik Butiği",
    category: "concept",
    categoryLabel: "Tasarım & Konsept",
    location: "Fransa",
    year: "2021",
    summary: "Uluslararası standartlarda neoklasik tavan alçıları, pirinç askılıklar ve özel podyum aydınlatması.",
    coverImage: "assets/images/projeler/fransa-salon-tasarimi/1.webp",
    images: [
      "assets/images/projeler/fransa-salon-tasarimi/1.webp",
      "assets/images/projeler/fransa-salon-tasarimi/2.webp",
      "assets/images/projeler/fransa-salon-tasarimi/3.webp",
      "assets/images/projeler/fransa-salon-tasarimi/4.webp"
    ]
  }
];

export const PRODUCT_COLLECTIONS = [
  {
    id: "nolte-kuchen",
    brand: "Alman Mutfak Sistemleri",
    brandEn: "German Kitchen Systems",
    origin: "Almanya",
    tagline: "Alman Mutfak Mühendisliği & Kusursuz Detaylar",
    description: "Alman üretimi mutfak sistemleri; sessiz çekmece mekanizmaları, parmak izi bırakmayan mat lake yüzeyler ve özel depolama çözümleri sunar.",
    image: "assets/images/urunler/nolte-windsor.webp",
    subcategories: [
      {
        name: "Klasik Çerçeveli Kapaklar",
        models: ["Venta", { name: "Windsor Lack", image: "assets/images/urunler/nolte-windsor.webp", note: "" }, "Carisma Lack", "Frame Lack", "Elegance"]
      },
      {
        name: "Modern Düz Kapaklar",
        models: ["Trend Lack", { name: "Nova Lack", image: "assets/images/urunler/nolte-nova.webp", note: "" }, { name: "Portland", image: "assets/images/urunler/nolte-portland.webp", note: "" }, "Manhattan", "Artwood", "Stone", "Feel", "Tavola", "Legno", "Glas Tec Plus", "Glas Tec Satin"]
      }
    ]
  },
  {
    id: "nolte-mobel",
    brand: "Alman Gardırop Sistemleri",
    brandEn: "German Wardrobe Systems",
    origin: "Almanya",
    tagline: "Gardırop, Giyinme Odası ve Yatak Odası Sistemleri",
    description: "Alman modüler gardırop mühendisliği. Akıllı iç aydınlatmalar, yavaşlatıcılı sürgü kapaklar ve kişiselleştirilebilir lüks giyinme odaları.",
    image: "assets/images/urunler/nolte-mobel.webp",
    subcategories: [
      {
        name: "Premium Dolap Serileri",
        models: ["Horizont (Sürgülü & Menteşeli)", "Collection (Özel Modüler)", "Premium Line"]
      }
    ]
  },
  {
    id: "trend-kuchen",
    brand: "Trend Küchen",
    origin: "Almanya",
    tagline: "Genç, Dinamik ve Yenilikçi Yaşam Alanları",
    description: "Şehir hayatının hızına uyum sağlayan, dayanıklı ve şık yüzey alternatifleriyle modern mutfak tasarımları.",
    image: "assets/images/urunler/trend-atlanta.webp",
    subcategories: [
      {
        name: "Tasarım Modelleri",
        models: [{ name: "Atlanta", image: "assets/images/urunler/trend-atlanta.webp", note: "" }, "Madeira", "Milano", "Turin", "Florenz", "Lyon", "Modena", "Valencia", "Seattle", "Savona"]
      }
    ]
  },
  {
    id: "masa-sandalye",
    brand: "Tasarım Masa & Sandalye Grubu",
    brandEn: "Designer Tables & Chairs",
    origin: "İtalya & Almanya Tasarım",
    tagline: "İkonik Yemek Odası, Sandalye ve Sehpa Seçkisi",
    description: "Ödüllü tasarımcıların elinden çıkan deri ve nubuk sandalyeler, açılabilir mekanizmalı seramik tablalı masalar ve heykelsi sehpalar.",
    image: "assets/images/urunler/masa-sandalye.webp",
    subcategories: [
      {
        name: "Masa Koleksiyonu",
        models: ["Suite Table", "BADÚ L/XL", "Blade", "Forest All", "Pechino", "Marcopolo", "Zeus Mt"]
      },
      {
        name: "Sandalye & Koltuk",
        models: ["Apelle S/P/AT", "Guapa S/P", "Marilyn MT", "Danny S/P", "Elettra", "Arva Light", "Gaia"]
      },
      {
        name: "Sehpa & Tamamlayıcı",
        models: ["Mekanizmalı Sehpalar", "Orta & Yan Sehpalar", "Lounge Koltuk", "Bar Tabureleri", "Bistro"]
      }
    ]
  }
];

export const CERTIFICATES = [
  { id: 1, title: "Yetkili Bayilik Sertifikası", image: "assets/images/sertifikalar/1.webp" },
  { id: 2, title: "TSE ve Kalite Standartları Tescili", image: "assets/images/sertifikalar/2.webp" },
  { id: 3, title: "İç Mimari Mesleki Yeterlilik Belgesi", image: "assets/images/sertifikalar/3.webp" },
  { id: 4, title: "Uluslararası Tasarım ve Ürün Sertifikası", image: "assets/images/sertifikalar/4.webp" },
  { id: 5, title: "Eurodecor Bayilik ve Başarı Belgesi", image: "assets/images/sertifikalar/5.webp" },
  { id: 6, title: "Mimari Proje Uygulama Başarı Ödülü", image: "assets/images/sertifikalar/6.webp" },
  { id: 7, title: "Yetkili Servis ve Montaj Güvence Belgesi", image: "assets/images/sertifikalar/7.webp" }
];

export const PRESS_FEATURES = [
  { id: 1, title: "Dorya Dizayn ile Mekanlara Sanatsal Dokunuş", source: "Yerel & Ulusal Basın", image: "assets/images/basinda-biz/1.webp" },
  { id: 2, title: "Mimar Aysun Özçelik: Başarı ve Cesaret Dolu Bir Kariyer", source: "İş Dünyası Dergisi", image: "assets/images/basinda-biz/2.webp" },
  { id: 3, title: "Banyo Mutfak Dergisi, Aralık 2013 – Ocak 2014", source: "Banyo Mutfak", image: "assets/images/basinda-biz/3.webp" },
  { id: 4, title: "Lüks Konutlarda Fonksiyonel Mutfak Çözümleri", source: "Yaşam Dergisi", image: "assets/images/basinda-biz/4.webp" },
  { id: 5, title: "Dorya Dizayn Meram Showroom Açılışı", source: "Haber Bülteni", image: "assets/images/basinda-biz/5.webp" },
  { id: 6, title: "Yenilikçi İç Mimari Akımlar ve Villa Uygulamaları", source: "Tasarım Vizyonu", image: "assets/images/basinda-biz/6.webp" },
  { id: 7, title: "Geleceğin Yaşam Alanları ve Estetik Yaklaşımlar", source: "Basın Yansımaları", image: "assets/images/basinda-biz/7.webp" },
  { id: 8, title: "Konutlarda Malzeme Seçimi ve Akıllı Depolama", source: "Tasarım Dergisi", image: "assets/images/basinda-biz/8.webp" },
  { id: 9, title: "Dorya Dizayn Sektörde 15. Yılını Kutluyor", source: "Ekonomi & Sektör", image: "assets/images/basinda-biz/9.webp" }
];

export const REFERENCES = [
  "Tepekent Mimarlık",
  "Dekor İnşaat",
  "Taleb İnşaat",
  "Özboyacı İnşaat",
  "Şimşek İnşaat",
  "Çakır İnşaat",
  "Helya İnşaat",
  "Tat Yapı",
  "Buga İnşaat",
  "Altunsur İnşaat",
  "Koç İnşaat",
  "Olgar Yapı",
  "Ali Bulut İnşaat",
  "Esbey Mimarlık",
  "Tolgay Yapı",
  "Tamurova İnşaat",
  "Özboyacı - Mercan İnşaat",
  "Salih Ünal İnşaat",
  "Artrom İnşaat",
  "Palabıyık İnşaat",
  "Mercan Yapı",
  "Fatih Konut Yapı",
  "Arçim İnşaat",
  "Gökyıldız İnşaat",
  "Ali Yeşilyurt İnşaat",
  "Remel İnşaat",
  "Medeni Yapı",
  "Mehmet Ufuk Doğan",
  "Yalıkonak İnşaat",
  "Komçim İnşaat"
];

export const BEFORE_AFTER_SHOWCASE = [
  {
    id: "garden-villa-facade",
    title: "Garden Villaları Dış Cephe Yenileme",
    subtitle: "Ham Yapıdan Modern Villa Cephesine Dönüşüm",
    location: "Meram / Konya",
    beforeImage: "assets/images/projeler/garden-villa/1.webp",
    afterImage: "assets/images/projeler/garden-villa/2.webp"
  },
  {
    id: "garden-villa-kitchen",
    title: "Garden Villaları Mutfak & Ada Dönüşümü",
    subtitle: "Şantiyeden Mermer Tezgahlı Mutfağa",
    location: "Meram / Konya",
    beforeImage: "assets/images/projeler/garden-villa/3.webp",
    afterImage: "assets/images/projeler/garden-villa/4.webp"
  },
  {
    id: "seminer-salonu",
    title: "Kurumsal Seminer & Teras Dönüşümü",
    subtitle: "Açık Terastan Lazer Kesim Pergolalı Prestij Alana",
    location: "Konya",
    beforeImage: "assets/images/projeler/seminer-salonu/1.webp",
    afterImage: "assets/images/projeler/seminer-salonu/2.webp"
  },
  {
    id: "cephe-uygulamasi",
    title: "Modern Dış Cephe Mimari Giydirme",
    subtitle: "Kompozit & Doğal Taş Kabuk Modernizasyonu",
    location: "Konya",
    beforeImage: "assets/images/projeler/cephe-uygulamasi/1.webp",
    afterImage: "assets/images/projeler/cephe-uygulamasi/2.webp"
  }
];

