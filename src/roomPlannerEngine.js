/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const ROOM_DIMENSION_LIMITS = {
  minWidth: 2.5,
  maxWidth: 14.0,
  minDepth: 2.5,
  maxDepth: 14.0,
  minHeight: 2.4,
  maxHeight: 4.4,
  gridStep: 0.1
};

export const ROOM_TYPES = [
  {
    id: 'villa-floor',
    isMultiRoom: true,
    nameTr: 'Villa Katı (Çoklu Oda)',
    nameEn: 'Villa Floor Suite (Multi-Room)',
    descTr: 'Nolte mutfak kanadı, yemek bölümü, salon ve ebeveyn yatak süiti bir arada.',
    descEn: 'Full villa floor with Nolte kitchen wing, dining bay, lounge, and master suite.',
    defaultDims: { width: 11.4, depth: 7.6, height: 3.1 }
  },
  {
    id: 'residence-1plus1',
    isMultiRoom: true,
    nameTr: '1+1 Lüks Rezidans',
    nameEn: '1+1 Luxury Residence',
    descTr: 'Açık Nolte mutfaklı salon ile ayrı yatak & giyinme odası planı.',
    descEn: 'Open-plan Nolte kitchen & lounge paired with a partitioned master bedroom.',
    defaultDims: { width: 8.8, depth: 5.8, height: 2.9 }
  },
  {
    id: 'open-plan',
    isMultiRoom: false,
    nameTr: 'Açık Konsept (Mutfak + Salon)',
    nameEn: 'Open-Plan (Kitchen + Living)',
    descTr: 'Nolte ada mutfak ve Dorya özel üretim salon mobilyaları tek mekanda.',
    descEn: 'German Nolte island kitchen combined with Dorya bespoke lounge furniture.',
    defaultDims: { width: 8.2, depth: 5.4, height: 3.0 }
  },
  {
    id: 'kitchen',
    isMultiRoom: false,
    nameTr: 'Nolte Mutfak Stüdyo',
    nameEn: 'Nolte Kitchen Studio',
    descTr: 'Alman Nolte Küchen modülleri, ada tezgah ve yemek alanı kurgusu.',
    descEn: 'German Nolte Küchen modules, island counter, and dining setup.',
    defaultDims: { width: 4.8, depth: 4.2, height: 2.8 }
  },
  {
    id: 'living',
    isMultiRoom: false,
    nameTr: 'Salon & Oturma Alanı',
    nameEn: 'Living & Lounge Space',
    descTr: 'Dorya özel üretim koltuklar, TV duvar ünitesi ve mermer sehpalar.',
    descEn: 'Dorya bespoke sofas, TV wall unit, and natural marble coffee tables.',
    defaultDims: { width: 5.8, depth: 4.6, height: 2.9 }
  },
  {
    id: 'bedroom',
    isMultiRoom: false,
    nameTr: 'Yatak & Giyinme Odası',
    nameEn: 'Bedroom & Dressing Suite',
    descTr: 'Özel tasarım karyola ve Nolte Möbel cam kapaklı gardırop sistemleri.',
    descEn: 'Bespoke bed frame with Nolte Möbel illuminated glass wardrobe systems.',
    defaultDims: { width: 4.8, depth: 4.2, height: 2.8 }
  }
];

export const FLOOR_MATERIALS = [
  { id: 'herringbone-walnut', nameTr: 'Balıksırtı Koyu Ceviz', nameEn: 'Herringbone Walnut', primary: '#473222', secondary: '#342317', pattern: 'herringbone', roughness: 0.45 },
  { id: 'herringbone-oak', nameTr: 'Balıksırtı Doğal Meşe', nameEn: 'Herringbone Warm Oak', primary: '#a2825a', secondary: '#8b6d48', pattern: 'herringbone', roughness: 0.52 },
  { id: 'calacatta-marble', nameTr: 'Calacatta Gold Mermer', nameEn: 'Calacatta Gold Marble', primary: '#ece7de', secondary: '#c5a880', pattern: 'marble', roughness: 0.18 },
  { id: 'nero-marquina', nameTr: 'Nero Marquina Mermer', nameEn: 'Nero Marquina Marble', primary: '#1b1d22', secondary: '#c5a880', pattern: 'marble', roughness: 0.2 },
  { id: 'travertine-stone', nameTr: 'Doğal Traverten Taş', nameEn: 'Natural Travertine', primary: '#c8bca9', secondary: '#b3a590', pattern: 'tile', roughness: 0.62 }
];

export const WALL_MATERIALS = [
  { id: 'obsidian-plaster', nameTr: 'Obsidyen Kireç Sıva', nameEn: 'Obsidian Lime Plaster', color: '#1f2229', trimColor: '#c5a880' },
  { id: 'warm-alabaster', nameTr: 'Sıcak Alabaster', nameEn: 'Warm Alabaster', color: '#e6e0d5', trimColor: '#8c7352' },
  { id: 'greige-stone', nameTr: 'Kaşmir Taş Gri', nameEn: 'Cashmere Greige', color: '#8f897f', trimColor: '#c5a880' },
  { id: 'espresso-charcoal', nameTr: 'Nolte Antrasit Mat', nameEn: 'Nolte Matte Anthracite', color: '#2b2f38', trimColor: '#dfcaa7' }
];

export const ITEM_FINISH_PALETTE = [
  { id: 'default', nameTr: 'Tema Varsayılanı', nameEn: 'Theme Default', hex: null },
  { id: 'cream-boucle', nameTr: 'Ekru Bukle / Kaşmir', nameEn: 'Cream Bouclé / Cashmere', hex: '#e2dbd0' },
  { id: 'anthracite', nameTr: 'Mat Antrasit', nameEn: 'Matte Anthracite', hex: '#23262e' },
  { id: 'walnut', nameTr: 'Amerikan Ceviz', nameEn: 'American Walnut', hex: '#5b3c26' },
  { id: 'sage-olive', nameTr: 'Adaçayı Yeşili', nameEn: 'Sage Olive', hex: '#5f6b58' },
  { id: 'terracotta', nameTr: 'Kiremit & Konyak', nameEn: 'Cognac Terracotta', hex: '#8f523a' },
  { id: 'champagne-gold', nameTr: 'Şampanya Bronz', nameEn: 'Champagne Bronze', hex: '#c5a880' }
];

export const LIGHTING_MOODS = [
  { id: 'daylight', nameTr: 'Gün Işığı', nameEn: 'Daylight' },
  { id: 'golden-hour', nameTr: 'Altın Saat', nameEn: 'Golden Hour' },
  { id: 'evening', nameTr: 'Akşam LED Ambiyansı', nameEn: 'Evening LED Mood' }
];

export const ROOM_THEMES = [
  {
    id: 'obsidian-walnut',
    nameTr: 'Koyu Ceviz & Nero',
    nameEn: 'Dark Walnut & Nero',
    floorId: 'herringbone-walnut',
    wallId: 'obsidian-plaster',
    floorColor: '#473222',
    floorSecondary: '#342317',
    wallColor: '#1f2229',
    trimColor: '#c5a880',
    cabinetPrimary: '#23262e',
    counterColor: '#1a1c22',
    fabricPrimary: '#dcd4c8',
    woodPrimary: '#5a3e2b'
  },
  {
    id: 'calacatta-oak',
    nameTr: 'Doğal Meşe & Calacatta',
    nameEn: 'Warm Oak & Calacatta',
    floorId: 'herringbone-oak',
    wallId: 'warm-alabaster',
    floorColor: '#a2825a',
    floorSecondary: '#8b6d48',
    wallColor: '#e6e0d5',
    trimColor: '#8c7352',
    cabinetPrimary: '#d8d2c6',
    counterColor: '#f4f1ea',
    fabricPrimary: '#635c54',
    woodPrimary: '#8a6946'
  },
  {
    id: 'nolte-anthracite',
    nameTr: 'Nolte Antrasit & Bronz',
    nameEn: 'Nolte Anthracite & Bronze',
    floorId: 'travertine-stone',
    wallId: 'espresso-charcoal',
    floorColor: '#c8bca9',
    floorSecondary: '#b3a590',
    wallColor: '#2b2f38',
    trimColor: '#c5a880',
    cabinetPrimary: '#1d2026',
    counterColor: '#e4dfd6',
    fabricPrimary: '#857766',
    woodPrimary: '#4d3a2c'
  },
  {
    id: 'ivory-marble',
    nameTr: 'Calacatta & Kaşmir',
    nameEn: 'Calacatta & Cashmere',
    floorId: 'calacatta-marble',
    wallId: 'greige-stone',
    floorColor: '#ece7de',
    floorSecondary: '#c5a880',
    wallColor: '#8f897f',
    trimColor: '#c5a880',
    cabinetPrimary: '#cfc6b8',
    counterColor: '#f7f4ee',
    fabricPrimary: '#3f3b36',
    woodPrimary: '#6e523a'
  }
];

export const FURNITURE_CATALOG = [
  {
    id: 'nolte-straight-kitchen',
    brandLine: 'nolte',
    category: 'kitchen',
    modelType: 'kitchen-straight',
    nameTr: 'Nolte Düz Mutfak Modülü',
    nameEn: 'Nolte Linear Kitchen Run',
    specTr: '240 × 65 cm • Mat Lake & Kuvars Tezgah',
    specEn: '240 × 65 cm • Matte Lacquer & Quartz',
    width: 2.4,
    depth: 0.65,
    height: 2.25,
    compatibleRooms: ['kitchen', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#c5a880'
  },
  {
    id: 'nolte-l-kitchen',
    brandLine: 'nolte',
    category: 'kitchen',
    modelType: 'kitchen-l',
    nameTr: 'Nolte L-Köşe Mutfak',
    nameEn: 'Nolte L-Shaped Kitchen',
    specTr: '280 × 190 cm • Ankastre & Köşe Sistem',
    specEn: '280 × 190 cm • Built-in Corner System',
    width: 2.8,
    depth: 1.9,
    height: 2.25,
    compatibleRooms: ['kitchen', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#c5a880'
  },
  {
    id: 'nolte-u-kitchen',
    brandLine: 'nolte',
    category: 'kitchen',
    modelType: 'kitchen-u',
    nameTr: 'Nolte U-Tipi Şef Mutfağı',
    nameEn: 'Nolte U-Shaped Chef Kitchen',
    specTr: '320 × 210 cm • Çift Kanat & Davlumbaz',
    specEn: '320 × 210 cm • Dual Wing & Extractor',
    width: 3.2,
    depth: 2.1,
    height: 2.25,
    compatibleRooms: ['kitchen', 'villa-floor'],
    wallHugger: true,
    accentColor: '#c5a880'
  },
  {
    id: 'nolte-island',
    brandLine: 'nolte',
    category: 'kitchen',
    modelType: 'kitchen-island',
    nameTr: 'Nolte Mutfak Adası & Tabure',
    nameEn: 'Nolte Kitchen Island & Stools',
    specTr: '220 × 105 cm • Şelale Mermer & 3 Tabure',
    specEn: '220 × 105 cm • Waterfall Top & 3 Stools',
    width: 2.2,
    depth: 1.05,
    height: 0.92,
    compatibleRooms: ['kitchen', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#dfcaa7'
  },
  {
    id: 'nolte-tall-tower',
    brandLine: 'nolte',
    category: 'kitchen',
    modelType: 'kitchen-tower',
    nameTr: 'Nolte Ankastre Boy Dolap',
    nameEn: 'Nolte Tall Appliance Tower',
    specTr: '180 × 65 cm • Fırın, Mikrodalga & Buzdolabı',
    specEn: '180 × 65 cm • Oven, Microwave & Fridge',
    width: 1.8,
    depth: 0.65,
    height: 2.25,
    compatibleRooms: ['kitchen', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#8c7352'
  },
  {
    id: 'nolte-glass-wardrobe',
    brandLine: 'nolte',
    category: 'bedroom',
    modelType: 'wardrobe-glass',
    nameTr: 'Nolte Möbel Cam Gardırop',
    nameEn: 'Nolte Möbel Glass Wardrobe',
    specTr: '240 × 65 cm • Füme Cam & LED Aydınlatma',
    specEn: '240 × 65 cm • Smoked Glass & LED Strip',
    width: 2.4,
    depth: 0.65,
    height: 2.35,
    compatibleRooms: ['bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-l-sofa',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'sofa-l',
    nameTr: 'Dorya Özel Üretim L-Koltuk',
    nameEn: 'Dorya Bespoke L-Sectional Sofa',
    specTr: '290 × 185 cm • Bukle Kumaş & Ceviz Baza',
    specEn: '290 × 185 cm • Bouclé Fabric & Walnut Base',
    width: 2.9,
    depth: 1.85,
    height: 0.82,
    compatibleRooms: ['living', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#d7cfc2'
  },
  {
    id: 'dorya-3seat-sofa',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'sofa-3seat',
    nameTr: 'Dorya İtalyan Keten 3\'lü Kanepe',
    nameEn: 'Dorya Italian Linen 3-Seat Sofa',
    specTr: '225 × 95 cm • Masif Ahşap Ayak & Kaz Tüyü',
    specEn: '225 × 95 cm • Solid Wood Base & Feather',
    width: 2.25,
    depth: 0.95,
    height: 0.82,
    compatibleRooms: ['living', 'open-plan', 'bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#d7cfc2'
  },
  {
    id: 'dorya-armchair',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'armchair',
    nameTr: 'Dorya Tasarım Berjer',
    nameEn: 'Dorya Signature Armchair',
    specTr: '85 × 85 cm • Döner Pirinç Kaide',
    specEn: '85 × 85 cm • Swivel Brass Pedestal',
    width: 0.85,
    depth: 0.85,
    height: 0.85,
    compatibleRooms: ['living', 'open-plan', 'bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-coffee-table',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'coffee-table',
    nameTr: 'Mermer & Bronz Orta Sehpa',
    nameEn: 'Marble & Bronze Coffee Table',
    specTr: '130 × 75 cm • Doğal Taş & Eskitme Bronz',
    specEn: '130 × 75 cm • Natural Stone & Brushed Bronze',
    width: 1.3,
    depth: 0.75,
    height: 0.38,
    compatibleRooms: ['living', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-tv-unit',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'tv-unit',
    nameTr: 'Özel İmalat TV Duvar Ünitesi',
    nameEn: 'Bespoke TV Media Wall Unit',
    specTr: '260 × 45 cm • Çıtalı Ceviz Panel & Mermer',
    specEn: '260 × 45 cm • Fluted Walnut & Marble',
    width: 2.6,
    depth: 0.45,
    height: 1.9,
    compatibleRooms: ['living', 'open-plan', 'bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#8c7352'
  },
  {
    id: 'dorya-sideboard',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'sideboard',
    nameTr: 'Dorya Özel İmalat Konsol / Büfe',
    nameEn: 'Dorya Bespoke Sideboard Credenza',
    specTr: '190 × 48 cm • Çıtalı Ceviz & Mermer Tabla',
    specEn: '190 × 48 cm • Fluted Walnut & Marble Top',
    width: 1.9,
    depth: 0.48,
    height: 0.85,
    compatibleRooms: ['living', 'open-plan', 'kitchen', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-bookshelf',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'bookshelf-led',
    nameTr: 'Mimari LED\'li Kitaplık & Vitrin',
    nameEn: 'Illuminated Architectural Bookcase',
    specTr: '160 × 40 cm • Bronz Raf & Gizli LED',
    specEn: '160 × 40 cm • Bronze Shelves & Warm LED',
    width: 1.6,
    depth: 0.4,
    height: 2.2,
    compatibleRooms: ['living', 'open-plan', 'bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-dining-6',
    brandLine: 'dorya',
    category: 'dining',
    modelType: 'dining-table-6',
    nameTr: '6 Kişilik Mermer Yemek Masası',
    nameEn: '6-Seater Marble Dining Set',
    specTr: '200 × 125 cm • 6 Tasarım Sandalye Dahil',
    specEn: '200 × 125 cm • Includes 6 Designer Chairs',
    width: 2.0,
    depth: 1.25,
    height: 0.78,
    compatibleRooms: ['kitchen', 'living', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-dining-4',
    brandLine: 'dorya',
    category: 'dining',
    modelType: 'dining-table-4',
    nameTr: '4 Kişilik Kompakt Yemek Seti',
    nameEn: '4-Seater Compact Dining Set',
    specTr: '140 × 105 cm • Seramik Tabla & 4 Sandalye',
    specEn: '140 × 105 cm • Ceramic Top & 4 Chairs',
    width: 1.4,
    depth: 1.05,
    height: 0.78,
    compatibleRooms: ['kitchen', 'living', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-king-bed',
    brandLine: 'dorya',
    category: 'bedroom',
    modelType: 'bed-king',
    nameTr: 'Dorya Çift Kişilik Karyola',
    nameEn: 'Dorya Luxury Double Bed',
    specTr: '180 × 215 cm • Kapitone Başlık & Bazalı',
    specEn: '180 × 215 cm • Upholstered Headboard',
    width: 1.8,
    depth: 2.15,
    height: 1.2,
    compatibleRooms: ['bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#d7cfc2'
  },
  {
    id: 'dorya-nightstand',
    brandLine: 'dorya',
    category: 'bedroom',
    modelType: 'nightstand',
    nameTr: 'Özel Tasarım Komodin',
    nameEn: 'Bespoke Bedside Nightstand',
    specTr: '55 × 45 cm • Mermer Üst & Abajur',
    specEn: '55 × 45 cm • Marble Top & Lamp',
    width: 0.55,
    depth: 0.45,
    height: 0.78,
    compatibleRooms: ['bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#8c7352'
  },
  {
    id: 'dorya-console',
    brandLine: 'dorya',
    category: 'bedroom',
    modelType: 'console-vanity',
    nameTr: 'Makyaj Masası & Işıklı Ayna',
    nameEn: 'Designer Vanity & Backlit Mirror',
    specTr: '140 × 48 cm • Ayna & Bronz Detay',
    specEn: '140 × 48 cm • Architectural Mirror & Bronze',
    width: 1.4,
    depth: 0.48,
    height: 1.6,
    compatibleRooms: ['bedroom', 'living', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: true,
    accentColor: '#c5a880'
  },
  {
    id: 'dorya-desk',
    brandLine: 'dorya',
    category: 'bedroom',
    modelType: 'office-desk',
    nameTr: 'Özel Tasarım Çalışma Masası',
    nameEn: 'Executive Home Office Desk',
    specTr: '150 × 70 cm • Deri Sümen & Yönetici Koltuğu',
    specEn: '150 × 70 cm • Leather Desk & Lounge Chair',
    width: 1.5,
    depth: 0.85,
    height: 0.76,
    compatibleRooms: ['bedroom', 'living', 'open-plan', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#8c7352'
  },
  {
    id: 'dorya-rug',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'rug',
    nameTr: 'El Dokuma Lüks Halı',
    nameEn: 'Hand-Tufted Wool & Silk Rug',
    specTr: '280 × 200 cm • İpek Viskon Doku',
    specEn: '280 × 200 cm • Wool & Viscose Texture',
    width: 2.8,
    depth: 2.0,
    height: 0.02,
    isFloorCover: true,
    compatibleRooms: ['living', 'open-plan', 'bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#a89a85'
  },
  {
    id: 'dorya-floor-lamp',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'floor-lamp',
    nameTr: 'Mimari Lambader',
    nameEn: 'Architectural Floor Lamp',
    specTr: '50 × 50 cm • Sıcak 2700K Ambiyans',
    specEn: '50 × 50 cm • Warm 2700K Ambient Glow',
    width: 0.5,
    depth: 0.5,
    height: 1.78,
    compatibleRooms: ['living', 'open-plan', 'bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#dfcaa7'
  },
  {
    id: 'dorya-plant',
    brandLine: 'dorya',
    category: 'living',
    modelType: 'indoor-plant',
    nameTr: 'Dekoratif İç Mekan Zeytin Ağacı',
    nameEn: 'Architectural Indoor Olive Tree',
    specTr: '65 × 65 cm • Traverten Saksı',
    specEn: '65 × 65 cm • Travertine Planter',
    width: 0.65,
    depth: 0.65,
    height: 1.85,
    compatibleRooms: ['kitchen', 'living', 'open-plan', 'bedroom', 'residence-1plus1', 'villa-floor'],
    wallHugger: false,
    accentColor: '#5c724d'
  }
];

export function roundToPrecision(value, decimals = 2) {
  const factor = Math.pow(10, decimals);
  return Math.round(Number(value) * factor) / factor;
}

export function snapToGrid(value, step = ROOM_DIMENSION_LIMITS.gridStep) {
  if (!step || step <= 0) return roundToPrecision(value);
  return roundToPrecision(Math.round(value / step) * step);
}

export function clampDimensions(dims = {}) {
  const w = Number(dims.width);
  const d = Number(dims.depth);
  const h = Number(dims.height);

  return {
    width: roundToPrecision(
      Math.min(ROOM_DIMENSION_LIMITS.maxWidth, Math.max(ROOM_DIMENSION_LIMITS.minWidth, Number.isFinite(w) ? w : 4.8)),
      1
    ),
    depth: roundToPrecision(
      Math.min(ROOM_DIMENSION_LIMITS.maxDepth, Math.max(ROOM_DIMENSION_LIMITS.minDepth, Number.isFinite(d) ? d : 4.2)),
      1
    ),
    height: roundToPrecision(
      Math.min(ROOM_DIMENSION_LIMITS.maxHeight, Math.max(ROOM_DIMENSION_LIMITS.minHeight, Number.isFinite(h) ? h : 2.8)),
      1
    )
  };
}

export function getCatalogItemById(catalogId) {
  return FURNITURE_CATALOG.find(item => item.id === catalogId) || null;
}

export function normalizeAngle(deg = 0) {
  const numeric = Number(deg);
  if (!Number.isFinite(numeric)) return 0;
  return ((Math.round(numeric) % 360) + 360) % 360;
}

/**
 * Computes axis-aligned bounding footprint for any rotation angle (0-359 deg) and optional scale factor.
 */
export function getRotatedFootprint(catalogItem, rotationDeg = 0, scale = 1.0) {
  const normalized = normalizeAngle(rotationDeg);
  const s = Math.min(1.35, Math.max(0.75, Number(scale) || 1.0));
  const rad = (normalized * Math.PI) / 180;
  const cos = Math.abs(Math.cos(rad));
  const sin = Math.abs(Math.sin(rad));

  const baseW = catalogItem.width * s;
  const baseD = catalogItem.depth * s;

  return {
    width: roundToPrecision(baseW * cos + baseD * sin, 3),
    depth: roundToPrecision(baseW * sin + baseD * cos, 3),
    rotationDeg: normalized,
    scale: roundToPrecision(s, 2)
  };
}

/**
 * Generates interior partition walls with doorway openings for multi-room home plans.
 */
export function getRoomPartitions(roomType, roomDims) {
  const dims = clampDimensions(roomDims);
  const { width: w, depth: d } = dims;

  if (roomType === 'residence-1plus1') {
    const splitX = roundToPrecision(w * 0.14);
    const doorZ = roundToPrecision(d * 0.16);
    const doorWidth = 1.0;
    const segments = [];
    // North segment above doorway
    const northLen = (doorZ - doorWidth / 2) - (-d / 2);
    if (northLen > 0.2) {
      segments.push({
        id: 'part-res-north',
        x: splitX,
        z: roundToPrecision(-d / 2 + northLen / 2),
        length: roundToPrecision(northLen),
        axis: 'z',
        thickness: 0.12
      });
    }
    // South segment below doorway
    const southLen = (d / 2) - (doorZ + doorWidth / 2);
    if (southLen > 0.2) {
      segments.push({
        id: 'part-res-south',
        x: splitX,
        z: roundToPrecision(d / 2 - southLen / 2),
        length: roundToPrecision(southLen),
        axis: 'z',
        thickness: 0.12
      });
    }
    return {
      partitions: segments,
      doorways: [{ x: splitX, z: doorZ, width: doorWidth, axis: 'z' }],
      zones: [
        { id: 'living-kitchen', labelTr: 'Açık Mutfak & Salon', labelEn: 'Open Kitchen & Lounge', xMin: -w / 2, xMax: splitX, zMin: -d / 2, zMax: d / 2 },
        { id: 'master-suite', labelTr: 'Ebeveyn Yatak Süiti', labelEn: 'Master Bedroom Suite', xMin: splitX, xMax: w / 2, zMin: -d / 2, zMax: d / 2 }
      ]
    };
  }

  if (roomType === 'villa-floor') {
    const splitX = roundToPrecision(w * 0.16);
    const splitZ = roundToPrecision(-d * 0.05);
    const doorWidth = 1.1;
    const segments = [];
    // Vertical partition dividing main open wing (left) from master suite & dressing (right)
    const northLen = (splitZ - doorWidth / 2) - (-d / 2);
    if (northLen > 0.2) {
      segments.push({
        id: 'part-villa-north',
        x: splitX,
        z: roundToPrecision(-d / 2 + northLen / 2),
        length: roundToPrecision(northLen),
        axis: 'z',
        thickness: 0.14
      });
    }
    const southLen = (d / 2) - (splitZ + doorWidth / 2);
    if (southLen > 0.2) {
      segments.push({
        id: 'part-villa-south',
        x: splitX,
        z: roundToPrecision(d / 2 - southLen / 2),
        length: roundToPrecision(southLen),
        axis: 'z',
        thickness: 0.14
      });
    }
    // Partial kitchen/lounge wing divider stub on North wall
    const stubX = roundToPrecision(-w * 0.1);
    const stubLen = roundToPrecision(Math.min(1.9, d * 0.28));
    segments.push({
      id: 'part-villa-wing',
      x: stubX,
      z: roundToPrecision(-d / 2 + stubLen / 2),
      length: stubLen,
      axis: 'z',
      thickness: 0.14
    });

    return {
      partitions: segments,
      doorways: [{ x: splitX, z: splitZ, width: doorWidth, axis: 'z' }],
      zones: [
        { id: 'kitchen-wing', labelTr: 'Nolte Mutfak Kanadı', labelEn: 'Nolte Kitchen Wing', xMin: -w / 2, xMax: stubX, zMin: -d / 2, zMax: d / 2 },
        { id: 'salon-wing', labelTr: 'Villa Salon & Yemek', labelEn: 'Villa Salon & Dining', xMin: stubX, xMax: splitX, zMin: -d / 2, zMax: d / 2 },
        { id: 'master-wing', labelTr: 'Ebeveyn Süiti', labelEn: 'Master Suite', xMin: splitX, xMax: w / 2, zMin: -d / 2, zMax: d / 2 }
      ]
    };
  }

  return { partitions: [], doorways: [], zones: [] };
}

/**
 * Clamps a placed item's center position (x, z) so its footprint stays strictly inside room walls.
 */
export function clampItemToRoom(item, roomDims) {
  const dims = clampDimensions(roomDims);
  const catalogItem = getCatalogItemById(item.catalogId);
  if (!catalogItem) return { ...item };

  const footprint = getRotatedFootprint(catalogItem, item.rotationDeg || 0, item.scale || 1);
  const halfFootW = Math.min(footprint.width / 2, dims.width / 2);
  const halfFootD = Math.min(footprint.depth / 2, dims.depth / 2);

  const maxX = Math.max(0, dims.width / 2 - halfFootW - 0.02);
  const maxZ = Math.max(0, dims.depth / 2 - halfFootD - 0.02);

  const clampedX = Math.max(-maxX, Math.min(maxX, Number(item.x) || 0));
  const clampedZ = Math.max(-maxZ, Math.min(maxZ, Number(item.z) || 0));

  return {
    ...item,
    rotationDeg: footprint.rotationDeg,
    scale: footprint.scale,
    x: roundToPrecision(clampedX),
    z: roundToPrecision(clampedZ)
  };
}

/**
 * Computes exact wall clearances in centimeters for CAD HUD readouts when an item is selected.
 */
export function getWallClearancesCm(item, roomDims) {
  const dims = clampDimensions(roomDims);
  const cat = getCatalogItemById(item.catalogId);
  if (!cat) return { left: 0, right: 0, north: 0, south: 0 };

  const fp = getRotatedFootprint(cat, item.rotationDeg || 0, item.scale || 1);
  return {
    left: Math.max(0, Math.round(((item.x - fp.width / 2) - (-dims.width / 2)) * 100)),
    right: Math.max(0, Math.round(((dims.width / 2) - (item.x + fp.width / 2)) * 100)),
    north: Math.max(0, Math.round(((item.z - fp.depth / 2) - (-dims.depth / 2)) * 100)),
    south: Math.max(0, Math.round(((dims.depth / 2) - (item.z + fp.depth / 2)) * 100))
  };
}

/**
 * Checks whether a candidate item collides with any existing solid item or interior partition wall.
 */
export function checkCollision(candidate, existingItems = [], excludeInstanceId = null, margin = 0.04, partitions = []) {
  const candCat = getCatalogItemById(candidate.catalogId);
  if (!candCat || candCat.isFloorCover) return false;

  const candFoot = getRotatedFootprint(candCat, candidate.rotationDeg || 0, candidate.scale || 1);
  const candMinX = candidate.x - candFoot.width / 2 + margin;
  const candMaxX = candidate.x + candFoot.width / 2 - margin;
  const candMinZ = candidate.z - candFoot.depth / 2 + margin;
  const candMaxZ = candidate.z + candFoot.depth / 2 - margin;

  // Partition wall collision
  if (Array.isArray(partitions) && partitions.length > 0) {
    const hitsPartition = partitions.some((part) => {
      const halfX = part.axis === 'z' ? (part.thickness || 0.12) / 2 : part.length / 2;
      const halfZ = part.axis === 'z' ? part.length / 2 : (part.thickness || 0.12) / 2;
      return (
        candMinX < part.x + halfX &&
        candMaxX > part.x - halfX &&
        candMinZ < part.z + halfZ &&
        candMaxZ > part.z - halfZ
      );
    });
    if (hitsPartition) return true;
  }

  return existingItems.some((other) => {
    if (excludeInstanceId && other.instanceId === excludeInstanceId) return false;
    const otherCat = getCatalogItemById(other.catalogId);
    if (!otherCat || otherCat.isFloorCover) return false;

    const otherFoot = getRotatedFootprint(otherCat, other.rotationDeg || 0, other.scale || 1);
    const otherMinX = other.x - otherFoot.width / 2;
    const otherMaxX = other.x + otherFoot.width / 2;
    const otherMinZ = other.z - otherFoot.depth / 2;
    const otherMaxZ = other.z + otherFoot.depth / 2;

    const overlapX = candMinX < otherMaxX && candMaxX > otherMinX;
    const overlapZ = candMinZ < otherMaxZ && candMaxZ > otherMinZ;
    return overlapX && overlapZ;
  });
}

let instanceSequence = 1;

export function createPlacedItem(catalogId, x = 0, z = 0, rotationDeg = 0, roomDims = null, options = {}) {
  const catalogItem = getCatalogItemById(catalogId);
  if (!catalogItem) {
    throw new Error(`Unknown catalog item: ${catalogId}`);
  }

  const base = {
    instanceId: options.instanceId || `item_${Date.now().toString(36)}_${instanceSequence++}`,
    catalogId,
    x: roundToPrecision(x),
    z: roundToPrecision(z),
    rotationDeg: normalizeAngle(rotationDeg),
    scale: Math.min(1.35, Math.max(0.75, Number(options.scale) || 1.0)),
    finishId: options.finishId || 'default',
    locked: Boolean(options.locked)
  };

  return roomDims ? clampItemToRoom(base, roomDims) : base;
}

/**
 * Finds a collision-free placement spot for a newly added item inside the room.
 */
export function findOpenSpot(catalogItem, roomDims, existingItems = [], partitions = []) {
  const dims = clampDimensions(roomDims);
  const candidates = [
    { x: 0, z: 0, r: 0 },
    { x: -dims.width * 0.25, z: -dims.depth * 0.25, r: 0 },
    { x: dims.width * 0.25, z: -dims.depth * 0.25, r: 0 },
    { x: -dims.width * 0.25, z: dims.depth * 0.25, r: 0 },
    { x: dims.width * 0.25, z: dims.depth * 0.25, r: 0 },
    { x: 0, z: -dims.depth / 2 + catalogItem.depth / 2 + 0.05, r: 0 },
    { x: 0, z: dims.depth / 2 - catalogItem.depth / 2 - 0.05, r: 180 },
    { x: -dims.width / 2 + catalogItem.depth / 2 + 0.05, z: 0, r: 90 },
    { x: dims.width / 2 - catalogItem.depth / 2 - 0.05, z: 0, r: 270 }
  ];

  for (const cand of candidates) {
    const placed = clampItemToRoom(
      { instanceId: 'probe', catalogId: catalogItem.id, x: cand.x, z: cand.z, rotationDeg: cand.r },
      dims
    );
    if (!checkCollision(placed, existingItems, null, 0.04, partitions)) {
      return createPlacedItem(catalogItem.id, placed.x, placed.z, placed.rotationDeg, dims);
    }
  }

  const step = 0.45;
  for (let z = -dims.depth / 2 + 0.4; z <= dims.depth / 2 - 0.4; z += step) {
    for (let x = -dims.width / 2 + 0.4; x <= dims.width / 2 - 0.4; x += step) {
      const placed = clampItemToRoom(
        { instanceId: 'probe', catalogId: catalogItem.id, x, z, rotationDeg: 0 },
        dims
      );
      if (!checkCollision(placed, existingItems, null, 0.04, partitions)) {
        return createPlacedItem(catalogItem.id, placed.x, placed.z, placed.rotationDeg, dims);
      }
    }
  }

  return createPlacedItem(catalogItem.id, 0, 0, 0, dims);
}

function tryAddIfFits(list, catalogId, x, z, rotationDeg, dims, partitions = [], options = {}) {
  const cat = getCatalogItemById(catalogId);
  if (!cat) return false;
  const fp = getRotatedFootprint(cat, rotationDeg, options.scale || 1);
  if (fp.width > dims.width - 0.08 || fp.depth > dims.depth - 0.08) {
    return false;
  }

  const candidate = createPlacedItem(catalogId, x, z, rotationDeg, dims, options);
  if (!checkCollision(candidate, list, null, 0.04, partitions)) {
    list.push(candidate);
    return true;
  }
  return false;
}

/**
 * Generates an intelligent, collision-free furniture & kitchen layout adapted to roomType and room dimensions.
 */
export function autoDesignRoom(roomType = 'living', roomDims = {}, variant = 0) {
  const dims = clampDimensions(roomDims);
  const w = dims.width;
  const d = dims.depth;
  const items = [];
  const flipSign = variant % 2 === 1 ? -1 : 1;
  const { partitions } = getRoomPartitions(roomType, dims);

  if (roomType === 'villa-floor') {
    const splitX = roundToPrecision(w * 0.16);
    const stubX = roundToPrecision(-w * 0.1);
    const kitchenCenter = roundToPrecision((-w / 2 + stubX) / 2);
    const salonCenter = roundToPrecision((stubX + splitX) / 2);
    const masterCenter = roundToPrecision((splitX + w / 2) / 2);

    // 1. Kitchen Wing (Left)
    const lCat = getCatalogItemById('nolte-l-kitchen');
    tryAddIfFits(items, 'nolte-l-kitchen', -w / 2 + lCat.width / 2 + 0.06, -d / 2 + lCat.depth / 2 + 0.06, 0, dims, partitions);
    tryAddIfFits(items, 'nolte-island', kitchenCenter, 0.25, 0, dims, partitions);
    tryAddIfFits(items, w >= 10.5 ? 'dorya-dining-6' : 'dorya-dining-4', kitchenCenter, d / 2 - 1.0, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-plant', -w / 2 + 0.42, d / 2 - 0.42, 0, dims, partitions);

    // 2. Salon Wing (Center)
    const tvCat = getCatalogItemById('dorya-tv-unit');
    tryAddIfFits(items, 'dorya-tv-unit', salonCenter, -d / 2 + tvCat.depth / 2 + 0.06, 0, dims, partitions);
    const sofaZ = Math.min(d / 2 - 1.25, 0.95);
    tryAddIfFits(items, 'dorya-l-sofa', salonCenter, sofaZ, 180, dims, partitions);
    tryAddIfFits(items, 'dorya-rug', salonCenter, sofaZ - 0.5, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-coffee-table', salonCenter, sofaZ - 1.15, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-armchair', splitX - 0.72, -0.35, 270, dims, partitions);
    tryAddIfFits(items, 'dorya-floor-lamp', stubX + 0.45, d / 2 - 0.45, 0, dims, partitions);

    // 3. Master Suite (Right)
    const bedCat = getCatalogItemById('dorya-king-bed');
    const bedZ = -d / 2 + bedCat.depth / 2 + 0.06;
    tryAddIfFits(items, 'dorya-king-bed', masterCenter, bedZ, 0, dims, partitions);
    const nightCat = getCatalogItemById('dorya-nightstand');
    tryAddIfFits(items, 'dorya-nightstand', masterCenter - bedCat.width / 2 - nightCat.width / 2 - 0.08, -d / 2 + nightCat.depth / 2 + 0.06, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-nightstand', masterCenter + bedCat.width / 2 + nightCat.width / 2 + 0.08, -d / 2 + nightCat.depth / 2 + 0.06, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-rug', masterCenter, bedZ + 0.35, 0, dims, partitions);
    const wardCat = getCatalogItemById('nolte-glass-wardrobe');
    tryAddIfFits(items, 'nolte-glass-wardrobe', w / 2 - wardCat.depth / 2 - 0.06, 0.55, 270, dims, partitions);
    tryAddIfFits(items, 'dorya-console', masterCenter, d / 2 - 0.34, 180, dims, partitions);

    return items;
  }

  if (roomType === 'residence-1plus1') {
    const splitX = roundToPrecision(w * 0.14);
    const openW = splitX - (-w / 2);
    const openCenter = roundToPrecision((-w / 2 + splitX) / 2);
    const bedCenter = roundToPrecision((splitX + w / 2) / 2);

    // Open Kitchen + Lounge on left side
    const kCat = getCatalogItemById(openW >= 4.6 ? 'nolte-l-kitchen' : 'nolte-straight-kitchen');
    tryAddIfFits(items, kCat.id, -w / 2 + kCat.width / 2 + 0.06, -d / 2 + kCat.depth / 2 + 0.06, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-dining-4', openCenter - 0.7, 0.15, 0, dims, partitions);

    const sofaZ = d / 2 - 0.85;
    tryAddIfFits(items, 'dorya-3seat-sofa', openCenter + 0.25, sofaZ, 180, dims, partitions);
    tryAddIfFits(items, 'dorya-rug', openCenter + 0.25, sofaZ - 0.7, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-coffee-table', openCenter + 0.25, sofaZ - 1.15, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-tv-unit', splitX - 0.32, 0.2, 270, dims, partitions);

    // Master Bedroom on right side
    const bedCat = getCatalogItemById('dorya-king-bed');
    const bedZ = -d / 2 + bedCat.depth / 2 + 0.06;
    tryAddIfFits(items, 'dorya-king-bed', bedCenter, bedZ, 0, dims, partitions);
    const nightCat = getCatalogItemById('dorya-nightstand');
    tryAddIfFits(items, 'dorya-nightstand', bedCenter - bedCat.width / 2 - 0.34, -d / 2 + nightCat.depth / 2 + 0.06, 0, dims, partitions);
    tryAddIfFits(items, 'dorya-nightstand', bedCenter + bedCat.width / 2 + 0.34, -d / 2 + nightCat.depth / 2 + 0.06, 0, dims, partitions);
    const wardCat = getCatalogItemById('nolte-glass-wardrobe');
    tryAddIfFits(items, 'nolte-glass-wardrobe', w / 2 - wardCat.depth / 2 - 0.06, 0.4, 270, dims, partitions);
    tryAddIfFits(items, 'dorya-plant', -w / 2 + 0.4, d / 2 - 0.4, 0, dims, partitions);

    return items;
  }

  if (roomType === 'kitchen') {
    const northZ = (catId) => -d / 2 + getCatalogItemById(catId).depth / 2 + 0.04;

    if (w >= 4.0 && d >= 3.8) {
      if (w >= 5.6 && d >= 4.8 && variant % 2 === 1) {
        const uCat = getCatalogItemById('nolte-u-kitchen');
        tryAddIfFits(items, 'nolte-u-kitchen', 0, -d / 2 + uCat.depth / 2 + 0.05, 0, dims);
      } else {
        const lCat = getCatalogItemById('nolte-l-kitchen');
        const cornerX = flipSign * (-w / 2 + lCat.width / 2 + 0.04);
        const cornerZ = -d / 2 + lCat.depth / 2 + 0.04;
        tryAddIfFits(items, 'nolte-l-kitchen', cornerX, cornerZ, flipSign === 1 ? 0 : 90, dims);
      }

      if (w >= 4.9) {
        const towerCat = getCatalogItemById('nolte-tall-tower');
        const towerX = flipSign * (w / 2 - towerCat.width / 2 - 0.06);
        tryAddIfFits(items, 'nolte-tall-tower', towerX, northZ('nolte-tall-tower'), 0, dims);
      }

      if (w >= 4.4 && d >= 4.4) {
        tryAddIfFits(items, 'nolte-island', 0, 0.25, 0, dims);
        if (d >= 5.8) {
          tryAddIfFits(items, w >= 5.2 ? 'dorya-dining-6' : 'dorya-dining-4', 0, d / 2 - 0.9, 0, dims);
        }
      } else if (d >= 3.8) {
        tryAddIfFits(items, 'dorya-dining-4', flipSign * 0.45, d / 2 - 0.85, 0, dims);
      }
      tryAddIfFits(items, 'dorya-plant', -flipSign * (w / 2 - 0.42), d / 2 - 0.42, 0, dims);
    } else {
      tryAddIfFits(items, 'nolte-straight-kitchen', 0, northZ('nolte-straight-kitchen'), 0, dims);
      if (d >= 3.0) {
        tryAddIfFits(items, 'dorya-dining-4', 0, d / 2 - 0.8, 0, dims);
      }
    }
    return items;
  }

  if (roomType === 'bedroom') {
    const bedCat = getCatalogItemById('dorya-king-bed');
    const wardrobeCat = getCatalogItemById('nolte-glass-wardrobe');
    const nightCat = getCatalogItemById('dorya-nightstand');

    const bedZ = -d / 2 + bedCat.depth / 2 + 0.05;
    tryAddIfFits(items, 'dorya-king-bed', 0, bedZ, 0, dims);

    if (w >= 3.3) {
      const sideOffset = bedCat.width / 2 + nightCat.width / 2 + 0.1;
      const nightZ = -d / 2 + nightCat.depth / 2 + 0.05;
      tryAddIfFits(items, 'dorya-nightstand', -sideOffset, nightZ, 0, dims);
      tryAddIfFits(items, 'dorya-nightstand', sideOffset, nightZ, 0, dims);
    }

    if (w >= 3.2 && d >= 3.4) {
      tryAddIfFits(items, 'dorya-rug', 0, bedZ + 0.35, 0, dims);
    }

    if (d >= 4.0 && w >= 4.2) {
      const wardX = flipSign * (-w / 2 + wardrobeCat.depth / 2 + 0.05);
      tryAddIfFits(items, 'nolte-glass-wardrobe', wardX, 0.35, flipSign === 1 ? 90 : 270, dims);
    } else if (d >= 3.8) {
      tryAddIfFits(items, 'nolte-glass-wardrobe', 0, d / 2 - wardrobeCat.depth / 2 - 0.05, 180, dims);
    }

    if (w >= 4.6 && d >= 4.0) {
      const consoleCat = getCatalogItemById('dorya-console');
      const consX = flipSign * (w / 2 - consoleCat.depth / 2 - 0.06);
      tryAddIfFits(items, 'dorya-console', consX, 0.4, flipSign === 1 ? 270 : 90, dims);
      tryAddIfFits(items, 'dorya-armchair', flipSign * (w / 2 - 0.75), d / 2 - 0.75, flipSign === 1 ? 270 : 90, dims);
      tryAddIfFits(items, 'dorya-plant', -flipSign * (w / 2 - 0.45), d / 2 - 0.45, 0, dims);
    } else if (w >= 3.8 && d >= 3.6) {
      tryAddIfFits(items, 'dorya-floor-lamp', flipSign * (w / 2 - 0.45), -d / 2 + 0.45, 0, dims);
    }

    return items;
  }

  if (roomType === 'open-plan') {
    const leftCenter = flipSign * (-w / 4);
    const rightCenter = flipSign * (w / 4);
    const northWallZ = (catId) => -d / 2 + getCatalogItemById(catId).depth / 2 + 0.05;

    if (w >= 6.4) {
      const lCat = getCatalogItemById('nolte-l-kitchen');
      const kitchenX = flipSign === 1
        ? -w / 2 + lCat.width / 2 + 0.05
        : w / 2 - lCat.width / 2 - 0.05;
      tryAddIfFits(items, 'nolte-l-kitchen', kitchenX, -d / 2 + lCat.depth / 2 + 0.05, flipSign === 1 ? 0 : 90, dims);
      tryAddIfFits(items, 'nolte-island', leftCenter, 0.25, 0, dims);
    } else {
      tryAddIfFits(items, 'nolte-straight-kitchen', leftCenter, northWallZ('nolte-straight-kitchen'), 0, dims);
    }

    if (d >= 4.8) {
      tryAddIfFits(
        items,
        w >= 7.4 ? 'dorya-dining-6' : 'dorya-dining-4',
        leftCenter * 0.85,
        d / 2 - 0.9,
        0,
        dims
      );
    }

    tryAddIfFits(items, 'dorya-tv-unit', rightCenter, northWallZ('dorya-tv-unit'), 0, dims);

    const sofaZ = Math.min(d / 2 - 1.15, 0.85);
    const useLSofa = w >= 6.8 && d >= 4.6;
    tryAddIfFits(items, useLSofa ? 'dorya-l-sofa' : 'dorya-3seat-sofa', rightCenter, sofaZ, 180, dims);
    tryAddIfFits(items, 'dorya-rug', rightCenter, sofaZ - 0.4, 0, dims);
    tryAddIfFits(items, 'dorya-coffee-table', rightCenter, sofaZ - 1.05, 0, dims);

    if (w >= 6.5) {
      const chairX = flipSign * (w / 2 - 0.65);
      tryAddIfFits(items, 'dorya-armchair', chairX, -0.35, flipSign === 1 ? 270 : 90, dims);
      tryAddIfFits(items, 'dorya-floor-lamp', chairX, d / 2 - 0.45, 0, dims);
      tryAddIfFits(items, 'dorya-plant', -flipSign * (w / 2 - 0.42), d / 2 - 0.42, 0, dims);
    }

    return items;
  }

  // Default: 'living' (Salon & Oturma Alanı)
  const tvZ = -d / 2 + getCatalogItemById('dorya-tv-unit').depth / 2 + 0.05;
  tryAddIfFits(items, 'dorya-tv-unit', 0, tvZ, 0, dims);

  if (w >= 4.4 && d >= 4.2) {
    const sofaZ = Math.min(d / 2 - 1.05, 0.95);
    tryAddIfFits(items, 'dorya-l-sofa', -0.25 * flipSign, sofaZ, 180, dims);
    tryAddIfFits(items, 'dorya-rug', 0, sofaZ - 0.5, 0, dims);
    tryAddIfFits(items, 'dorya-coffee-table', 0, sofaZ - 1.15, 0, dims);

    const chairX = flipSign * (w / 2 - 0.72);
    tryAddIfFits(items, 'dorya-armchair', chairX, -0.15, flipSign === 1 ? 270 : 90, dims);
    tryAddIfFits(items, 'dorya-floor-lamp', flipSign * (-w / 2 + 0.45), d / 2 - 0.45, 0, dims);
    tryAddIfFits(items, 'dorya-plant', flipSign * (w / 2 - 0.45), -d / 2 + 0.45, 0, dims);

    if (w >= 6.6 && d >= 5.0) {
      tryAddIfFits(items, 'dorya-dining-6', flipSign * (w / 2 - 1.3), d / 2 - 0.95, 0, dims);
    } else if (w >= 5.6 && d >= 4.8) {
      tryAddIfFits(items, 'dorya-sideboard', -flipSign * (w / 2 - 0.35), 0, flipSign === 1 ? 90 : 270, dims);
    }
  } else {
    const sofaZ = d / 2 - 0.75;
    tryAddIfFits(items, 'dorya-3seat-sofa', 0, sofaZ, 180, dims);
    if (d >= 3.2) {
      tryAddIfFits(items, 'dorya-coffee-table', 0, sofaZ - 0.95, 0, dims);
    }
    if (w >= 3.8) {
      tryAddIfFits(items, 'dorya-armchair', flipSign * (w / 2 - 0.55), 0, flipSign === 1 ? 270 : 90, dims);
    }
    tryAddIfFits(items, 'dorya-floor-lamp', -flipSign * (w / 2 - 0.4), d / 2 - 0.4, 0, dims);
  }

  return items;
}

/**
 * Pure Undo/Redo history manager for the 3D studio state.
 */
export function createHistoryStack(maxDepth = 30) {
  const past = [];
  const future = [];

  function cloneState(snapshot) {
    return JSON.parse(JSON.stringify(snapshot));
  }

  return {
    push(snapshot) {
      past.push(cloneState(snapshot));
      if (past.length > maxDepth) past.shift();
      future.length = 0;
    },
    undo(currentSnapshot) {
      if (past.length === 0) return null;
      future.push(cloneState(currentSnapshot));
      return cloneState(past.pop());
    },
    redo(currentSnapshot) {
      if (future.length === 0) return null;
      past.push(cloneState(currentSnapshot));
      return cloneState(future.pop());
    },
    canUndo() { return past.length > 0; },
    canRedo() { return future.length > 0; },
    clear() { past.length = 0; future.length = 0; }
  };
}

/**
 * Builds a structured summary of the 3D room configuration for WhatsApp consultation or Estimator handoff.
 */
export function buildRoomDesignSummary(state = {}, lang = 'tr') {
  const isEn = lang === 'en';
  const dims = clampDimensions(state.dimensions);
  const areaM2 = roundToPrecision(dims.width * dims.depth, 1);
  const roomMeta = ROOM_TYPES.find(r => r.id === state.roomType) || ROOM_TYPES[0];
  const themeMeta = ROOM_THEMES.find(t => t.id === state.themeId) || ROOM_THEMES[0];
  const floorMeta = FLOOR_MATERIALS.find(f => f.id === state.floorId);
  const wallMeta = WALL_MATERIALS.find(w => w.id === state.wallId);
  const moodMeta = LIGHTING_MOODS.find(m => m.id === state.lightingMood) || LIGHTING_MOODS[0];
  const items = Array.isArray(state.items) ? state.items : [];

  const counts = new Map();
  for (const placed of items) {
    const cat = getCatalogItemById(placed.catalogId);
    if (!cat) continue;
    const baseLabel = isEn ? cat.nameEn : cat.nameTr;
    const fin = ITEM_FINISH_PALETTE.find(f => f.id === placed.finishId && f.id !== 'default');
    const fullLabel = fin ? `${baseLabel} [${isEn ? fin.nameEn : fin.nameTr}]` : baseLabel;
    counts.set(fullLabel, (counts.get(fullLabel) || 0) + 1);
  }

  const itemLines = Array.from(counts.entries()).map(([name, qty]) =>
    qty > 1 ? `- ${name} (${qty}x)` : `- ${name}`
  );

  const roomName = isEn ? roomMeta.nameEn : roomMeta.nameTr;
  const themeName = isEn ? themeMeta.nameEn : themeMeta.nameTr;
  const floorName = floorMeta ? (isEn ? floorMeta.nameEn : floorMeta.nameTr) : themeName;
  const wallName = wallMeta ? (isEn ? wallMeta.nameEn : wallMeta.nameTr) : themeName;
  const moodName = isEn ? moodMeta.nameEn : moodMeta.nameTr;

  const summaryText = isEn
    ? [
        `3D Studio Plan: ${roomName}`,
        `Dimensions: ${dims.width}m × ${dims.depth}m × ${dims.height}m (~${areaM2} m²)`,
        `Materials: ${themeName} (Floor: ${floorName}, Wall: ${wallName})`,
        `Lighting Mood: ${moodName}`,
        itemLines.length > 0 ? `Selected Items (${items.length}):\n${itemLines.join('\n')}` : 'No items placed yet.'
      ].join('\n')
    : [
        `3D Stüdyo Tasarımı: ${roomName}`,
        `Oda Ölçüleri: ${dims.width}m × ${dims.depth}m × ${dims.height}m (~${areaM2} m²)`,
        `Malzemeler: ${themeName} (Zemin: ${floorName}, Duvar: ${wallName})`,
        `Aydınlatma: ${moodName}`,
        itemLines.length > 0 ? `Yerleştirilen Parçalar (${items.length} adet):\n${itemLines.join('\n')}` : 'Henüz parça eklenmedi.'
      ].join('\n');

  return {
    roomName,
    themeName,
    floorName,
    wallName,
    moodName,
    dimensions: dims,
    areaM2,
    itemCount: items.length,
    nolteCount: items.filter(i => getCatalogItemById(i.catalogId)?.brandLine === 'nolte').length,
    doryaCount: items.filter(i => getCatalogItemById(i.catalogId)?.brandLine === 'dorya').length,
    summaryText
  };
}
