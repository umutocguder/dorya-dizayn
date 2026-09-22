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
  { id: "kitchen-living", label: "Mutfak & Yaşam", labelEn: "Kitchen & Living" }
];

export const DESIGN_STYLES = [
  {
    id: "minimalist-modern",
    name: "Minimalist Modern & Monolitik",
    nameEn: "Minimalist Modern & Monolithic",
    description: "Sade çizgiler, gizli depolama, monolitik ada mutfaklar ve nötr renk dengesi.",
    descriptionEn: "Clean lines, concealed storage, monolithic kitchen islands, and neutral palette balance.",
    badge: "En Çok Tercih Edilen"
  },
  {
    id: "timeless-classic",
    name: "Zamansız Klasik & Nolte Çerçeveli",
    nameEn: "Timeless Classic & Nolte Framed",
    description: "Windsor ve Carisma serisi çerçeveli lake kapaklar, pirinç kulplar ve mermer detaylar.",
    descriptionEn: "Windsor and Carisma framed lacquer fronts, brass accents, and marble detailing.",
    badge: "Zarif & Prestijli"
  },
  {
    id: "japandi-warm",
    name: "Doğal Ahşap & Sıcak Doku",
    nameEn: "Natural Wood & Warm Texture",
    description: "Doğal ceviz/meşe kaplamalar, dokulu kireç sıvalar ve huzur veren organik formlar.",
    descriptionEn: "Natural walnut/oak veneers, textured lime plaster, and serene organic forms.",
    badge: "Doğal & Dingin"
  },
  {
    id: "contemporary-luxury",
    name: "Çağdaş Rezidans Lüksü",
    nameEn: "Contemporary Residence Luxury",
    description: "Füme cam vitrinler, bronz detaylar, gizli aydınlatmalar ve heykelsi mobilyalar.",
    descriptionEn: "Smoked glass vitrines, bronze accents, architectural illumination, and sculptural furniture.",
    badge: "Özel Tasarım"
  }
];

export const SERVICE_PACKAGES = [
  {
    id: "concept-3d",
    name: "Konsept Tasarım & 3D Fotogerçekçi Görselleştirme",
    nameEn: "Concept Design & 3D Photorealistic Rendering",
    description: "Mekan rölövesi, yerleşim planı, malzeme seçimleri ve 4K mimari modelleme.",
    descriptionEn: "Laser surveying, space layout, material curation, and 4K architectural rendering."
  },
  {
    id: "implementation",
    name: "Mimari Uygulama & İmalat Detay Projesi",
    nameEn: "Architectural Execution & Millwork Details",
    description: "Elektrik, aydınlatma, sıhhi tesisat ve özel mobilya imalat paftaları.",
    descriptionEn: "Electrical, lighting, plumbing, and bespoke millwork production drawings."
  },
  {
    id: "turnkey",
    name: "Anahtar Teslim İnşaat, Uygulama & Nolte Montajı",
    nameEn: "Turnkey Contracting, Execution & Nolte Assembly",
    description: "Kırım ve yapı işlerinden Alman Nolte mutfak montajına kadar eksiksiz teslim.",
    descriptionEn: "Complete delivery from structural contracting to official German Nolte kitchen assembly."
  },
  {
    id: "consulting",
    name: "Mimari Danışmanlık & Şantiye Denetimi",
    nameEn: "Architectural Consulting & Site Supervision",
    description: "Şantiye süreç denetimi, müteahhit koordinasyonu ve malzeme danışmanlığı.",
    descriptionEn: "Project supervision, contractor coordination, and premium material consultancy."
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
