-- Created by 11Hopem
-- Copyright (c) 2026 11Hopem. All rights reserved.
-- Licensed under 11Hopem Proprietary License.

CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cms_projects (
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
);

CREATE INDEX IF NOT EXISTS idx_cms_projects_order ON cms_projects(sort_order);
CREATE INDEX IF NOT EXISTS idx_cms_projects_deleted ON cms_projects(is_deleted);

CREATE TABLE IF NOT EXISTS cms_collections (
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
);

CREATE INDEX IF NOT EXISTS idx_cms_collections_order ON cms_collections(sort_order);

CREATE TABLE IF NOT EXISTS cms_studio_items (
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
);

CREATE TABLE IF NOT EXISTS cms_inquiries (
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
);

CREATE INDEX IF NOT EXISTS idx_cms_inquiries_created ON cms_inquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_cms_inquiries_status ON cms_inquiries(status);

CREATE TABLE IF NOT EXISTS media_assets (
  key TEXT PRIMARY KEY,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  folder TEXT NOT NULL DEFAULT 'general',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_media_assets_created ON media_assets(created_at);

CREATE TABLE IF NOT EXISTS login_attempts (
  ip_hash TEXT PRIMARY KEY,
  failed_count INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT NOT NULL DEFAULT '',
  last_attempt_at TEXT NOT NULL
);
