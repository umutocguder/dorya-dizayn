/**
 * Created by 11hopem (11 Hopem Software Ltd. Şti.)
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11 Hopem Software Proprietary License.
 */

import { STUDIO_METRICS, SERVICE_PACKAGES, DESIGN_STYLES } from './portfolioData.js';
import { normalizePhone } from './projectEstimator.js';

export function buildWhatsAppConsultationUrl(inquiry = {}) {
  const targetPhone = normalizePhone(STUDIO_METRICS.studioMobile || '05354031363');
  
  const clientName = inquiry.clientName || 'Değerli Danışan';
  const projectType = inquiry.projectType || 'Konut / Villa';
  const areaM2 = inquiry.areaM2 || '150';
  const city = inquiry.city || 'Konya';
  
  const scopeObj = SERVICE_PACKAGES.find(s => s.id === inquiry.scopeId) || SERVICE_PACKAGES[0];
  const styleObj = DESIGN_STYLES.find(s => s.id === inquiry.styleId) || DESIGN_STYLES[0];
  const estimatedWeeks = inquiry.timeline?.estimatedWeeks || '4-8';

  const lines = [
    `🏛️ *DORYA MİMARLIK — PROJE & KEŞİF TALEBİ*`,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `👤 *Danışan:* ${clientName}`,
    `📍 *Konum / Şehir:* ${city}`,
    `📐 *Mekan Tipi & Alan:* ${projectType} (~${areaM2} m²)`,
    `🎨 *Tercih Edilen Mimari Stil:* ${styleObj.name}`,
    `🛠️ *Talep Edilen Hizmet Kapsamı:* ${scopeObj.name}`,
    `⏱️ *Öngörülen Süre:* Yaklaşık ${estimatedWeeks} Hafta`,
    `━━━━━━━━━━━━━━━━━━━━━━`
  ];

  if (inquiry.notes && inquiry.notes.trim().length > 0) {
    lines.push(`📝 *Özel İstekler / Notlar:*`);
    lines.push(`"${inquiry.notes.trim()}"`);
    lines.push(`━━━━━━━━━━━━━━━━━━━━━━`);
  }

  lines.push(`Alman Nolte mutfak & yaşam alanı entegrasyonu, mimari projelendirme ve Meram showroomumuzda keşif randevusu için görüşmek istiyorum.`);

  const messageText = lines.join('\n');
  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(messageText)}`;
}

export function buildDirectCallUrl() {
  const phone = (STUDIO_METRICS.studioPhone || '03323200007').replace(/\D/g, '');
  return `tel:${phone}`;
}
