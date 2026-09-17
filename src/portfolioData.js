/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import {
  STUDIO_PROFILE,
  PROJECT_CATEGORIES as DORYA_CATEGORIES,
  PROJECTS as DORYA_PROJECTS,
  PRODUCT_COLLECTIONS,
  CERTIFICATES,
  PRESS_FEATURES,
  REFERENCES,
  BEFORE_AFTER_SHOWCASE
} from './doryaData.js';

export const STUDIO_METRICS = {
  yearsExperience: STUDIO_PROFILE.experienceYears,
  completedProjects: DORYA_PROJECTS.length,
  satisfactionRate: "%99.6",
  germanEngineeringGuarantee: "Nolte Küchen & Möbel Güvencesi",
  studioPhone: STUDIO_PROFILE.phone,
  studioMobile: STUDIO_PROFILE.whatsapp,
  studioEmail: STUDIO_PROFILE.email,
  studioAddress: STUDIO_PROFILE.address,
  founder: STUDIO_PROFILE.founder
};

export const PROJECT_CATEGORIES = [
  ...DORYA_CATEGORIES,
  { id: "kitchen-living", label: "Mutfak & Yaşam" }
];

export const DESIGN_STYLES = [
  {
    id: "minimalist-modern",
    name: "Minimalist Modern & Monolitik",
    description: "Sade çizgiler, gizli depolama, monolitik ada mutfaklar ve nötr renk dengesi.",
    badge: "En Çok Tercih Edilen"
  },
  {
    id: "timeless-classic",
    name: "Zamansız Klasik & Nolte Çerçeveli",
    description: "Windsor ve Carisma serisi çerçeveli lake kapaklar, pirinç kulplar ve mermer detaylar.",
    badge: "Zarif & Prestijli"
  },
  {
    id: "japandi-warm",
    name: "Doğal Ahşap & Sıcak Doku",
    description: "Doğal ceviz/meşe kaplamalar, dokulu kireç sıvalar ve huzur veren organik formlar.",
    badge: "Doğal & Dingin"
  },
  {
    id: "contemporary-luxury",
    name: "Çağdaş Rezidans Lüksü",
    description: "Füme cam vitrinler, bronz detaylar, gizli aydınlatmalar ve heykelsi mobilyalar.",
    badge: "Özel Tasarım"
  }
];

export const SERVICE_PACKAGES = [
  {
    id: "concept-3d",
    name: "Konsept Tasarım & 3D Fotogerçekçi Görselleştirme",
    description: "Mekan rölövesi, yerleşim planı, malzeme seçimleri ve 4K mimari modelleme."
  },
  {
    id: "implementation",
    name: "Mimari Uygulama & İmalat Detay Projesi",
    description: "Elektrik, aydınlatma, sıhhi tesisat ve özel mobilya imalat paftaları."
  },
  {
    id: "turnkey",
    name: "Anahtar Teslim İnşaat, Uygulama & Nolte Montajı",
    description: "Kırım ve yapı işlerinden Alman Nolte mutfak montajına kadar eksiksiz teslim."
  },
  {
    id: "consulting",
    name: "Mimari Danışmanlık & Şantiye Denetimi",
    description: "Şantiye süreç denetimi, müteahhit koordinasyonu ve malzeme danışmanlığı."
  }
];

export const MATERIAL_EXCELLENCE = [
  {
    title: "Alman Nolte Mühendisliği",
    detail: "Sessiz Blum çekmece rayları, parmak izi bırakmayan mat yüzeyler ve 10 yıl gövde garantisi."
  },
  {
    title: "Doğal Taş & Mermer İşçiliği",
    detail: "Mekanlara heykelsi bir kimlik kazandıran özel seleksiyon Calacatta, Nero Marquina ve travertenler."
  },
  {
    title: "İtalyan Tasarım Mobilya Seçkisi",
    detail: "Ödüllü tasarımcıların elinden çıkan deri sandalyeler, seramik tablalı masalar ve ergonomik koltuklar."
  }
];

export const PORTFOLIO_PROJECTS = DORYA_PROJECTS.map(proj => ({
  id: proj.id,
  title: proj.title,
  category: proj.category,
  categoryLabel: proj.categoryLabel,
  location: proj.location,
  year: proj.year,
  area: proj.category === 'residential' ? 260 : 180,
  materials: proj.category === 'residential' 
    ? ["Nolte Küchen", "Doğal Meşe", "Mat Lake", "Pirinç"]
    : ["Özel Teşhir Ünitesi", "Akustik Panel", "Gizli Aydınlatma"],
  style: "minimalist-modern",
  summary: proj.summary,
  coverImage: proj.coverImage,
  images: proj.images,
  isBeforeAfter: !!proj.isBeforeAfter
}));

export const PROJECTS = PORTFOLIO_PROJECTS;

export {
  STUDIO_PROFILE,
  PRODUCT_COLLECTIONS,
  CERTIFICATES,
  PRESS_FEATURES,
  REFERENCES,
  BEFORE_AFTER_SHOWCASE
};
