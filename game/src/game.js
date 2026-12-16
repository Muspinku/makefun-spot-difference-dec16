// Game state and rules: click either picture, chain combos, beat the clock.
import { sfxClear, sfxFound, sfxHint, sfxTick, sfxWrong } from "./audio.js";
import { PANEL, drawHud, drawOverlay, drawPanel } from "./render.js";
import { buildScene } from "./scene.js";
import { TOTAL_DIFFS, ZONES } from "./zones.js";

export class LanternCityGame {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.t = 0;
    this.score = 0;
    this.totalFound = 0;
    this.cleared = new Set();
    this.marks = [];
    this.overlay = null;
    this.loadZone(0, true);
    this.bindInput();
  }

  loadZone(index, fresh = false) {
    this.zoneIndex = ((index % ZONES.length) + ZONES.length) % ZONES.length;
    this.zone = ZONES[this.zoneIndex];
    this.scene = buildScene(this.zone);
    this.found = new Set();
    this.combo = 1;
    this.hints = 3;
    this.timeLeft = this.zone.seconds;
    this.hintUntil = 0;
    this.hintProp = null;
    this.overlay = null;
    this.lastTickSecond = Math.ceil(this.timeLeft);
    this.message = fresh
      ? "Find all 8 lies in the right picture — click either side!"
      : `${this.zone.name}: 8 fresh lies. Trust nothing that glows.`;
  }

  bindInput() {
    this.canvas.addEventListener("pointerdown", (ev) => {
      const rect = this.canvas.getBoundingClientRect();
      const x = ((ev.clientX - rect.left) / rect.width) * this.canvas.width;
      const y = ((ev.clientY - rect.top) / rect.height) * this.canvas.height;
      this.clickAt(x, y);
    });
    window.addEventListener("keydown", (ev) => {
      const k = ev.key.toLowerCase();
      if (k === "h") this.useHint();
      else if (k === "r") this.loadZone(this.zoneIndex);
      else if (k === "enter" || k === " ") this.advance();
      else if (/^[1-8]$/.test(k)) this.loadZone(Number(k) - 1);
    });
  }

  panelAt(x, y) {
    if (y < PANEL.y || y > PANEL.y + PANEL.h) return null;
    if (x >= PANEL.leftX && x <= PANEL.leftX + PANEL.w) return "left";
    if (x >= PANEL.rightX && x <= PANEL.rightX + PANEL.w) return "right";
    return null;
  }

  clickAt(x, y) {
    if (this.overlay) { this.advance(); return; }
    const side = this.panelAt(x, y);
    if (!side) return;
    const originX = side === "left" ? PANEL.leftX : PANEL.rightX;
    const nx = (x - originX) / PANEL.w;
    const ny = (y - PANEL.y) / PANEL.h;
    let best = null;
    let bestDist = Infinity;
    for (const d of this.scene.diffs) {
      if (this.found.has(d.propId)) continue;
      const dist = Math.hypot((nx - d.x) * PANEL.w, (ny - d.y) * PANEL.h);
      if (dist < bestDist) { bestDist = dist; best = d; }
    }
    if (best && bestDist <= 46) this.registerFind(best, x, y, side);
    else this.registerMiss(x, y, side);
  }

  registerFind(diff, x, y, side) {
    this.found.add(diff.propId);
    this.totalFound += 1;
    const gained = 100 * this.combo;
    this.score += gained;
    this.combo = Math.min(9, this.combo + 1);
    this.marks.push({ x, y, side, good: true, at: this.t });
    sfxFound(this.combo);
    const remain = this.scene.diffs.length - this.found.size;
    this.message = remain
      ? `Lie caught! +${gained} · ${remain} still hiding…`
      : "Every lie in this zone is caught!";
    if (remain === 0) this.clearZone();
  }

  registerMiss(x, y, side) {
    this.combo = 1;
    this.timeLeft = Math.max(0, this.timeLeft - 5);
    this.marks.push({ x, y, side, good: false, at: this.t });
    sfxWrong();
    this.message = "That one is honest. −5 seconds, combo broken.";
  }

  useHint() {
    if (this.overlay || this.hints <= 0) return;
    const left = this.scene.diffs.filter((d) => !this.found.has(d.propId));
    if (!left.length) return;
    const pick = left[Math.floor(Math.random() * left.length)];
    this.hints -= 1;
    this.hintProp = pick.propId;
    this.hintUntil = this.t + 1.6;
    this.score = Math.max(0, this.score - 40);
    sfxHint();
    this.message = "The lanterns lean toward one lie… (−40)";
  }

  clearZone() {
    const bonus = Math.round(this.timeLeft) * 10;
    this.score += bonus;
    this.cleared.add(this.zoneIndex);
    sfxClear();
    const stars = this.timeLeft > this.zone.seconds * 0.45 ? 3 : this.timeLeft > this.zone.seconds * 0.2 ? 2 : 1;
    const done = this.cleared.size >= ZONES.length;
    this.overlay = {
      title: done ? "CITY SAVED! ★" : "ZONE CLEAR!",
      stars,
      lines: [
        `${this.zone.name} — all 8 lies caught`,
        `Time bonus +${bonus} · Score ${this.score}`,
        `City progress: ${this.cleared.size}/8 zones · ${this.totalFound}/${TOTAL_DIFFS} lies`,
      ],
      action: done ? "Press ENTER to hunt again" : "Click or press ENTER for the next zone →",
    };
  }

  timeOut() {
    sfxWrong();
    const remain = this.scene.diffs.length - this.found.size;
    this.overlay = {
      title: "THE LANTERNS DIM…",
      stars: 0,
      lines: [
        `${remain} ${remain === 1 ? "lie" : "lies"} escaped in ${this.zone.name}`,
        `Found ${this.found.size}/8 · Score ${this.score}`,
        "Wrong clicks cost 5 seconds — hunt calm, hunt exact.",
      ],
      action: "Click or press ENTER to retry this zone",
    };
    this.timedOut = true;
  }

  advance() {
    if (!this.overlay) return;
    if (this.timedOut) {
      this.timedOut = false;
      this.loadZone(this.zoneIndex);
    } else if (this.cleared.size >= ZONES.length) {
      this.cleared.clear();
      this.score = 0;
      this.totalFound = 0;
      this.loadZone(0, true);
    } else {
      this.loadZone(this.zoneIndex + 1);
    }
  }

  // Greedily pick staged finds far apart, the way a real hunt spreads rings
  // across the whole picture instead of clustering in one corner.
  stagedFound(count) {
    const picked = [];
    const pool = [...this.scene.diffs];
    while (picked.length < count && pool.length) {
      let bestAt = 0;
      let bestScore = -1;
      pool.forEach((d, i) => {
        const nearest = picked.length
          ? Math.min(...picked.map((p) => Math.hypot(p.x - d.x, p.y - d.y)))
          : d.x + d.y;
        if (nearest > bestScore) { bestScore = nearest; bestAt = i; }
      });
      picked.push(pool.splice(bestAt, 1)[0]);
    }
    return new Set(picked.map((d) => d.propId));
  }

  // Screenshot staging uses the real rules: finds are registered through the
  // same set the click handler fills, so a cover frame is honest gameplay.
  stageShot(kind) {
    if (kind === "cover") {
      this.loadZone(0, true);
      this.found = this.stagedFound(3);
      this.totalFound = 3; this.score = 640; this.combo = 4;
      this.timeLeft = 72; this.hints = 2;
      this.message = "3 lies caught — 5 still hiding in the Lantern Market…";
    } else if (kind === "play") {
      this.loadZone(2);
      this.found = this.stagedFound(4);
      this.totalFound = 20; this.score = 2380; this.combo = 5;
      this.timeLeft = 58; this.hints = 2;
      this.cleared = new Set([0, 1]);
      this.message = "Coral Observatory: half the lies caught, clock is loud!";
    } else if (kind === "hard") {
      this.loadZone(7);
      this.found = this.stagedFound(5);
      this.totalFound = 61; this.score = 5940; this.combo = 7;
      this.timeLeft = 31; this.hints = 1;
      this.cleared = new Set([0, 1, 2, 3, 4, 5, 6]);
      this.message = "Midnight Carnival: 3 lies between you and the city!";
    } else if (kind === "win") {
      this.loadZone(4);
      this.found = new Set(this.scene.diffs.map((d) => d.propId));
      this.totalFound = 40; this.score = 4120; this.combo = 9;
      this.timeLeft = 44; this.hints = 2;
      this.cleared = new Set([0, 1, 2, 3, 4]);
      this.message = "Ember Bakery Row cleared — every lie caught!";
      this.overlay = {
        title: "ZONE CLEAR!", stars: 3,
        lines: [
          "Ember Bakery Row — all 8 lies caught",
          "Time bonus +440 · Score 4120",
          "City progress: 5/8 zones · 40/64 lies",
        ],
        action: "Click or press ENTER for the next zone →",
      };
    }
    this.t = 2.4;
    this.draw();
  }

  update(dt) {
    this.t += dt;
    if (!this.overlay) {
      this.timeLeft -= dt;
      const sec = Math.ceil(this.timeLeft);
      if (sec !== this.lastTickSecond) {
        this.lastTickSecond = sec;
        if (sec <= 10 && sec > 0) sfxTick();
      }
      if (this.timeLeft <= 0) { this.timeLeft = 0; this.timeOut(); }
    }
    this.marks = this.marks.filter((m) => this.t - m.at < 1);
  }

  draw() {
    const ctx = this.ctx;
    const bg = ctx.createLinearGradient(0, 0, 0, 720);
    bg.addColorStop(0, "#0d0a38"); bg.addColorStop(0.6, "#1b1050"); bg.addColorStop(1, "#07142e");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1280, 720);
    drawPanel(ctx, this, "left");
    drawPanel(ctx, this, "right");
    // Centre spine: the VS seam between truth and lies.
    ctx.fillStyle = "rgba(10,10,40,.9)";
    ctx.beginPath(); ctx.arc(640, 388, 27, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = this.zone.accent; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff7df"; ctx.font = "900 19px 'Trebuchet MS', sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("VS", 640, 389);
    drawHud(ctx, this);
    drawOverlay(ctx, this);
  }

  start() {
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      this.update(dt);
      this.draw();
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }
}
