/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const CMS_DEFAULT_SECTIONS = [
  { id: 'hero', label: 'Hero & Vitrin Girişi' },
  { id: 'referanslar', label: 'Kurumsal Referanslar Vitrini' },
  { id: 'tasarim-studyosu-ozet', label: '3D Ev & Mekan Tasarım Stüdyosu' },
  { id: 'projeler', label: 'Seçili Tasarım Projeleri' },
  { id: 'hakkimizda', label: 'Kurumsal Vizyon & Hakkımızda' },
  { id: 'iletisim', label: 'Showroom & Keşif Randevusu' }
];

export const STUDIO_MODEL_TYPES = [
  { id: 'kitchen-straight', label: 'Düz Özel Üretim Mutfak Modülü' },
  { id: 'kitchen-l', label: 'L-Köşe Mutfak' },
  { id: 'kitchen-island', label: 'Mutfak Adası & Bar' },
  { id: 'kitchen-tall', label: 'Boy Dolap & Ankastre Kule' },
  { id: 'sofa-l', label: 'L Köşe Koltuk' },
  { id: 'sofa-3seat', label: '3 Kişilik Keten Koltuk' },
  { id: 'armchair', label: 'Berjer Tekli Koltuk' },
  { id: 'coffee-table', label: 'Mermer / Ahşap Orta Sehpa' },
  { id: 'tv-unit', label: 'TV Ünitesi & Duvar Paneli' },
  { id: 'dining-table', label: 'Mermer / Masif Yemek Masası' },
  { id: 'rug', label: 'El Dokuma Halı' },
  { id: 'bed-double', label: 'Çift Kişilik Karyola' },
  { id: 'wardrobe', label: 'Sürme / Cam Kapaklı Gardırop' },
  { id: 'console', label: 'Dresuar / Konsol' }
];

export const ROOM_TYPES_FOR_ADMIN = [
  { id: 'kitchen', label: 'Mutfak' },
  { id: 'living', label: 'Salon / Yaşam Odası' },
  { id: 'bedroom', label: 'Yatak Odası / Giyinme' },
  { id: 'open-plan', label: 'Açık Plan Salon + Mutfak' },
  { id: 'residence-1plus1', label: '1+1 Rezidans' },
  { id: 'villa-floor', label: 'Villa Tam Kat' }
];

export const PROJECT_CATEGORIES_FOR_ADMIN = [
  { id: 'residential', label: 'Konut & Villa' },
  { id: 'before-after', label: 'Öncesi & Sonrası' },
  { id: 'commercial', label: 'Ticari Mekan' },
  { id: 'concept', label: '3D Konsept' }
];

export const CMS_TEXT_GROUPS = [
  {
    id: 'seo',
    title: 'SEO & Marka Kimliği',
    fields: [
      { key: 'metaTitle', label: 'Sayfa Başlığı (Title)' },
      { key: 'metaDescription', label: 'Meta Açıklama', multiline: true },
      { key: 'brandTitle', label: 'Marka Adı' },
      { key: 'brandSubtitle', label: 'Marka Alt Başlığı' }
    ]
  },
  {
    id: 'hero',
    title: 'Hero (Giriş Vitrini & Ana Metin)',
    fields: [
      { key: 'heroBadge', label: 'Üst Rozet' },
      { key: 'heroGeoTag', label: 'Konum Etiketi' },
      { key: 'heroTitle', label: 'Ana Başlık' },
      { key: 'heroDescription', label: 'Hero Ana Giriş Açıklaması (Dinamik Paragraf)', multiline: true },
      { key: 'statExpLabel', label: '1. Sayaç Etiketi (Tecrübe)' },
      { key: 'statProjLabel', label: '2. Sayaç Etiketi (Proje)' },
      { key: 'statRefLabel', label: '3. Sayaç Etiketi (Referans)' },
      { key: 'btnOpen3dStudio', label: '3D Stüdyo Buton Metni' },
      { key: 'btnExploreProjects', label: 'Projeler Buton Metni' },
      { key: 'btnPlanDiscovery', label: 'Keşif Planla Buton Metni' },
      { key: 'heroShowroomBadge', label: 'Vitrin Kartı Üst Etiket' },
      { key: 'heroShowroomLoc', label: 'Vitrin Kartı Konum' },
      { key: 'dustHint', label: 'Açılış Kaydırma Notu' },
      { key: 'dustPlanTitle', label: 'Açılış 2. Sahne Başlığı' },
      { key: 'dustPlanText', label: 'Açılış 2. Sahne Metni' },
      { key: 'dustBuildTitle', label: 'Açılış 3. Sahne Başlığı' },
      { key: 'dustBuildText', label: 'Açılış 3. Sahne Metni' },
      { key: 'dustKitchenTitle', label: 'Açılış 4. Sahne Başlığı' },
      { key: 'dustKitchenText', label: 'Açılış 4. Sahne Metni' },
      { key: 'dustFinalTitle', label: 'Açılış Son Sahne Başlığı' },
      { key: 'dustFinalText', label: 'Açılış Son Sahne Metni' },
      { key: 'dustFinalLink', label: 'Açılış Son Sahne Butonu' },
      { key: 'dustSkip', label: 'Animasyonu Geç Bağlantısı' }
    ]
  },
  {
    id: 'references',
    title: 'Kurumsal Referanslar Vitrini',
    fields: [
      { key: 'refEyebrow', label: 'Referanslar Üst Başlık' },
      { key: 'refTitle', label: 'Referanslar Başlığı' },
      { key: 'refSubtitle', label: 'Referanslar Alt Açıklaması', multiline: true },
      { key: 'homeRefAllBtn', label: 'Tüm Referanslar Butonu' }
    ]
  },
  {
    id: 'about',
    title: 'Hakkımızda, Vizyon & Özellik Kutuları',
    fields: [
      { key: 'aboutBadge', label: 'Fotoğraf Üstü Rozet' },
      { key: 'aboutEyebrow', label: 'Üst Küçük Başlık' },
      { key: 'aboutTitle', label: 'Hakkımızda Başlığı' },
      { key: 'aboutQuote', label: 'Kurumsal Söz / Manifesto', multiline: true },
      { key: 'aboutP1', label: '1. Paragraf', multiline: true },
      { key: 'aboutP2', label: '2. Paragraf', multiline: true },
      { key: 'feat1Title', label: 'Özellik 1 Başlık' },
      { key: 'feat1Desc', label: 'Özellik 1 Açıklama', multiline: true },
      { key: 'feat2Title', label: 'Özellik 2 Başlık' },
      { key: 'feat2Desc', label: 'Özellik 2 Açıklama', multiline: true },
      { key: 'feat3Title', label: 'Özellik 3 Başlık' },
      { key: 'feat3Desc', label: 'Özellik 3 Açıklama', multiline: true },
      { key: 'feat4Title', label: 'Özellik 4 Başlık' },
      { key: 'feat4Desc', label: 'Özellik 4 Açıklama', multiline: true },
      { key: 'homeAboutMoreBtn', label: 'Stüdyo & Referanslar Butonu' },
      { key: 'homeCollBtn', label: 'Koleksiyonlar Butonu' }
    ]
  },
  {
    id: 'studio',
    title: '3D Oda & Mutfak Stüdyosu Başlıkları',
    fields: [
      { key: 'homeStudioEyebrow', label: 'Ana Sayfa Stüdyo Üst Başlık' },
      { key: 'homeStudioTitle', label: 'Ana Sayfa Stüdyo Başlığı' },
      { key: 'homeStudioDesc', label: 'Ana Sayfa Stüdyo Açıklaması', multiline: true },
      { key: 'homeStudioLaunchBtn', label: 'Ana Sayfa Stüdyo Butonu' },
      { key: 'studioEyebrow', label: 'Stüdyo Sayfası Üst Başlık' },
      { key: 'studioTitle', label: 'Stüdyo Sayfası Ana Başlık' },
      { key: 'studioSubtitle', label: 'Stüdyo Sayfası Alt Açıklama', multiline: true },
      { key: 'studioSendWhatsAppBtn', label: 'WhatsApp Plan Gönder Butonu' }
    ]
  },
  {
    id: 'sections',
    title: 'Portföy, Koleksiyon, İletişim & Footer',
    fields: [
      { key: 'homeProjEyebrow', label: 'Ana Sayfa Projeler Üst Başlık' },
      { key: 'homeProjTitle', label: 'Ana Sayfa Projeler Başlığı' },
      { key: 'homeProjDesc', label: 'Ana Sayfa Projeler Açıklaması', multiline: true },
      { key: 'homeProjAllBtn', label: 'Tüm Projeler Butonu' },
      { key: 'projEyebrow', label: 'Projeler Üst Başlık' },
      { key: 'projTitle', label: 'Projeler Başlığı' },
      { key: 'projSubtitle', label: 'Projeler Alt Yazısı', multiline: true },
      { key: 'collEyebrow', label: 'Koleksiyonlar Üst Başlık' },
      { key: 'collTitle', label: 'Koleksiyonlar Başlığı' },
      { key: 'collSubtitle', label: 'Koleksiyonlar Açıklaması', multiline: true },
      { key: 'homeConciergeEyebrow', label: 'Randevu Kartı Üst Başlık' },
      { key: 'homeConciergeTitle', label: 'Randevu Kartı Başlığı' },
      { key: 'homeConciergeDesc', label: 'Randevu Kartı Açıklaması', multiline: true },
      { key: 'homeConciergeBtn', label: 'Randevu Kartı Butonu' },
      { key: 'wizEyebrow', label: 'Sihirbaz Üst Başlık' },
      { key: 'wizTitle', label: 'Sihirbaz Başlığı' },
      { key: 'wizBtnSubmit', label: 'Sihirbaz Gönder Butonu' },
      { key: 'contactEyebrow', label: 'İletişim Üst Başlık' },
      { key: 'contactTitle', label: 'İletişim Başlığı' },
      { key: 'contactSubtitle', label: 'İletişim Alt Açıklama', multiline: true },
      { key: 'contactShowroomAddress', label: 'Showroom Adresi' },
      { key: 'footerDesc', label: 'Footer Açıklaması', multiline: true }
    ]
  }
];
