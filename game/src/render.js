// All painting lives here: two living panels, a loud HUD, satisfying rings.
import { lieFor, liedProp, mulberry32 } from "./scene.js";
import { zoneLabel } from "./zones.js";

export const W = 1280;
export const H = 720;
export const PANEL = { y: 132, h: 512, w: 596, leftX: 28, rightX: 656 };

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function star(ctx, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function symbol(ctx, kind, x, y, r, color) {
  if (kind === 0) star(ctx, x, y, r, color);
  else if (kind === 1) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(10,10,40,.88)";
    ctx.beginPath(); ctx.arc(x + r * 0.42, y - r * 0.28, r * 0.68, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 2) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + r * 0.85);
    ctx.bezierCurveTo(x - r * 1.25, y, x - r * 0.55, y - r, x, y - r * 0.3);
    ctx.bezierCurveTo(x + r * 0.55, y - r, x + r * 1.25, y, x, y + r * 0.85);
    ctx.fill();
  } else {
    ctx.strokeStyle = color; ctx.lineWidth = Math.max(2, r * 0.32);
    ctx.beginPath();
    ctx.moveTo(x - r * 0.7, y + r * 0.55);
    ctx.quadraticCurveTo(x, y - r * 1.15, x + r * 0.7, y + r * 0.55);
    ctx.stroke();
  }
}

function drawProp(ctx, p, px, py, unit) {
  if (p.hidden) return;
  const s = unit * p.scale;
  ctx.save();
  ctx.translate(px, py);
  ctx.scale(p.flip, 1);
  ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.strokeStyle = "rgba(8,8,32,.55)";
  const c = p.color;
  const dark = "rgba(10,10,38,.78)";
  if (p.type === "lantern") {
    ctx.strokeStyle = dark; ctx.beginPath(); ctx.moveTo(0, -s * 1.25); ctx.lineTo(0, -s * 0.72); ctx.stroke();
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, s * 0.95);
    g.addColorStop(0, "#fffbe8"); g.addColorStop(0.45, c); g.addColorStop(1, "rgba(0,0,0,.18)");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, s * 0.58, s * 0.74, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(90,40,0,.4)";
    for (const k of [-0.32, 0, 0.32]) { ctx.beginPath(); ctx.ellipse(k * s, 0, s * 0.16, s * 0.7, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = dark; ctx.fillRect(-s * 0.3, -s * 0.86, s * 0.6, s * 0.16); ctx.fillRect(-s * 0.3, s * 0.7, s * 0.6, s * 0.16);
    symbol(ctx, p.symbol, 0, 0, s * 0.3, "rgba(70,25,0,.75)");
  } else if (p.type === "sign") {
    ctx.fillStyle = dark; ctx.fillRect(-s * 0.07, -s * 0.1, s * 0.14, s * 0.95);
    ctx.fillStyle = c; rr(ctx, -s * 0.78, -s * 0.92, s * 1.56, s * 0.92, s * 0.16); ctx.fill(); ctx.stroke();
    symbol(ctx, p.symbol, -s * 0.38, -s * 0.46, s * 0.3, dark);
    ctx.fillStyle = dark;
    ctx.fillRect(s * 0.02, -s * 0.66, s * 0.58, s * 0.13);
    ctx.fillRect(s * 0.02, -s * 0.42, s * 0.42, s * 0.13);
  } else if (p.type === "cat") {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, s * 0.28, s * 0.62, s * 0.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, -s * 0.34, s * 0.46, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    for (const e of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(e * s * 0.4, -s * 0.62); ctx.lineTo(e * s * 0.52, -s * 1.02); ctx.lineTo(e * s * 0.08, -s * 0.74);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.2; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(s * 0.55, s * 0.55); ctx.quadraticCurveTo(s * 1.05, s * 0.5, s * 0.92, -s * 0.15); ctx.stroke();
    ctx.fillStyle = dark;
    ctx.beginPath(); ctx.arc(-s * 0.17, -s * 0.4, s * 0.07, 0, Math.PI * 2); ctx.arc(s * 0.17, -s * 0.4, s * 0.07, 0, Math.PI * 2); ctx.fill();
    symbol(ctx, p.symbol, 0, s * 0.34, s * 0.24, dark);
  } else if (p.type === "clock") {
    ctx.fillStyle = "#fff8e6"; ctx.beginPath(); ctx.arc(0, 0, s * 0.72, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.2; ctx.stroke();
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.11; ctx.lineCap = "round";
    const a1 = p.symbol * 1.7 - 1.2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a1) * s * 0.42, Math.sin(a1) * s * 0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a1 + 2.2) * s * 0.58, Math.sin(a1 + 2.2) * s * 0.58); ctx.stroke();
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, s * 0.11, 0, Math.PI * 2); ctx.fill();
  } else if (p.type === "plant") {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.moveTo(-s * 0.5, s * 0.18); ctx.lineTo(s * 0.5, s * 0.18); ctx.lineTo(s * 0.36, s * 0.88); ctx.lineTo(-s * 0.36, s * 0.88); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "#34d399"; ctx.lineWidth = s * 0.13; ctx.lineCap = "round";
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      ctx.beginPath(); ctx.moveTo(0, s * 0.2);
      ctx.quadraticCurveTo(Math.sin(a) * s * 0.7, -s * 0.35, Math.sin(a) * s * 0.95, -s * (0.78 - Math.abs(a) * 0.25));
      ctx.stroke();
      ctx.fillStyle = "#6ee7b7";
      ctx.beginPath(); ctx.ellipse(Math.sin(a) * s * 0.95, -s * (0.78 - Math.abs(a) * 0.25), s * 0.2, s * 0.11, a, 0, Math.PI * 2); ctx.fill();
    }
    symbol(ctx, p.symbol, 0, s * 0.52, s * 0.22, dark);
  } else if (p.type === "balloon") {
    ctx.strokeStyle = "rgba(255,255,255,.75)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, s * 0.62); ctx.quadraticCurveTo(s * 0.25, s * 1.0, 0, s * 1.3); ctx.stroke();
    const g = ctx.createRadialGradient(-s * 0.22, -s * 0.3, 2, 0, 0, s * 0.85);
    g.addColorStop(0, "#ffffff"); g.addColorStop(0.35, c); g.addColorStop(1, "rgba(0,0,0,.25)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, -s * 0.08, s * 0.6, s * 0.72, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    symbol(ctx, p.symbol, 0, -s * 0.08, s * 0.3, "rgba(20,10,50,.7)");
  } else if (p.type === "crate") {
    ctx.fillStyle = c; rr(ctx, -s * 0.68, -s * 0.55, s * 1.36, s * 1.25, s * 0.1); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(60,30,0,.5)"; ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(-s * 0.68, -s * 0.12); ctx.lineTo(s * 0.68, -s * 0.12);
    ctx.moveTo(-s * 0.68, s * 0.3); ctx.lineTo(s * 0.68, s * 0.3);
    ctx.moveTo(-s * 0.68, -s * 0.55); ctx.lineTo(s * 0.68, s * 0.7);
    ctx.moveTo(s * 0.68, -s * 0.55); ctx.lineTo(-s * 0.68, s * 0.7); ctx.stroke();
    symbol(ctx, p.symbol, 0, s * 0.08, s * 0.26, dark);
  } else if (p.type === "umbrella") {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.arc(0, s * 0.05, s * 0.92, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.65)"; ctx.lineWidth = s * 0.07;
    for (const k of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.quadraticCurveTo(k * s, -s * 0.3, k * s * 1.55, s * 0.05); ctx.stroke(); }
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(0, -s * 0.85); ctx.lineTo(0, s * 0.78); ctx.quadraticCurveTo(0, s * 1.02, s * 0.3, s * 0.95); ctx.stroke();
    symbol(ctx, p.symbol, 0, -s * 0.38, s * 0.24, dark);
  } else if (p.type === "bottle") {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-s * 0.16, -s * 0.95); ctx.lineTo(s * 0.16, -s * 0.95); ctx.lineTo(s * 0.16, -s * 0.45);
    ctx.quadraticCurveTo(s * 0.52, -s * 0.2, s * 0.52, s * 0.25); ctx.lineTo(s * 0.52, s * 0.82);
    ctx.quadraticCurveTo(s * 0.52, s * 0.95, s * 0.38, s * 0.95); ctx.lineTo(-s * 0.38, s * 0.95);
    ctx.quadraticCurveTo(-s * 0.52, s * 0.95, -s * 0.52, s * 0.82); ctx.lineTo(-s * 0.52, s * 0.25);
    ctx.quadraticCurveTo(-s * 0.52, -s * 0.2, -s * 0.16, -s * 0.45); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,248,220,.92)"; rr(ctx, -s * 0.38, s * 0.05, s * 0.76, s * 0.62, s * 0.08); ctx.fill();
    symbol(ctx, p.symbol, 0, s * 0.36, s * 0.24, dark);
    ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.fillRect(-s * 0.4, -s * 0.1, s * 0.13, s * 0.85);
  } else if (p.type === "flag") {
    ctx.strokeStyle = dark; ctx.lineWidth = s * 0.11; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * 0.55, -s * 1.0); ctx.lineTo(-s * 0.55, s * 1.0); ctx.stroke();
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, -s * 1.0);
    ctx.quadraticCurveTo(s * 0.15, -s * 1.18, s * 0.85, -s * 0.82);
    ctx.quadraticCurveTo(s * 0.15, -s * 0.5, -s * 0.55, -s * 0.34);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    symbol(ctx, p.symbol, s * 0.08, -s * 0.72, s * 0.24, dark);
  } else if (p.type === "bird") {
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.68, s * 0.48, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(s * 0.52, -s * 0.34, s * 0.34, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.moveTo(s * 0.82, -s * 0.38); ctx.lineTo(s * 1.18, -s * 0.24); ctx.lineTo(s * 0.8, -s * 0.14); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.5)";
    ctx.beginPath(); ctx.ellipse(-s * 0.08, s * 0.08, s * 0.42, s * 0.24, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(s * 0.6, -s * 0.42, s * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(-s * 0.1, s * 0.56); ctx.lineTo(-s * 0.1, s * 0.88); ctx.moveTo(s * 0.25, s * 0.52); ctx.lineTo(s * 0.25, s * 0.88); ctx.stroke();
    symbol(ctx, p.symbol, -s * 0.12, s * 0.1, s * 0.2, dark);
  } else { // teapot
    ctx.fillStyle = c;
    ctx.beginPath(); ctx.ellipse(0, s * 0.22, s * 0.72, s * 0.56, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-s * 0.62, s * 0.05); ctx.quadraticCurveTo(-s * 1.12, -s * 0.25, -s * 1.02, s * 0.3);
    ctx.quadraticCurveTo(-s * 0.82, s * 0.42, -s * 0.6, s * 0.42); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = c; ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.arc(s * 0.72, s * 0.18, s * 0.34, -1.2, 1.25); ctx.stroke();
    ctx.fillStyle = dark; ctx.beginPath(); ctx.arc(0, -s * 0.42, s * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(-s * 0.34, -s * 0.36, s * 0.68, s * 0.12);
    symbol(ctx, p.symbol, 0, s * 0.24, s * 0.26, dark);
  }
  if (p.stripes) {
    ctx.strokeStyle = "rgba(255,255,255,.92)"; ctx.lineWidth = s * 0.16; ctx.lineCap = "round";
    for (const k of [-0.42, 0, 0.42]) {
      ctx.beginPath(); ctx.moveTo(-s * 0.62, k * s + s * 0.3); ctx.lineTo(s * 0.62, k * s - s * 0.3); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBackdrop(ctx, zone, x, y, w, h, t) {
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, zone.sky[0]); g.addColorStop(0.55, zone.sky[1]); g.addColorStop(1, zone.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  const rnd = mulberry32(zone.seed * 7 + 13);
  ctx.fillStyle = "rgba(255,255,255,.85)";
  for (let i = 0; i < 46; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * h * 0.42, sr = 0.8 + rnd() * 1.9;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon with a halo, top corner of every panel.
  const mx = x + w * 0.88, my = y + h * 0.13;
  const halo = ctx.createRadialGradient(mx, my, 4, mx, my, 74);
  halo.addColorStop(0, "rgba(255,246,200,.75)"); halo.addColorStop(1, "rgba(255,246,200,0)");
  ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(mx, my, 74, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#fff6cf"; ctx.beginPath(); ctx.arc(mx, my, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = zone.sky[1]; ctx.beginPath(); ctx.arc(mx + 13, my - 7, 23, 0, Math.PI * 2); ctx.fill();
  // Far rooftops, then nearer stalls with striped awnings.
  ctx.fillStyle = zone.far;
  const r2 = mulberry32(zone.seed * 3 + 5);
  let bx = x - 10;
  while (bx < x + w) {
    const bw = 52 + r2() * 66, bh = h * (0.34 + r2() * 0.24);
    ctx.fillRect(bx, y + h * 0.62 - bh, bw, bh);
    ctx.beginPath();
    ctx.moveTo(bx - 4, y + h * 0.62 - bh); ctx.lineTo(bx + bw / 2, y + h * 0.62 - bh - 22 - r2() * 16);
    ctx.lineTo(bx + bw + 4, y + h * 0.62 - bh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "rgba(255,214,120,.9)";
    for (let wy = 0; wy < 3; wy++) for (let wx = 0; wx < 3; wx++) {
      if (r2() > 0.45) ctx.fillRect(bx + 8 + wx * (bw / 3.4), y + h * 0.62 - bh + 14 + wy * 30, 9, 13);
    }
    ctx.fillStyle = zone.far;
    bx += bw + 6;
  }
  ctx.fillStyle = zone.mid; ctx.fillRect(x, y + h * 0.62, w, h * 0.1);
  for (let i = 0; i < 4; i++) {
    const sx = x + 14 + i * (w / 4), sw = w / 4 - 26;
    ctx.fillStyle = zone.stall; ctx.fillRect(sx, y + h * 0.68, sw, h * 0.2);
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = zone.awning[k % 2];
      ctx.beginPath();
      ctx.moveTo(sx - 6 + (k * (sw + 12)) / 6, y + h * 0.68);
      ctx.lineTo(sx - 6 + ((k + 1) * (sw + 12)) / 6, y + h * 0.68);
      ctx.lineTo(sx + 2 + ((k + 1) * (sw + 12)) / 6, y + h * 0.6);
      ctx.lineTo(sx + 2 + (k * (sw + 12)) / 6, y + h * 0.6);
      ctx.closePath(); ctx.fill();
    }
    // Stall fronts earn their keep: bunting, jar shelves and a counter lip,
    // identical in both panels so only the eight lies ever disagree.
    const frontY = y + h * 0.68, frontH = h * 0.2;
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx + 4, frontY + 8);
    ctx.quadraticCurveTo(sx + sw / 2, frontY + 30, sx + sw - 4, frontY + 8); ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const bx2 = sx + 12 + k * ((sw - 24) / 4);
      const by2 = frontY + 12 + Math.sin((k / 4) * Math.PI) * 12;
      ctx.fillStyle = k % 2 ? zone.accent : zone.accent2;
      ctx.beginPath();
      ctx.moveTo(bx2 - 8, by2); ctx.lineTo(bx2 + 8, by2); ctx.lineTo(bx2, by2 + 15);
      ctx.closePath(); ctx.fill();
    }
    for (let shelf = 0; shelf < 2; shelf++) {
      const shelfY = frontY + frontH * (0.48 + shelf * 0.3);
      ctx.fillStyle = "rgba(0,0,24,.45)"; ctx.fillRect(sx + 8, shelfY + 16, sw - 16, 5);
      for (let jar = 0; jar < 4; jar++) {
        const jx = sx + 18 + jar * ((sw - 36) / 3);
        ctx.fillStyle = ["#ffd166", "#2dd4bf", "#f0abfc", "#fda4af"][(jar + i + shelf) % 4];
        ctx.globalAlpha = 0.82;
        rr(ctx, jx - 8, shelfY - 4, 16, 20, 5); ctx.fill();
        ctx.globalAlpha = 1;
        ctx.fillStyle = "rgba(10,10,38,.7)"; ctx.fillRect(jx - 6, shelfY - 9, 12, 5);
      }
    }
    ctx.fillStyle = "rgba(255,247,223,.28)"; ctx.fillRect(sx, frontY, sw, 4);
  }
  ctx.fillStyle = zone.ground; ctx.fillRect(x, y + h * 0.88, w, h * 0.12);
  ctx.strokeStyle = "rgba(255,255,255,.16)"; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath(); ctx.ellipse(x + (i + 0.5) * (w / 7), y + h * 0.945, w / 16, 9, 0, 0, Math.PI * 2); ctx.stroke();
  }
  // String lights sagging across the top, gently breathing.
  for (const [yy, sag] of [[0.045, 34], [0.11, 26]]) {
    ctx.strokeStyle = "rgba(20,14,50,.65)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x, y + h * yy);
    ctx.quadraticCurveTo(x + w / 2, y + h * yy + sag, x + w, y + h * yy); ctx.stroke();
    for (let i = 1; i < 14; i++) {
      const u = i / 14;
      const lx = x + w * u;
      const ly = y + h * yy + 2 * sag * u * (1 - u) + 7;
      const tw = 0.75 + 0.25 * Math.sin(t * 2.4 + i * 1.7);
      ctx.fillStyle = i % 3 ? zone.accent : zone.accent2;
      ctx.globalAlpha = tw;
      ctx.beginPath(); ctx.arc(lx, ly, 4.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawPanel(ctx, state, side) {
  const zone = state.zone;
  const x = side === "left" ? PANEL.leftX : PANEL.rightX;
  const y = PANEL.y, w = PANEL.w, h = PANEL.h;
  ctx.save();
  rr(ctx, x, y, w, h, 22); ctx.clip();
  drawBackdrop(ctx, zone, x, y, w, h, state.t);
  for (const prop of state.scene.props) {
    const lie = side === "right" ? lieFor(state.scene.diffs, prop.id) : null;
    const shown = liedProp(prop, lie);
    const px = x + prop.x * w;
    const py = y + prop.y * h + Math.sin(state.t * 1.6 + prop.id * 1.31) * 2.2;
    ctx.fillStyle = "rgba(0,0,20,.28)";
    ctx.beginPath(); ctx.ellipse(px, py + 34 * prop.scale, 30 * prop.scale, 8, 0, 0, Math.PI * 2); ctx.fill();
    drawProp(ctx, shown, px, py, 30);
  }
  // Found rings burn on both pictures at once.
  for (const d of state.scene.diffs) {
    if (!state.found.has(d.propId)) continue;
    const px = x + d.x * w, py = y + d.y * h;
    const pulse = 1 + Math.sin(state.t * 5) * 0.05;
    ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 5;
    ctx.shadowColor = "#4ade80"; ctx.shadowBlur = 16;
    ctx.beginPath(); ctx.arc(px, py, 40 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.fillStyle = "#22c55e";
    ctx.beginPath(); ctx.arc(px + 30, py - 30, 14, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#052e12"; ctx.lineWidth = 4; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(px + 23, py - 30); ctx.lineTo(px + 28, py - 24); ctx.lineTo(px + 38, py - 37); ctx.stroke();
  }
  if (state.hintUntil > state.t && state.hintProp !== null) {
    const d = state.scene.diffs.find((k) => k.propId === state.hintProp);
    if (d) {
      const px = x + d.x * w, py = y + d.y * h;
      const left = Math.max(0, state.hintUntil - state.t);
      ctx.strokeStyle = "#fde047"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(px, py, 26 + left * 34, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  for (const m of state.marks) {
    if (m.side !== side) continue;
    const age = state.t - m.at;
    if (age > 0.9) continue;
    ctx.globalAlpha = 1 - age / 0.9;
    ctx.strokeStyle = m.good ? "#4ade80" : "#fb7185"; ctx.lineWidth = 6; ctx.lineCap = "round";
    const r = 16 + age * 26;
    if (m.good) { ctx.beginPath(); ctx.arc(m.x, m.y, r, 0, Math.PI * 2); ctx.stroke(); }
    else {
      ctx.beginPath();
      ctx.moveTo(m.x - r * 0.7, m.y - r * 0.7); ctx.lineTo(m.x + r * 0.7, m.y + r * 0.7);
      ctx.moveTo(m.x + r * 0.7, m.y - r * 0.7); ctx.lineTo(m.x - r * 0.7, m.y + r * 0.7);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.strokeStyle = zone.accent; ctx.lineWidth = 4;
  rr(ctx, x, y, w, h, 22); ctx.stroke();
  ctx.fillStyle = "rgba(8,8,34,.82)";
  rr(ctx, x + 14, y + 12, side === "left" ? 118 : 132, 34, 17); ctx.fill();
  ctx.fillStyle = zone.ink; ctx.font = "800 19px 'Trebuchet MS', sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(side === "left" ? "ORIGINAL" : "8 LIES →", x + (side === "left" ? 73 : 80), y + 30);
}

function pill(ctx, x, y, w, label, value, color) {
  ctx.fillStyle = "rgba(10,10,40,.78)";
  rr(ctx, x, y, w, 58, 16); ctx.fill();
  ctx.strokeStyle = color; ctx.lineWidth = 2.5; rr(ctx, x, y, w, 58, 16); ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(255,247,223,.72)"; ctx.font = "700 13px 'Trebuchet MS', sans-serif";
  ctx.fillText(label, x + w / 2, y + 16);
  ctx.fillStyle = "#fff7df"; ctx.font = "900 27px 'Trebuchet MS', sans-serif";
  ctx.fillText(value, x + w / 2, y + 41);
}

export function drawHud(ctx, state) {
  const zone = state.zone;
  const remain = state.scene.diffs.length - state.found.size;
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#fff7df";
  ctx.font = "900 40px 'Trebuchet MS', sans-serif";
  ctx.shadowColor = "rgba(255,150,80,.65)"; ctx.shadowBlur = 18;
  ctx.fillText("64 LIES IN THE LANTERN CITY", 28, 36);
  ctx.shadowBlur = 0;
  ctx.font = "800 19px 'Trebuchet MS', sans-serif";
  ctx.fillStyle = zone.accent;
  ctx.fillText(`${zoneLabel(state.zoneIndex)} — ${zone.tag} · 8 zones × 8 differences`, 30, 74);
  pill(ctx, 852, 14, 128, "FOUND", `${state.found.size} / 8`, "#4ade80");
  pill(ctx, 992, 14, 128, "REMAINING", `${remain}`, remain <= 2 ? "#fb7185" : "#fde047");
  pill(ctx, 1132, 14, 120, "SCORE", `${state.score}`, zone.accent2);
  // Timer bar: the pressure you can feel in the frame.
  const frac = Math.max(0, state.timeLeft / zone.seconds);
  ctx.fillStyle = "rgba(255,255,255,.16)"; rr(ctx, 28, 96, 1224, 16, 8); ctx.fill();
  const grad = ctx.createLinearGradient(28, 0, 1252, 0);
  grad.addColorStop(0, frac < 0.22 ? "#fb7185" : "#2dd4bf");
  grad.addColorStop(1, frac < 0.22 ? "#ef4444" : "#fde047");
  ctx.fillStyle = grad;
  if (frac > 0.005) { rr(ctx, 28, 96, 1224 * frac, 16, 8); ctx.fill(); }
  const mm = Math.floor(Math.max(0, state.timeLeft) / 60);
  const ss = String(Math.floor(Math.max(0, state.timeLeft) % 60)).padStart(2, "0");
  ctx.fillStyle = "rgba(8,8,34,.88)"; rr(ctx, 392, 93, 496, 22, 11); ctx.fill();
  ctx.strokeStyle = "rgba(255,247,223,.5)"; ctx.lineWidth = 1.5; rr(ctx, 392, 93, 496, 22, 11); ctx.stroke();
  ctx.fillStyle = "#fff7df"; ctx.font = "900 14px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
  ctx.fillText(`⏱ ${mm}:${ss}   ·   COMBO ×${state.combo}   ·   HINTS ${"●".repeat(state.hints)}${"○".repeat(Math.max(0, 3 - state.hints))} (H)   ·   WRONG −5s`, 640, 104);
  // Footer strip: zone progress dots + controls, always readable.
  ctx.fillStyle = "rgba(8,8,34,.8)"; rr(ctx, 28, 656, 1224, 50, 16); ctx.fill();
  ctx.textAlign = "left"; ctx.fillStyle = "#fff7df"; ctx.font = "800 19px 'Trebuchet MS', sans-serif";
  ctx.fillText(state.message, 48, 682);
  for (let i = 0; i < 8; i++) {
    const cx = 1010 + i * 30, cy = 681;
    ctx.fillStyle = state.cleared.has(i) ? "#4ade80" : i === state.zoneIndex ? zone.accent : "rgba(255,255,255,.28)";
    ctx.beginPath(); ctx.arc(cx, cy, i === state.zoneIndex ? 11 : 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#0b0b2e"; ctx.font = "900 12px 'Trebuchet MS', sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`${i + 1}`, cx, cy + 0.5);
  }
}

export function drawOverlay(ctx, state) {
  if (!state.overlay) return;
  ctx.fillStyle = "rgba(5,5,26,.62)"; ctx.fillRect(0, 0, W, H);
  const w = 640, h = 330, x = (W - w) / 2, y = (H - h) / 2;
  ctx.fillStyle = "rgba(14,12,52,.96)"; rr(ctx, x, y, w, h, 28); ctx.fill();
  ctx.strokeStyle = state.zone.accent; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 28); ctx.stroke();
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillStyle = "#fde047"; ctx.font = "900 52px 'Trebuchet MS', sans-serif";
  ctx.fillText(state.overlay.title, W / 2, y + 74);
  for (let i = 0; i < state.overlay.stars; i++) {
    star(ctx, W / 2 - 52 + i * 52, y + 122, 20, "#fde047");
  }
  ctx.fillStyle = "#fff7df"; ctx.font = "700 25px 'Trebuchet MS', sans-serif";
  state.overlay.lines.forEach((line, i) => ctx.fillText(line, W / 2, y + 168 + i * 38));
  ctx.fillStyle = state.zone.accent2; ctx.font = "900 24px 'Trebuchet MS', sans-serif";
  ctx.fillText(state.overlay.action, W / 2, y + h - 42);
}
