/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import { SERVICE_PACKAGES, DESIGN_STYLES } from './portfolioData.js';

/**
 * Strips HTML tags and potential script injections
 * @param {string} text
 * @returns {string}
 */
export function sanitizeText(text) {
  if (typeof text !== 'string') return '';
  return text
    .replace(/<[^>]*>?/gm, '')
    .replace(/javascript:/gi, '')
    .trim();
}

/**
 * Normalizes Turkish mobile phone numbers to E.164 without leading plus
 * @param {string} phone
 * @returns {string} e.g. "905354031363"
 */
export function normalizePhone(phone) {
  if (!phone) return '';
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }
  if (cleaned.startsWith('90')) {
    cleaned = cleaned.substring(2);
  }
  if (cleaned.length === 10) {
    return `90${cleaned}`;
  }
  return cleaned;
}

/**
 * Calculates estimated timeline and stages based on area and service scope
 * @param {number} areaM2
 * @param {string} scopeId
 * @returns {object}
 */
export function calculateProjectTimeline(areaM2, scopeId = 'concept-3d', lang = 'tr') {
  const area = Math.max(20, Number(areaM2) || 100);
  const isEn = lang === 'en';
  
  let baseWeeks = 3;
  let phaseName = isEn ? 'Concept & 3D' : 'Konsept & 3D';
  
  switch (scopeId) {
    case 'concept-3d':
      baseWeeks = area > 300 ? 4 : (area > 150 ? 3 : 2);
      phaseName = isEn ? 'Concept Design & 3D Render' : 'Konsept Tasarım & 3D Render';
      break;
    case 'implementation':
      baseWeeks = area > 300 ? 6 : (area > 150 ? 4 : 3);
      phaseName = isEn ? 'Execution & Millwork Drawings' : 'Uygulama & İmalat Detay Projesi';
      break;
    case 'turnkey':
      baseWeeks = area > 300 ? 16 : (area > 150 ? 12 : 8);
      phaseName = isEn ? 'Turnkey Contracting, Execution & Assembly' : 'Anahtar Teslim İnşaat, İmalat & Montaj';
      break;
    case 'consulting':
      baseWeeks = area > 300 ? 12 : 8;
      phaseName = isEn ? 'Architectural Consulting & Supervision' : 'Mimari Danışmanlık & Şantiye Denetimi';
      break;
    default:
      baseWeeks = 3;
  }

  const phases = isEn ? [
    {
      step: 1,
      title: "Laser Survey & Needs Analysis",
      durationDays: 5,
      detail: "3D laser scanning of the space, condition analysis, and lifestyle brief."
    },
    {
      step: 2,
      title: "2D Layout & Material Moodboard",
      durationDays: 7,
      detail: "Spatial circulation layout, zoning schemes, and texture/material palette presentation."
    },
    {
      step: 3,
      title: "3D Photorealistic Visualization",
      durationDays: area > 200 ? 14 : 10,
      detail: "Official Nolte kitchen modules, lighting scenarios, and 4K architectural rendering."
    },
    {
      step: 4,
      title: scopeId === 'turnkey' ? "Construction & Nolte Assembly" : "Detail Working Drawings & Delivery",
      durationDays: scopeId === 'turnkey' ? baseWeeks * 5 : 7,
      detail: scopeId === 'turnkey'
        ? "Demolition, electrical, plaster, stonework, and factory Nolte installation."
        : "Bill of quantities, millwork drawings, and contractor specifications."
    }
  ] : [
    {
      step: 1,
      title: "Rölöve & İhtiyaç Programı",
      durationDays: 5,
      detail: "Mekan lazer taraması, mevcut durum analizi ve kullanıcı alışkanlıkları anketi."
    },
    {
      step: 2,
      title: "2D Plan & Moodboard",
      durationDays: 7,
      detail: "Sirkülasyon çözümleri, mekan fonksiyon şeması ve doku/malzeme paleti sunumu."
    },
    {
      step: 3,
      title: "3D Fotogerçekçi Modelleme",
      durationDays: area > 200 ? 14 : 10,
      detail: "Nolte mutfak modülleri, aydınlatma senaryoları ve 4K mimari görselleştirme."
    },
    {
      step: 4,
      title: scopeId === 'turnkey' ? "Şantiye & Nolte Montajı" : "Detay Paftaları & Teslim",
      durationDays: scopeId === 'turnkey' ? baseWeeks * 5 : 7,
      detail: scopeId === 'turnkey' 
        ? "Kırım, sıva, elektrik, mermer işleri ve Alman Nolte fabrika montaj süreci."
        : "Metraj listesi, imalat çizimleri ve müteahhit teslim dosyası."
    }
  ];

  return {
    areaM2: area,
    scopeId,
    phaseName,
    estimatedWeeks: baseWeeks,
    totalPhases: phases.length,
    phases
  };
}

/**
 * Validates inquiry form inputs
 * @param {object} input
 * @returns {object} { isValid: boolean, errors: string[], sanitized: object }
 */
export function validateInquiry(input = {}) {
  const errors = [];
  const clientName = sanitizeText(input.clientName);
  const rawPhone = sanitizeText(input.phone);
  const phone = normalizePhone(rawPhone);
  const projectType = sanitizeText(input.projectType || 'villa');
  const styleId = sanitizeText(input.styleId || 'minimalist-modern');
  const scopeId = sanitizeText(input.scopeId || 'concept-3d');
  const city = sanitizeText(input.city || 'İstanbul');
  const areaM2 = Math.max(20, Number(input.areaM2) || 120);
  const notes = sanitizeText(input.notes || '');

  if (!clientName || clientName.length < 2) {
    errors.push('Lütfen geçerli bir ad ve soyad giriniz.');
  }

  if (!phone || phone.length < 10) {
    errors.push('Lütfen geçerli bir telefon numarası giriniz.');
  }

  const validScope = SERVICE_PACKAGES.some(pkg => pkg.id === scopeId);
  if (!validScope) {
    errors.push('Geçersiz hizmet kapsamı seçimi.');
  }

  const validStyle = DESIGN_STYLES.some(s => s.id === styleId);
  if (!validStyle) {
    errors.push('Geçersiz mimari stil seçimi.');
  }

  const timeline = calculateProjectTimeline(areaM2, scopeId);

  return {
    isValid: errors.length === 0,
    errors,
    sanitized: {
      clientName,
      phone,
      projectType,
      styleId,
      scopeId,
      city,
      areaM2,
      notes,
      timeline
    }
  };
}
