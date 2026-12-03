/**
 * Created by 11Hopem
 * Copyright (c) 2026 11hopem. All rights reserved.
 * Licensed under 11Hopem Proprietary License.
 */

import {
  getCatalogItemById,
  getEffectiveItemSize,
  getRoomPartitions,
  clampDimensions,
  clampItemToRoom,
  clampOpeningToWall,
  computeSmartSnap,
  checkCollision,
  snapToGrid,
  roundToPrecision
} from './roomPlannerEngine.js';

export class Room2DBlueprint {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.callbacks = callbacks;
    this.roomType = 'villa-floor';
    this.roomDims = clampDimensions({ width: 11.4, depth: 7.6, height: 3.1 });
    this.openings = [];
    this.items = [];
    this.selectedInstanceId = null;
    this.gridSnap = true;
    this.lang = 'tr';

    this.scalePxPerMeter = 48;
    this.centerX = 0;
    this.centerY = 0;
    this.draggingItem = null;
    this.dragOffset = { x: 0, z: 0 };
    this.snapGuides = [];

    this.bindEvents();
  }

  syncState({ roomType, roomDims, openings, items, selectedInstanceId, gridSnap, lang }) {
    if (roomType) this.roomType = roomType;
    if (roomDims) this.roomDims = clampDimensions(roomDims);
    if (Array.isArray(openings)) this.openings = openings;
    if (Array.isArray(items)) this.items = items;
    if (selectedInstanceId !== undefined) this.selectedInstanceId = selectedInstanceId;
    if (typeof gridSnap === 'boolean') this.gridSnap = gridSnap;
    if (lang) this.lang = lang;
    this.draw();
  }

  resizeToHost() {
    if (!this.canvas || !this.canvas.parentElement) return { w: 400, h: 400 };
    const rect = this.canvas.parentElement.getBoundingClientRect();
    const w = Math.max(260, Math.floor(rect.width));
    const h = Math.max(320, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (this.canvas.width !== w * dpr || this.canvas.height !== h * dpr) {
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.canvas.style.width = `${w}px`;
      this.canvas.style.height = `${h}px`;
    }
    return { w, h, dpr };
  }

  worldToScreen(wx, wz) {
    return {
      x: this.centerX + wx * this.scalePxPerMeter,
      y: this.centerY + wz * this.scalePxPerMeter
    };
  }

  screenToWorld(sx, sy) {
    return {
      x: roundToPrecision((sx - this.centerX) / this.scalePxPerMeter),
      z: roundToPrecision((sy - this.centerY) / this.scalePxPerMeter)
    };
  }

  draw() {
    if (!this.canvas) return;
    const { w, h, dpr } = this.resizeToHost();
    const ctx = this.canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.scale(dpr, dpr);

    // Blueprint dark architectural background
    ctx.fillStyle = '#0c0f15';
    ctx.fillRect(0, 0, w, h);

    const pad = 54;
    const scaleX = (w - pad * 2) / this.roomDims.width;
    const scaleY = (h - pad * 2) / this.roomDims.depth;
    this.scalePxPerMeter = Math.max(16, Math.min(scaleX, scaleY));
    this.centerX = w / 2;
    this.centerY = h / 2;

    const rw = this.roomDims.width * this.scalePxPerMeter;
    const rd = this.roomDims.depth * this.scalePxPerMeter;
    const left = this.centerX - rw / 2;
    const top = this.centerY - rd / 2;

    // Room floor plate
    ctx.fillStyle = '#141821';
    ctx.fillRect(left, top, rw, rd);

    // 0.5m CAD Grid inside room
    ctx.strokeStyle = 'rgba(197, 168, 128, 0.12)';
    ctx.lineWidth = 1;
    for (let gx = -this.roomDims.width / 2; gx <= this.roomDims.width / 2; gx += 0.5) {
      const sx = this.centerX + gx * this.scalePxPerMeter;
      ctx.beginPath();
      ctx.moveTo(sx, top);
      ctx.lineTo(sx, top + rd);
      ctx.stroke();
    }
    for (let gz = -this.roomDims.depth / 2; gz <= this.roomDims.depth / 2; gz += 0.5) {
      const sy = this.centerY + gz * this.scalePxPerMeter;
      ctx.beginPath();
      ctx.moveTo(left, sy);
      ctx.lineTo(left + rw, sy);
      ctx.stroke();
    }

    // Zone headers neatly placed just above the North exterior wall so they never overlap furniture
    const { partitions, zones } = getRoomPartitions(this.roomType, this.roomDims);
    ctx.fillStyle = 'rgba(197, 168, 128, 0.78)';
    ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    for (const z of zones) {
      const zw = Math.max(40, (z.xMax - z.xMin) * this.scalePxPerMeter - 12);
      const cx = this.centerX + ((z.xMin + z.xMax) / 2) * this.scalePxPerMeter;
      const cy = top - 10;
      ctx.fillText((this.lang === 'en' ? z.labelEn : z.labelTr).toUpperCase(), cx, cy, zw);
    }

    // Exterior Perimeter Walls
    ctx.strokeStyle = '#c5a880';
    ctx.lineWidth = 4;
    ctx.strokeRect(left, top, rw, rd);

    // Exterior Openings (Windows, Balconies, Doors with swing arcs)
    for (const rawOp of this.openings) {
      const op = clampOpeningToWall(rawOp, this.roomDims);
      const opPx = op.width * this.scalePxPerMeter;
      const offPx = op.offset * this.scalePxPerMeter;
      const isHoriz = op.wall === 'north' || op.wall === 'south';
      const cx = isHoriz ? this.centerX + offPx : (op.wall === 'west' ? left : left + rw);
      const cy = isHoriz ? (op.wall === 'north' ? top : top + rd) : this.centerY + offPx;

      // Clear wall line behind opening
      ctx.fillStyle = '#0c0f15';
      if (isHoriz) ctx.fillRect(cx - opPx / 2, cy - 3, opPx, 6);
      else ctx.fillRect(cx - 3, cy - opPx / 2, 6, opPx);

      if (op.type === 'door') {
        ctx.strokeStyle = '#dfcaa7';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        if (op.wall === 'west') {
          ctx.moveTo(cx, cy - opPx / 2);
          ctx.lineTo(cx + opPx, cy - opPx / 2);
          ctx.arc(cx, cy - opPx / 2, opPx, 0, Math.PI / 2);
        } else if (op.wall === 'east') {
          ctx.moveTo(cx, cy - opPx / 2);
          ctx.lineTo(cx - opPx, cy - opPx / 2);
          ctx.arc(cx, cy - opPx / 2, opPx, Math.PI / 2, Math.PI);
        } else if (op.wall === 'north') {
          ctx.moveTo(cx - opPx / 2, cy);
          ctx.lineTo(cx - opPx / 2, cy + opPx);
          ctx.arc(cx - opPx / 2, cy, opPx, 0, Math.PI / 2);
        } else {
          ctx.moveTo(cx - opPx / 2, cy);
          ctx.lineTo(cx - opPx / 2, cy - opPx);
          ctx.arc(cx - opPx / 2, cy, opPx, -Math.PI / 2, 0);
        }
        ctx.stroke();
      } else {
        ctx.strokeStyle = op.type === 'balcony' ? '#70b8ff' : '#8ec5e8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (isHoriz) {
          ctx.moveTo(cx - opPx / 2, cy);
          ctx.lineTo(cx + opPx / 2, cy);
        } else {
          ctx.moveTo(cx, cy - opPx / 2);
          ctx.lineTo(cx, cy + opPx / 2);
        }
        ctx.stroke();
      }
    }

    // Interior Partition Walls
    ctx.fillStyle = '#c5a880';
    for (const part of partitions) {
      const pw = (part.axis === 'z' ? (part.thickness || 0.12) : part.length) * this.scalePxPerMeter;
      const pd = (part.axis === 'z' ? part.length : (part.thickness || 0.12)) * this.scalePxPerMeter;
      const pt = this.worldToScreen(part.x, part.z);
      ctx.fillRect(pt.x - pw / 2, pt.y - pd / 2, pw, pd);
    }

    // Laser Smart Snap Guides
    if (this.snapGuides.length > 0) {
      ctx.strokeStyle = 'rgba(244, 210, 153, 0.85)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.2;
      for (const g of this.snapGuides) {
        const p1 = this.worldToScreen(g.x1, g.z1);
        const p2 = this.worldToScreen(g.x2, g.z2);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    // Furniture & Kitchen Modules (rugs first, then solid items)
    const sortedItems = [...this.items].sort((a, b) => {
      const ca = getCatalogItemById(a.catalogId);
      const cb = getCatalogItemById(b.catalogId);
      return (ca?.isFloorCover ? -1 : 0) - (cb?.isFloorCover ? -1 : 0);
    });

    for (const item of sortedItems) {
      const cat = getCatalogItemById(item.catalogId);
      if (!cat) continue;
      const size = getEffectiveItemSize(cat, item);
      const pw = size.baseWidth * this.scalePxPerMeter;
      const pd = size.baseDepth * this.scalePxPerMeter;
      const pos = this.worldToScreen(item.x, item.z);
      const isSelected = item.instanceId === this.selectedInstanceId;
      const colliding = checkCollision(item, this.items, item.instanceId, 0.04, partitions);

      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(((item.rotationDeg || 0) * Math.PI) / 180);

      if (cat.isFloorCover) {
        ctx.fillStyle = 'rgba(168, 154, 133, 0.16)';
        ctx.strokeStyle = isSelected ? '#dfcaa7' : 'rgba(197, 168, 128, 0.35)';
      } else if (colliding) {
        ctx.fillStyle = 'rgba(224, 93, 93, 0.25)';
        ctx.strokeStyle = '#e05d5d';
      } else if (cat.brandLine === 'nolte') {
        ctx.fillStyle = isSelected ? 'rgba(197, 168, 128, 0.32)' : 'rgba(197, 168, 128, 0.16)';
        ctx.strokeStyle = isSelected ? '#fcfbf9' : '#c5a880';
      } else {
        ctx.fillStyle = isSelected ? 'rgba(223, 202, 167, 0.28)' : 'rgba(242, 239, 233, 0.1)';
        ctx.strokeStyle = isSelected ? '#c5a880' : 'rgba(242, 239, 233, 0.55)';
      }

      ctx.lineWidth = isSelected ? 2.2 : 1.2;
      ctx.fillRect(-pw / 2, -pd / 2, pw, pd);
      ctx.strokeRect(-pw / 2, -pd / 2, pw, pd);

      // Front orientation indicator triangle (+Z local)
      if (!cat.isFloorCover) {
        ctx.fillStyle = '#c5a880';
        ctx.beginPath();
        ctx.moveTo(0, pd / 2 - 2);
        ctx.lineTo(-4, pd / 2 - 7);
        ctx.lineTo(4, pd / 2 - 7);
        ctx.closePath();
        ctx.fill();
      }

      // Dimension label inside footprint if large enough (always right-side up)
      if (pw > 38 && pd > 20) {
        const deg = ((item.rotationDeg || 0) % 360 + 360) % 360;
        if (deg > 90 && deg < 270) {
          ctx.rotate(Math.PI);
        }
        ctx.fillStyle = '#f2efe9';
        ctx.font = '600 9px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${Math.round(size.baseWidth * 100)}×${Math.round(size.baseDepth * 100)}`, 0, 0);
      }

      ctx.restore();
    }

    // Perimeter Dimension Labels
    ctx.fillStyle = '#c5a880';
    ctx.font = 'bold 11px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${this.roomDims.width.toFixed(1)} m`, this.centerX, top + rd + 20);
    ctx.save();
    ctx.translate(left + rw + 20, this.centerY);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`${this.roomDims.depth.toFixed(1)} m`, 0, 0);
    ctx.restore();

    ctx.restore();
  }

  pickItemAt(worldX, worldZ) {
    // Search top-down (non-rugs first)
    const ordered = [...this.items].sort((a, b) => {
      const ca = getCatalogItemById(a.catalogId);
      const cb = getCatalogItemById(b.catalogId);
      return (ca?.isFloorCover ? 1 : 0) - (cb?.isFloorCover ? 1 : 0);
    });

    for (const item of ordered) {
      const cat = getCatalogItemById(item.catalogId);
      if (!cat) continue;
      const size = getEffectiveItemSize(cat, item);
      const rad = -((item.rotationDeg || 0) * Math.PI) / 180;
      const dx = worldX - item.x;
      const dz = worldZ - item.z;
      const lx = dx * Math.cos(rad) - dz * Math.sin(rad);
      const lz = dx * Math.sin(rad) + dz * Math.cos(rad);
      if (Math.abs(lx) <= size.baseWidth / 2 && Math.abs(lz) <= size.baseDepth / 2) {
        return item;
      }
    }
    return null;
  }

  bindEvents() {
    if (!this.canvas) return;

    const getLocalCoords = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return { sx: e.clientX - rect.left, sy: e.clientY - rect.top };
    };

    this.canvas.addEventListener('pointerdown', (e) => {
      const { sx, sy } = getLocalCoords(e);
      const world = this.screenToWorld(sx, sy);
      const hit = this.pickItemAt(world.x, world.z);
      if (hit) {
        if (!hit.locked) {
          this.draggingItem = { ...hit };
          this.dragOffset = { x: hit.x - world.x, z: hit.z - world.z };
          if (this.callbacks.onDragStart) this.callbacks.onDragStart(hit.instanceId);
        }
        if (this.callbacks.onSelect) this.callbacks.onSelect(hit.instanceId);
      } else if (this.selectedInstanceId && this.callbacks.onSelect) {
        this.callbacks.onSelect(null);
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!this.draggingItem) return;
      const { sx, sy } = getLocalCoords(e);
      const world = this.screenToWorld(sx, sy);
      let nextX = world.x + this.dragOffset.x;
      let nextZ = world.z + this.dragOffset.z;
      if (this.gridSnap) {
        nextX = snapToGrid(nextX, 0.1);
        nextZ = snapToGrid(nextZ, 0.1);
      }

      const snapRes = computeSmartSnap(
        { ...this.draggingItem, x: nextX, z: nextZ },
        this.items,
        this.roomDims,
        0.14
      );
      this.snapGuides = snapRes.guides;

      const clamped = clampItemToRoom(
        { ...this.draggingItem, x: snapRes.x, z: snapRes.z },
        this.roomDims
      );
      this.draggingItem.x = clamped.x;
      this.draggingItem.z = clamped.z;

      if (this.callbacks.onMoveItem) {
        this.callbacks.onMoveItem(this.draggingItem.instanceId, clamped.x, clamped.z);
      }
    });

    window.addEventListener('pointerup', () => {
      if (this.draggingItem) {
        const finished = this.draggingItem;
        this.draggingItem = null;
        this.snapGuides = [];
        this.draw();
        if (this.callbacks.onMoveCommit) {
          this.callbacks.onMoveCommit(finished.instanceId, finished.x, finished.z);
        }
      }
    });

    window.addEventListener('resize', () => this.draw());
  }
}
