/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { slugify } from './doryaAdminUtils.js';

export const DEFAULT_SECTIONS = [
  { id: 'hero', label: 'Hero & Vitrin Girişi', visible: true },
  { id: 'referanslar', label: 'Kurumsal Referanslar Vitrini', visible: true },
  { id: 'tasarim-studyosu-ozet', label: '3D Ev & Mekan Tasarım Stüdyosu', visible: true },
  { id: 'projeler', label: 'Seçili Tasarım Projeleri', visible: true },
  { id: 'hakkimizda', label: 'Kurumsal Vizyon & Hakkımızda', visible: true },
  { id: 'iletisim', label: 'Showroom & Keşif Randevusu', visible: true }
];

const DEFAULT_SECTION_MAP = new Map(DEFAULT_SECTIONS.map((s) => [s.id, s]));
const ensuredDbs = new WeakSet();

export async function ensureDoryaCmsSchema(db) {
  if (!db || ensuredDbs.has(db)) return;
  const statements = [
    `CREATE TABLE IF NOT EXISTS site_settings (
      key TEXT PRIMARY KEY,
      value_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS cms_projects (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'residential',
      category_label TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      area_m2 TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      scope TEXT NOT NULL DEFAULT '',
      materials_json TEXT NOT NULL DEFAULT '[]',
      cover_image TEXT NOT NULL DEFAULT '',
      images_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS cms_collections (
      id TEXT PRIMARY KEY,
      brand TEXT NOT NULL,
      origin TEXT NOT NULL DEFAULT 'Almanya',
      tagline TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      subcategories_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS cms_studio_items (
      id TEXT PRIMARY KEY,
      brand_line TEXT NOT NULL DEFAULT 'dorya',
      category TEXT NOT NULL DEFAULT 'living',
      model_type TEXT NOT NULL DEFAULT 'sofa-3seat',
      name_tr TEXT NOT NULL,
      name_en TEXT NOT NULL DEFAULT '',
      spec_tr TEXT NOT NULL DEFAULT '',
      spec_en TEXT NOT NULL DEFAULT '',
      width REAL NOT NULL DEFAULT 1.5,
      depth REAL NOT NULL DEFAULT 0.8,
      height REAL NOT NULL DEFAULT 0.9,
      compatible_rooms_json TEXT NOT NULL DEFAULT '["living","open-plan"]',
      is_floor_cover INTEGER NOT NULL DEFAULT 0,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      is_deleted INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS cms_inquiries (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL DEFAULT 'wizard',
      client_name TEXT NOT NULL,
      phone TEXT NOT NULL DEFAULT '',
      city TEXT NOT NULL DEFAULT '',
      project_type TEXT NOT NULL DEFAULT '',
      area_m2 TEXT NOT NULL DEFAULT '',
      scope_id TEXT NOT NULL DEFAULT '',
      style_id TEXT NOT NULL DEFAULT '',
      notes TEXT NOT NULL DEFAULT '',
      design_token TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      admin_note TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS media_assets (
      key TEXT PRIMARY KEY,
      filename TEXT NOT NULL,
      content_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL DEFAULT 0,
      folder TEXT NOT NULL DEFAULT 'general',
      created_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS login_attempts (
      ip_hash TEXT PRIMARY KEY,
      failed_count INTEGER NOT NULL DEFAULT 0,
      locked_until TEXT NOT NULL DEFAULT '',
      last_attempt_at TEXT NOT NULL
    )`,
    `CREATE TABLE IF NOT EXISTS login_challenges (
      id TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL
    )`
  ];
  for (const sql of statements) {
    try {
      await db.prepare(sql).run();
    } catch {
      // Ignore if running in mock test DB
    }
  }
  ensuredDbs.add(db);
}

export function safeJsonParse(raw, fallback) {
  try {
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function cleanBiText(raw, maxLen = 4000) {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    const tr = String(raw.tr || '').trim().slice(0, maxLen);
    const en = String(raw.en || '').trim().slice(0, maxLen);
    return { tr, en: en || tr };
  }
  const s = String(raw ?? '').trim().slice(0, maxLen);
  return { tr: s, en: s };
}

export function sanitizeImagePath(raw) {
  const img = String(raw || '').trim();
  if (!img) return '';
  if (
    img.startsWith('assets/') ||
    img.startsWith('/assets/') ||
    img.startsWith('/api/media/') ||
    img.startsWith('https://')
  ) {
    return img.slice(0, 500);
  }
  return '';
}

export function sanitizeSubcategories(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, 40).map((sub) => {
    const name = String(sub?.name || '').trim().slice(0, 160);
    if (!name) return null;
    const models = (Array.isArray(sub.models) ? sub.models : []).slice(0, 200).map((model) => {
      const isText = typeof model === 'string';
      const modelName = String(isText ? model : model?.name || '').trim().slice(0, 160);
      if (!modelName) return null;
      const image = isText ? '' : sanitizeImagePath(model.image);
      const note = isText ? '' : String(model.note || '').trim().slice(0, 400);
      return image || note ? { name: modelName, image, note } : modelName;
    }).filter(Boolean);
    return { name, models };
  }).filter(Boolean);
}

export function sanitizeCustomSection(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const title = cleanBiText(raw.title, 240);
  if (!title.tr) return null;
  let id = slugify(String(raw.id || '').replace(/^custom-/, ''));
  if (!id) id = slugify(title.tr) || `section-${Date.now().toString(36).slice(-4)}`;
  const fullId = `custom-${id}`;

  const ctaUrl = String(raw.ctaUrl || '').trim().slice(0, 300);
  const safeUrl = (
    ctaUrl.startsWith('/') ||
    ctaUrl.startsWith('#') ||
    ctaUrl.startsWith('https://') ||
    ctaUrl.startsWith('tel:') ||
    ctaUrl.startsWith('mailto:')
  )
    ? ctaUrl
    : '';

  return {
    id: fullId,
    eyebrow: cleanBiText(raw.eyebrow, 120),
    title,
    subtitle: cleanBiText(raw.subtitle, 600),
    body: cleanBiText(raw.body, 4000),
    img: sanitizeImagePath(raw.img),
    ctaLabel: cleanBiText(raw.ctaLabel, 120),
    ctaUrl: safeUrl,
    surface: raw.surface === 'elevated' ? 'elevated' : 'default'
  };
}

export function normalizeLayoutConfig(rawLayout = {}) {
  const customList = Array.isArray(rawLayout?.customSections)
    ? rawLayout.customSections.map(sanitizeCustomSection).filter(Boolean)
    : [];
  const customMap = new Map(customList.map((c) => [c.id, c]));

  const inputSections = Array.isArray(rawLayout?.sections) ? rawLayout.sections : [];
  const seen = new Set();
  const sections = [];

  for (const item of inputSections) {
    const id = String(item?.id || '').trim();
    if (!id || seen.has(id)) continue;
    const base = DEFAULT_SECTION_MAP.get(id);
    const custom = customMap.get(id);
    if (!base && !custom) continue;
    seen.add(id);
    sections.push({
      id,
      label: custom ? custom.title.tr : base.label,
      visible: item?.visible !== false,
      isCustom: Boolean(custom)
    });
  }

  for (const base of DEFAULT_SECTIONS) {
    if (!seen.has(base.id)) {
      seen.add(base.id);
      sections.push({
        id: base.id,
        label: base.label,
        visible: true,
        isCustom: false
      });
    }
  }

  for (const custom of customList) {
    if (!seen.has(custom.id)) {
      seen.add(custom.id);
      sections.push({
        id: custom.id,
        label: custom.title.tr,
        visible: true,
        isCustom: true
      });
    }
  }

  return { sections, customSections: customList };
}

export function normalizeTextOverrides(rawTexts = {}) {
  if (!rawTexts || typeof rawTexts !== 'object' || Array.isArray(rawTexts)) {
    return {};
  }
  const clean = {};
  for (const [key, val] of Object.entries(rawTexts)) {
    const k = String(key || '').trim().slice(0, 80);
    if (!k || !/^[a-zA-Z0-9_.-]+$/.test(k)) continue;
    if (!val || typeof val !== 'object') continue;
    const tr = String(val.tr ?? '').trim().slice(0, 4000);
    const en = String(val.en ?? '').trim().slice(0, 4000);
    if (!tr && !en) continue;
    clean[k] = { tr, en: en || tr };
  }
  return clean;
}

export function normalizeBrandTheme(raw = {}) {
  const hexRegex = /^#[0-9a-fA-F]{6}$/;
  return {
    goldPrimary: hexRegex.test(String(raw.goldPrimary || '')) ? raw.goldPrimary : '#c5a880',
    goldLight: hexRegex.test(String(raw.goldLight || '')) ? raw.goldLight : '#dfcaa7',
    bgCanvas: hexRegex.test(String(raw.bgCanvas || '')) ? raw.bgCanvas : '#090a0d',
    bgSurface: hexRegex.test(String(raw.bgSurface || '')) ? raw.bgSurface : '#111317',
    heroImage: sanitizeImagePath(raw.heroImage),
    aboutImage: sanitizeImagePath(raw.aboutImage),
    whatsappPhone: String(raw.whatsappPhone || '').replace(/[^\d+ ]/g, '').slice(0, 24),
    phone: String(raw.phone || '').replace(/[^\d+()\- ]/g, '').slice(0, 32),
    email: String(raw.email || '').trim().slice(0, 120),
    address: String(raw.address || '').trim().slice(0, 200),
    statExp: String(raw.statExp || '').trim().slice(0, 24),
    statProjects: String(raw.statProjects || '').trim().slice(0, 24),
    statRefs: String(raw.statRefs || '').trim().slice(0, 24),
    studioDefaultRoom: String(raw.studioDefaultRoom || 'villa-floor').slice(0, 40),
    studioDefaultTheme: String(raw.studioDefaultTheme || 'obsidian-walnut').slice(0, 40)
  };
}

export function rowToProject(row) {
  return {
    id: String(row.id),
    title: String(row.title || ''),
    category: String(row.category || 'residential'),
    categoryLabel: String(row.category_label || ''),
    location: String(row.location || ''),
    year: String(row.year || ''),
    areaM2: String(row.area_m2 || ''),
    summary: String(row.summary || ''),
    scope: String(row.scope || ''),
    materials: safeJsonParse(row.materials_json, []),
    coverImage: String(row.cover_image || ''),
    images: safeJsonParse(row.images_json, []),
    sortOrder: Number(row.sort_order || 0),
    isHidden: Number(row.is_hidden) === 1,
    isDeleted: Number(row.is_deleted) === 1,
    _custom: true,
    updatedAt: row.updated_at || ''
  };
}

export function rowToCollection(row) {
  return {
    id: String(row.id),
    brand: String(row.brand || ''),
    origin: String(row.origin || 'Almanya'),
    tagline: String(row.tagline || ''),
    description: String(row.description || ''),
    image: String(row.image || ''),
    subcategories: safeJsonParse(row.subcategories_json, []),
    sortOrder: Number(row.sort_order || 0),
    isHidden: Number(row.is_hidden) === 1,
    isDeleted: Number(row.is_deleted) === 1,
    _custom: true,
    updatedAt: row.updated_at || ''
  };
}

export function rowToStudioItem(row) {
  return {
    id: String(row.id),
    brandLine: String(row.brand_line || 'dorya'),
    category: String(row.category || 'living'),
    modelType: String(row.model_type || 'sofa-3seat'),
    nameTr: String(row.name_tr || ''),
    nameEn: String(row.name_en || row.name_tr || ''),
    specTr: String(row.spec_tr || ''),
    specEn: String(row.spec_en || row.spec_tr || ''),
    width: Number(row.width || 1.5),
    depth: Number(row.depth || 0.8),
    height: Number(row.height || 0.9),
    compatibleRooms: safeJsonParse(row.compatible_rooms_json, ['living', 'open-plan']),
    isFloorCover: Number(row.is_floor_cover) === 1,
    isHidden: Number(row.is_hidden) === 1,
    isDeleted: Number(row.is_deleted) === 1,
    sortOrder: Number(row.sort_order || 0),
    _custom: true
  };
}

export function normalizeReferences(rawRefs) {
  if (!Array.isArray(rawRefs)) return [];
  const out = [];
  for (let i = 0; i < Math.min(rawRefs.length, 60); i++) {
    const item = rawRefs[i];
    if (typeof item === 'string') {
      const name = item.trim().slice(0, 120);
      if (name) out.push({ name, image: '' });
    } else if (item && typeof item === 'object') {
      const name = String(item.name || '').trim().slice(0, 120);
      const image = sanitizeImagePath(item.image || '');
      if (name) out.push({ name, image });
    }
  }
  return out;
}

export function buildPublicCmsPayload({ settingRows = [], projectRows = [], collectionRows = [], studioRows = [] }) {
  const rowMap = new Map();
  for (const row of settingRows) {
    if (row?.key) rowMap.set(String(row.key), safeJsonParse(row.value_json, null));
  }

  const mapTombstone = (mapper) => (row) => {
    if (Number(row?.is_deleted) === 1) {
      return { id: String(row.id), isDeleted: true };
    }
    return mapper(row);
  };

  return {
    layout: normalizeLayoutConfig(rowMap.get('layout') || {}),
    texts: normalizeTextOverrides(rowMap.get('texts') || {}),
    brandTheme: normalizeBrandTheme(rowMap.get('brand_theme') || {}),
    references: normalizeReferences(rowMap.get('references')),
    projects: projectRows.map(mapTombstone(rowToProject)),
    collections: collectionRows.map(mapTombstone(rowToCollection)),
    studioItems: studioRows.map(mapTombstone(rowToStudioItem))
  };
}
