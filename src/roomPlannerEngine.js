/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

export const ROOM_DIMENSION_LIMITS = {
  minWidth: 2.5,
  maxWidth: 12.0,
  minDepth: 2.5,
  maxDepth: 12.0,
  minHeight: 2.4,
  maxHeight: 4.2,
  gridStep: 0.1
};

export const ROOM_TYPES = [
  {
    id: 'kitchen',
    nameTr: 'Nolte Mutfak Stüdyo',
    nameEn: 'Nolte Kitchen Studio',
    descTr: 'Alman Nolte Küchen modülleri, ada tezgah ve yemek alanı kurgusu.',
    descEn: 'German Nolte Küchen modules, island counter, and dining setup.',
    defaultDims: { width: 4.8, depth: 4.2, height: 2.8 }
  },
  {
    id: 'living',
    nameTr: 'Salon & Oturma Alanı',
    nameEn: 'Living & Lounge Space',
    descTr: 'Dorya özel üretim koltuklar, TV duvar ünitesi ve mermer sehpalar.',
    descEn: 'Dorya bespoke sofas, TV wall unit, and natural marble coffee tables.',
    defaultDims: { width: 5.8, depth: 4.6, height: 2.9 }
  },
  {
    id: 'bedroom',
    nameTr: 'Yatak & Giyinme Odası',
    nameEn: 'Bedroom & Dressing Suite',
    descTr: 'Özel tasarım karyola ve Nolte Möbel cam kapaklı gardırop sistemleri.',
    descEn: 'Bespoke bed frame with Nolte Möbel illuminated glass wardrobe systems.',
    defaultDims: { width: 4.5, depth: 4.0, height: 2.8 }
  },
  {
    id: 'open-plan',
    nameTr: 'Açık Konsept (Mutfak + Salon)',
    nameEn: 'Open-Plan (Kitchen + Living)',
    descTr: 'Nolte mutfak mühendisliği ile Dorya özel üretim salon mobilyaları bir arada.',
    descEn: 'German Nolte kitchen engineering combined with Dorya bespoke lounge furniture.',
    defaultDims: { width: 8.2, depth: 5.4, height: 3.0 }
  }
];

export const ROOM_THEMES = [
  {
    id: 'obsidian-walnut',
    nameTr: 'Koyu Ceviz & Nero Mermer',
    nameEn: 'Dark Walnut & Nero Marble',
    floorColor: '#3a2a1e',
    floorSecondary: '#2a1e15',
    wallColor: '#1f2229',
    trimColor: '#c5a880',
    cabinetPrimary: '#262930',
    counterColor: '#181a1f',
    fabricPrimary: '#d7cfc2',
    woodPrimary: '#5a3e2b'
  },
  {
    id: 'calacatta-oak',
    nameTr: 'Doğal Meşe & Calacatta',
    nameEn: 'Warm Oak & Calacatta',
    floorColor: '#9b7b56',
    floorSecondary: '#866846',
    wallColor: '#e7e2d8',
    trimColor: '#8c7352',
    cabinetPrimary: '#d9d3c7',
    counterColor: '#f4f1ea',
    fabricPrimary: '#635c54',
    woodPrimary: '#8a6946'
  },
  {
    id: 'nolte-anthracite',
    nameTr: 'Nolte Antrasit & Bronz',
    nameEn: 'Nolte Anthracite & Bronze',
    floorColor: '#4c4944',
    floorSecondary: '#3b3834',
    wallColor: '#2c3038',
    trimColor: '#c5a880',
    cabinetPrimary: '#1d2026',
    counterColor: '#dcd7ce',
    fabricPrimary: '#948673',
    woodPrimary: '#4d3a2c'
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
    height: 2.2,
    compatibleRooms: ['kitchen', 'open-plan'],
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
    height: 2.2,
    compatibleRooms: ['kitchen', 'open-plan'],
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
    specTr: '220 × 105 cm • Calacatta Tezgah & 3 Tabure',
    specEn: '220 × 105 cm • Calacatta Top & 3 Stools',
    width: 2.2,
    depth: 1.05,
    height: 0.92,
    compatibleRooms: ['kitchen', 'open-plan'],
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
    specTr: '180 × 65 cm • Fırın, Mikrodalga & Kiler',
    specEn: '180 × 65 cm • Oven, Microwave & Pantry',
    width: 1.8,
    depth: 0.65,
    height: 2.25,
    compatibleRooms: ['kitchen', 'open-plan'],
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
    compatibleRooms: ['bedroom'],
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
    specEn: '290 × 185 cm • Boucle Fabric & Walnut Base',
    width: 2.9,
    depth: 1.85,
    height: 0.82,
    compatibleRooms: ['living', 'open-plan'],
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
    compatibleRooms: ['living', 'open-plan', 'bedroom'],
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
    compatibleRooms: ['living', 'open-plan', 'bedroom'],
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
    compatibleRooms: ['living', 'open-plan'],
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
    height: 1.85,
    compatibleRooms: ['living', 'open-plan', 'bedroom'],
    wallHugger: true,
    accentColor: '#8c7352'
  },
  {
    id: 'dorya-dining-6',
    brandLine: 'dorya',
    category: 'dining',
    modelType: 'dining-table-6',
    nameTr: '6 Kişilik Mermer Yemek Masası',
    nameEn: '6-Seater Marble Dining Set',
    specTr: '200 × 105 cm • 6 Tasarım Sandalye Dahil',
    specEn: '200 × 105 cm • Includes 6 Designer Chairs',
    width: 2.0,
    depth: 1.25,
    height: 0.78,
    compatibleRooms: ['kitchen', 'living', 'open-plan'],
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
    specTr: '140 × 100 cm • Seramik Tabla & 4 Sandalye',
    specEn: '140 × 100 cm • Ceramic Top & 4 Chairs',
    width: 1.4,
    depth: 1.05,
    height: 0.78,
    compatibleRooms: ['kitchen', 'living', 'open-plan'],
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
    specTr: '210 × 180 cm • Kapitone Başlık & Bazalı',
    specEn: '210 × 180 cm • Upholstered Headboard',
    width: 1.8,
    depth: 2.15,
    height: 1.15,
    compatibleRooms: ['bedroom'],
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
    specTr: '55 × 45 cm • Mermer Üst & Pirinç Kulp',
    specEn: '55 × 45 cm • Marble Top & Brass Pull',
    width: 0.55,
    depth: 0.45,
    height: 0.52,
    compatibleRooms: ['bedroom'],
    wallHugger: true,
    accentColor: '#8c7352'
  },
  {
    id: 'dorya-console',
    brandLine: 'dorya',
    category: 'bedroom',
    modelType: 'console-vanity',
    nameTr: 'Konsol & Makyaj Masası',
    nameEn: 'Designer Console / Vanity',
    specTr: '140 × 48 cm • Ayna & Bronz Detay',
    specEn: '140 × 48 cm • Architectural Mirror & Bronze',
    width: 1.4,
    depth: 0.48,
    height: 1.55,
    compatibleRooms: ['bedroom', 'living', 'open-plan'],
    wallHugger: true,
    accentColor: '#c5a880'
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
    compatibleRooms: ['living', 'open-plan', 'bedroom'],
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
    compatibleRooms: ['living', 'open-plan', 'bedroom'],
    wallHugger: false,
    accentColor: '#dfcaa7'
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

export function getRotatedFootprint(catalogItem, rotationDeg = 0) {
  const normalized = ((Math.round(rotationDeg / 90) * 90) % 360 + 360) % 360;
  const swap = normalized === 90 || normalized === 270;
  return {
    width: swap ? catalogItem.depth : catalogItem.width,
    depth: swap ? catalogItem.width : catalogItem.depth,
    rotationDeg: normalized
  };
}

/**
 * Clamps a placed item's center position (x, z) so its footprint stays strictly inside room walls.
 * Room coordinate system: origin (0, 0) at center of floor; x in [-width/2, +width/2], z in [-depth/2, +depth/2].
 */
export function clampItemToRoom(item, roomDims) {
  const dims = clampDimensions(roomDims);
  const catalogItem = getCatalogItemById(item.catalogId);
  if (!catalogItem) return { ...item };

  const footprint = getRotatedFootprint(catalogItem, item.rotationDeg || 0);
  const halfFootW = Math.min(footprint.width / 2, dims.width / 2);
  const halfFootD = Math.min(footprint.depth / 2, dims.depth / 2);

  const maxX = Math.max(0, dims.width / 2 - halfFootW - 0.02);
  const maxZ = Math.max(0, dims.depth / 2 - halfFootD - 0.02);

  const clampedX = Math.max(-maxX, Math.min(maxX, Number(item.x) || 0));
  const clampedZ = Math.max(-maxZ, Math.min(maxZ, Number(item.z) || 0));

  return {
    ...item,
    rotationDeg: footprint.rotationDeg,
    x: roundToPrecision(clampedX),
    z: roundToPrecision(clampedZ)
  };
}

/**
 * Checks whether a candidate item collides with any existing solid item (rugs/floor covers do not collide).
 */
export function checkCollision(candidate, existingItems = [], excludeInstanceId = null, margin = 0.04) {
  const candCat = getCatalogItemById(candidate.catalogId);
  if (!candCat || candCat.isFloorCover) return false;

  const candFoot = getRotatedFootprint(candCat, candidate.rotationDeg || 0);
  const candMinX = candidate.x - candFoot.width / 2 + margin;
  const candMaxX = candidate.x + candFoot.width / 2 - margin;
  const candMinZ = candidate.z - candFoot.depth / 2 + margin;
  const candMaxZ = candidate.z + candFoot.depth / 2 - margin;

  return existingItems.some((other) => {
    if (excludeInstanceId && other.instanceId === excludeInstanceId) return false;
    const otherCat = getCatalogItemById(other.catalogId);
    if (!otherCat || otherCat.isFloorCover) return false;

    const otherFoot = getRotatedFootprint(otherCat, other.rotationDeg || 0);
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

export function createPlacedItem(catalogId, x = 0, z = 0, rotationDeg = 0, roomDims = null) {
  const catalogItem = getCatalogItemById(catalogId);
  if (!catalogItem) {
    throw new Error(`Unknown catalog item: ${catalogId}`);
  }

  const base = {
    instanceId: `item_${Date.now().toString(36)}_${instanceSequence++}`,
    catalogId,
    x: roundToPrecision(x),
    z: roundToPrecision(z),
    rotationDeg: ((Math.round(rotationDeg / 90) * 90) % 360 + 360) % 360
  };

  return roomDims ? clampItemToRoom(base, roomDims) : base;
}

/**
 * Finds a collision-free placement spot for a newly added item inside the room.
 */
export function findOpenSpot(catalogItem, roomDims, existingItems = []) {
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
    if (!checkCollision(placed, existingItems)) {
      return createPlacedItem(catalogItem.id, placed.x, placed.z, placed.rotationDeg, dims);
    }
  }

  // Fallback spiral grid scan
  const step = 0.45;
  for (let z = -dims.depth / 2 + 0.4; z <= dims.depth / 2 - 0.4; z += step) {
    for (let x = -dims.width / 2 + 0.4; x <= dims.width / 2 - 0.4; x += step) {
      const placed = clampItemToRoom(
        { instanceId: 'probe', catalogId: catalogItem.id, x, z, rotationDeg: 0 },
        dims
      );
      if (!checkCollision(placed, existingItems)) {
        return createPlacedItem(catalogItem.id, placed.x, placed.z, placed.rotationDeg, dims);
      }
    }
  }

  return createPlacedItem(catalogItem.id, 0, 0, 0, dims);
}

function tryAddIfFits(list, catalogId, x, z, rotationDeg, dims) {
  const cat = getCatalogItemById(catalogId);
  if (!cat) return false;
  if (
    (rotationDeg % 180 === 0 && (cat.width > dims.width - 0.08 || cat.depth > dims.depth - 0.08)) ||
    (rotationDeg % 180 !== 0 && (cat.depth > dims.width - 0.08 || cat.width > dims.depth - 0.08))
  ) {
    return false;
  }

  const candidate = createPlacedItem(catalogId, x, z, rotationDeg, dims);
  if (!checkCollision(candidate, list)) {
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

  if (roomType === 'kitchen') {
    const northZ = (catId) => -d / 2 + getCatalogItemById(catId).depth / 2 + 0.04;

    if (w >= 3.4 && d >= 3.4) {
      // L-shaped Nolte kitchen tucked into back-left or back-right corner
      const lCat = getCatalogItemById('nolte-l-kitchen');
      const cornerX = flipSign * (-w / 2 + lCat.width / 2 + 0.04);
      const cornerZ = -d / 2 + lCat.depth / 2 + 0.04;
      tryAddIfFits(items, 'nolte-l-kitchen', cornerX, cornerZ, flipSign === 1 ? 0 : 90, dims);

      if (w >= 4.9) {
        const towerCat = getCatalogItemById('nolte-tall-tower');
        const towerX = flipSign * (w / 2 - towerCat.width / 2 - 0.06);
        tryAddIfFits(items, 'nolte-tall-tower', towerX, northZ('nolte-tall-tower'), 0, dims);
      }

      if (w >= 4.4 && d >= 4.4) {
        // Luxury Nolte kitchen island in center-south + dining if very large
        tryAddIfFits(items, 'nolte-island', 0, 0.25, 0, dims);
        if (d >= 5.8) {
          tryAddIfFits(items, w >= 5.2 ? 'dorya-dining-6' : 'dorya-dining-4', 0, d / 2 - 0.9, 0, dims);
        }
      } else if (d >= 3.8) {
        tryAddIfFits(items, 'dorya-dining-4', flipSign * 0.45, d / 2 - 0.85, 0, dims);
      }
    } else {
      // Compact kitchen: linear Nolte run + compact 4-seat dining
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

    // Bed centered on north wall (or rotated for deep narrow rooms)
    const bedZ = -d / 2 + bedCat.depth / 2 + 0.05;
    tryAddIfFits(items, 'dorya-king-bed', 0, bedZ, 0, dims);

    // Bedside nightstands flanking bed
    if (w >= 3.3) {
      const sideOffset = bedCat.width / 2 + nightCat.width / 2 + 0.1;
      const nightZ = -d / 2 + nightCat.depth / 2 + 0.05;
      tryAddIfFits(items, 'dorya-nightstand', -sideOffset, nightZ, 0, dims);
      tryAddIfFits(items, 'dorya-nightstand', sideOffset, nightZ, 0, dims);
    }

    // Rug underneath bed
    if (w >= 3.2 && d >= 3.4) {
      tryAddIfFits(items, 'dorya-rug', 0, bedZ + 0.35, 0, dims);
    }

    // Nolte Möbel illuminated wardrobe along side wall or opposite wall
    if (d >= 4.0 && w >= 4.2) {
      const wardX = flipSign * (-w / 2 + wardrobeCat.depth / 2 + 0.05);
      tryAddIfFits(items, 'nolte-glass-wardrobe', wardX, 0.35, flipSign === 1 ? 90 : 270, dims);
    } else if (d >= 3.8) {
      tryAddIfFits(items, 'nolte-glass-wardrobe', 0, d / 2 - wardrobeCat.depth / 2 - 0.05, 180, dims);
    }

    // Vanity console + armchair if space permits
    if (w >= 4.6 && d >= 4.0) {
      const consoleCat = getCatalogItemById('dorya-console');
      const consX = flipSign * (w / 2 - consoleCat.depth / 2 - 0.06);
      tryAddIfFits(items, 'dorya-console', consX, 0.4, flipSign === 1 ? 270 : 90, dims);
      tryAddIfFits(items, 'dorya-armchair', flipSign * (w / 2 - 0.75), d / 2 - 0.75, flipSign === 1 ? 270 : 90, dims);
    } else if (w >= 3.8 && d >= 3.6) {
      tryAddIfFits(items, 'dorya-floor-lamp', flipSign * (w / 2 - 0.45), -d / 2 + 0.45, 0, dims);
    }

    return items;
  }

  if (roomType === 'open-plan') {
    // Left zone: Nolte Kitchen; Right zone: Dorya Living Lounge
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

    // Dining set near center-south or kitchen zone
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

    // Living lounge on right zone
    const tvUnitCat = getCatalogItemById('dorya-tv-unit');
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
    }

    return items;
  }

  // Default: 'living' (Salon & Oturma Alanı)
  const tvZ = -d / 2 + getCatalogItemById('dorya-tv-unit').depth / 2 + 0.05;
  tryAddIfFits(items, 'dorya-tv-unit', 0, tvZ, 0, dims);

  if (w >= 4.4 && d >= 4.2) {
    // Luxury L-sofa + marble coffee table + rug + armchair + floor lamp
    const sofaZ = Math.min(d / 2 - 1.05, 0.95);
    tryAddIfFits(items, 'dorya-l-sofa', -0.25 * flipSign, sofaZ, 180, dims);
    tryAddIfFits(items, 'dorya-rug', 0, sofaZ - 0.5, 0, dims);
    tryAddIfFits(items, 'dorya-coffee-table', 0, sofaZ - 1.15, 0, dims);

    const chairX = flipSign * (w / 2 - 0.72);
    tryAddIfFits(items, 'dorya-armchair', chairX, -0.15, flipSign === 1 ? 270 : 90, dims);
    tryAddIfFits(items, 'dorya-floor-lamp', flipSign * (-w / 2 + 0.45), d / 2 - 0.45, 0, dims);

    // Add dining set if living room is large enough
    if (w >= 6.6 && d >= 5.0) {
      tryAddIfFits(items, 'dorya-dining-6', flipSign * (w / 2 - 1.3), d / 2 - 0.95, 0, dims);
    } else if (w >= 5.6 && d >= 4.8) {
      tryAddIfFits(items, 'dorya-console', -flipSign * (w / 2 - 0.35), 0, flipSign === 1 ? 90 : 270, dims);
    }
  } else {
    // Compact living room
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
 * Builds a structured summary of the 3D room configuration for WhatsApp consultation or Estimator handoff.
 */
export function buildRoomDesignSummary(state = {}, lang = 'tr') {
  const isEn = lang === 'en';
  const dims = clampDimensions(state.dimensions);
  const areaM2 = roundToPrecision(dims.width * dims.depth, 1);
  const roomMeta = ROOM_TYPES.find(r => r.id === state.roomType) || ROOM_TYPES[0];
  const themeMeta = ROOM_THEMES.find(t => t.id === state.themeId) || ROOM_THEMES[0];
  const items = Array.isArray(state.items) ? state.items : [];

  const counts = new Map();
  for (const placed of items) {
    const cat = getCatalogItemById(placed.catalogId);
    if (!cat) continue;
    const label = isEn ? cat.nameEn : cat.nameTr;
    counts.set(label, (counts.get(label) || 0) + 1);
  }

  const itemLines = Array.from(counts.entries()).map(([name, qty]) =>
    qty > 1 ? `- ${name} (${qty}x)` : `- ${name}`
  );

  const roomName = isEn ? roomMeta.nameEn : roomMeta.nameTr;
  const themeName = isEn ? themeMeta.nameEn : themeMeta.nameTr;

  const summaryText = isEn
    ? [
        `3D Studio Plan: ${roomName}`,
        `Dimensions: ${dims.width}m × ${dims.depth}m × ${dims.height}m (~${areaM2} m²)`,
        `Material Theme: ${themeName}`,
        itemLines.length > 0 ? `Selected Items (${items.length}):\n${itemLines.join('\n')}` : 'No items placed yet.'
      ].join('\n')
    : [
        `3D Stüdyo Tasarımı: ${roomName}`,
        `Oda Ölçüleri: ${dims.width}m × ${dims.depth}m × ${dims.height}m (~${areaM2} m²)`,
        `Malzeme Teması: ${themeName}`,
        itemLines.length > 0 ? `Yerleştirilen Parçalar (${items.length} adet):\n${itemLines.join('\n')}` : 'Henüz parça eklenmedi.'
      ].join('\n');

  return {
    roomName,
    themeName,
    dimensions: dims,
    areaM2,
    itemCount: items.length,
    nolteCount: items.filter(i => getCatalogItemById(i.catalogId)?.brandLine === 'nolte').length,
    doryaCount: items.filter(i => getCatalogItemById(i.catalogId)?.brandLine === 'dorya').length,
    summaryText
  };
}
