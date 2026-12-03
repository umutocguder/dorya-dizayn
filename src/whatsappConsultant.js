/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import { STUDIO_METRICS, SERVICE_PACKAGES, DESIGN_STYLES } from './portfolioData.js';
import { normalizePhone } from './projectEstimator.js';

export function buildWhatsAppConsultationUrl(inquiry = {}) {
  const targetPhone = normalizePhone(STUDIO_METRICS.studioMobile || '05354031363');
  const isEn = inquiry.lang === 'en';
  
  const clientName = inquiry.clientName || (isEn ? 'Valued Client' : 'Değerli Danışan');
  const projectType = inquiry.projectType || (isEn ? 'Residence / Villa' : 'Konut / Villa');
  const areaM2 = inquiry.areaM2 || '150';
  const city = inquiry.city || (isEn ? 'Konya / International' : 'Konya');
  
  const scopeObj = SERVICE_PACKAGES.find(s => s.id === inquiry.scopeId) || SERVICE_PACKAGES[0];
  const styleObj = DESIGN_STYLES.find(s => s.id === inquiry.styleId) || DESIGN_STYLES[0];
  const estimatedWeeks = inquiry.timeline?.estimatedWeeks || '4-8';

  const lines = isEn ? [
    `🏛️ *DORYA DESIGN — PROJECT & CONSULTATION REQUEST*`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `👤 *Client:* ${clientName}`,
    `📍 *Location / City:* ${city}`,
    `📐 *Space Type & Area:* ${projectType} (~${areaM2} m²)`,
    `🎨 *Preferred Design Style:* ${(isEn && styleObj.nameEn) ? styleObj.nameEn : styleObj.name}`,
    `🛠️ *Requested Service Scope:* ${(isEn && scopeObj.nameEn) ? scopeObj.nameEn : scopeObj.name}`,
    `⏱️ *Projected Timeline:* Approx. ${estimatedWeeks} Weeks`,
    `━━━━━━━━━━━━━━━━━━━━━━`
  ] : [
    `🏛️ *DORYA DİZAYN — PROJE & KEŞİF TALEBİ*`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `👤 *Danışan:* ${clientName}`,
    `📍 *Konum / Şehir:* ${city}`,
    `📐 *Mekan Tipi & Alan:* ${projectType} (~${areaM2} m²)`,
    `🎨 *Tercih Edilen Tasarım Stili:* ${styleObj.name}`,
    `🛠️ *Talep Edilen Hizmet Kapsamı:* ${scopeObj.name}`,
    `⏱️ *Öngörülen Süre:* Yaklaşık ${estimatedWeeks} Hafta`,
    `━━━━━━━━━━━━━━━━━━━━━━`
  ];

  if (inquiry.notes && inquiry.notes.trim().length > 0) {
    lines.push(isEn ? `📝 *Specific Requests / Notes:*` : `📝 *Özel İstekler / Notlar:*`);
    lines.push(`"${inquiry.notes.trim()}"`);
    lines.push(`━━━━━━━━━━━━━━━━━━━━━━`);
  }

  lines.push(isEn ?
    `I would like to discuss German Nolte kitchen & living space integration, interior design solutions, and schedule a consultation at your Meram showroom.` :
    `Alman Nolte mutfak & yaşam alanı entegrasyonu, iç mekan dizaynı ve Meram showroomumuzda keşif randevusu için görüşmek istiyorum.`
  );

  const messageText = lines.join('\n');
  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(messageText)}`;
}

export function buildDirectCallUrl() {
  const phone = (STUDIO_METRICS.studioPhone || '03323200007').replace(/\D/g, '');
  return `tel:${phone}`;
}

export function buildRoomDesignWhatsAppUrl(summary = {}, lang = 'tr') {
  const targetPhone = normalizePhone(STUDIO_METRICS.studioMobile || '05354031363');
  const isEn = lang === 'en';
  const header = isEn
    ? `🏛️ *DORYA DESIGN — 3D STUDIO ROOM CONFIGURATION*`
    : `🏛️ *DORYA DİZAYN — 3D STÜDYO ODA TASARIMIM*`;
  const footer = isEn
    ? `I configured this 3D layout on your website and would like to get a quote and 3D render review from Architect Aysun Özçelik.`
    : `Web sitenizdeki 3D Tasarım Stüdyosu üzerinden hazırladığım bu oda planı için Mimar Aysun Özçelik'ten üretim & Nolte teklifi almak istiyorum.`;

  const body = summary.summaryText || '';
  const text = `${header}\n━━━━━━━━━━━━━━━━━━━━━━\n${body}\n━━━━━━━━━━━━━━━━━━━━━━\n${footer}`;
  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`;
}
