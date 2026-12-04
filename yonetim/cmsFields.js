/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const CMS_DEFAULT_SECTIONS = [
  { id: 'hero', label: 'Hero & Vitrin Girişi' },
  { id: 'hakkimizda', label: 'Hakkımızda & Dorya Standartları' },
  { id: 'tasarim-studyosu', label: '3D Oda & Mutfak Tasarım Stüdyosu' },
  { id: 'projeler', label: 'İmzalı Tasarım Projeleri' },
  { id: 'oncesi-sonrasi', label: 'Öncesi & Sonrası Karşılaştırması' },
  { id: 'koleksiyonlar', label: 'Nolte Mutfak & Yaşam Koleksiyonları' },
  { id: 'basin-sertifika', label: 'Basında Biz & Sertifikalar' },
  { id: 'referanslar', label: 'Kurumsal Referanslar' },
  { id: 'kesif-sihirbazi', label: 'Tasarım Keşif Sihirbazı' },
  { id: 'iletisim', label: 'Showroom & İletişim' }
];

export const STUDIO_MODEL_TYPES = [
  { id: 'kitchen-straight', label: 'Düz Mutfak Modülü (Nolte)' },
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
    title: 'Hero (Giriş Vitrini)',
    fields: [
      { key: 'heroBadge', label: 'Üst Rozet' },
      { key: 'heroGeoTag', label: 'Konum Etiketi' },
      { key: 'heroTitle', label: 'Ana Başlık' },
      { key: 'heroDescription', label: 'Hero Açıklaması', multiline: true },
      { key: 'btnOpen3dStudio', label: '3D Stüdyo Buton Metni' },
      { key: 'btnExploreProjects', label: 'Projeler Buton Metni' },
      { key: 'btnPlanDiscovery', label: 'Keşif Planla Buton Metni' },
      { key: 'heroShowroomBadge', label: 'Vitrin Kartı Üst Etiket' },
      { key: 'heroShowroomLoc', label: 'Vitrin Kartı Konum' }
    ]
  },
  {
    id: 'about',
    title: 'Hakkımızda & Vizyon',
    fields: [
      { key: 'aboutBadge', label: 'Fotoğraf Üstü Rozet' },
      { key: 'aboutEyebrow', label: 'Üst Küçük Başlık' },
      { key: 'aboutTitle', label: 'Hakkımızda Başlığı' },
      { key: 'aboutQuote', label: 'Kurucu Sözü', multiline: true },
      { key: 'aboutP1', label: '1. Paragraf', multiline: true },
      { key: 'aboutP2', label: '2. Paragraf', multiline: true }
    ]
  },
  {
    id: 'studio',
    title: '3D Oda & Mutfak Stüdyosu Başlıkları',
    fields: [
      { key: 'studioEyebrow', label: 'Üst Başlık' },
      { key: 'studioTitle', label: 'Ana Başlık' },
      { key: 'studioSubtitle', label: 'Alt Açıklama', multiline: true },
      { key: 'studioSendWhatsAppBtn', label: 'WhatsApp Plan Gönder Butonu' }
    ]
  },
  {
    id: 'sections',
    title: 'Portföy, Koleksiyon & İletişim Başlıkları',
    fields: [
      { key: 'projEyebrow', label: 'Projeler Üst Başlık' },
      { key: 'projTitle', label: 'Projeler Başlığı' },
      { key: 'projSubtitle', label: 'Projeler Alt Yazısı', multiline: true },
      { key: 'collEyebrow', label: 'Koleksiyonlar Üst Başlık' },
      { key: 'collTitle', label: 'Koleksiyonlar Başlığı' },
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
