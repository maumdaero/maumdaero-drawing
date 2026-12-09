/* maumdaero 드로잉 - 직접 그리기 보드
 * 레이어: guide(종이+가이드) / user(내 그림) / live(그리는 중인 선) / fx(생동감 효과)
 */
(function () {
  const W = 800, H = 800;
  const TOOLS = {
    pencil: { alpha: 0.85, w: (s) => Math.max(1.2, s * 0.45) },
    pen: { alpha: 1, w: (s) => s },
    brush: { alpha: 0.55, w: (s) => s * 2.4, blur: true },
    crayon: { alpha: 0.92, w: (s) => s * 1.7, tex: true },
    eraser: { alpha: 1, w: (s) => s * 2.6 },
  };

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const hex2rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const frame = () => new Promise((r) => requestAnimationFrame(r));

  class MDDraw {
    constructor(els) {
      Object.assign(this, els);
      this.g = this.guide.getContext('2d');
      this.u = this.user.getContext('2d', { willReadFrequently: true });
      this.l = this.live.getContext('2d');
      this.f = this.fx.getContext('2d');
      this.tool = 'pen'; this.color = '#2d2a32'; this.size = 6;
      this.obj = null; this.stage = null; this.guideOpacity = 0.35; this.assist = true;
      this.undoStack = []; this.redoStack = []; this.actions = []; this.redoActions = [];
      this.cur = null; this.magic = false; this.busy = false; this.dirty = false;
      this.lineart = document.createElement('canvas'); this.lineart.width = W; this.lineart.height = H;
      this.comp = document.createElement('canvas'); this.comp.width = W; this.comp.height = H;
      this.confetti = [];
      this.onChange = null;
      this._bind();
    }

    /* --------------------------- 설정 --------------------------- */
    load(obj) {
      this.obj = obj;
      this.stage = obj ? 'sketch' : null;
      this.clearAll(true);
      if (obj) MDEngine.render(this.lineart.getContext('2d'), obj, 1e9, { scale: 2, lineart: true });
      this.renderGuide();
    }
    setStage(stage) { this.stage = stage; this.renderGuide(); }
    setGuideOpacity(v) { this.guideOpacity = v; this.renderGuide(); }
    renderGuide() {
      const g = this.g;
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.fillStyle = '#fffdf8'; g.fillRect(0, 0, W, H);
      // 은은한 모눈
      g.strokeStyle = 'rgba(120,140,200,.07)'; g.lineWidth = 1;
      for (let i = 40; i < W; i += 40) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); }
      if (!this.obj || !this.stage || this.guideOpacity <= 0) return;
      const m = MDEngine.build(this.obj);
      const off = this.comp;
      const oc = off.getContext('2d');
      oc.setTransform(1, 0, 0, 1, 0, 0);
      oc.clearRect(0, 0, W, H);
      MDEngine.render(oc, this.obj, m.stages[this.stage].end + 0.01, { scale: 2, transparent: true });
      g.globalAlpha = this.guideOpacity;
      g.drawImage(off, 0, 0);
      g.globalAlpha = 1;
    }

    /* --------------------------- 입력 --------------------------- */
    _bind() {
      const el = this.live;
      el.addEventListener('pointerdown', (e) => this._down(e));
      el.addEventListener('pointermove', (e) => this._move(e));
      el.addEventListener('pointerup', (e) => this._up(e));
      el.addEventListener('pointercancel', (e) => this._up(e));
      el.addEventListener('lostpointercapture', (e) => this._up(e));
    }
    _pos(e) {
      const r = this.live.getBoundingClientRect();
      return [((e.clientX - r.left) * W) / r.width, ((e.clientY - r.top) * H) / r.height];
    }
    _down(e) {
      if (this.busy || e.button > 0) return;
      e.preventDefault();
      const p = this._pos(e);
      if (this.tool === 'fill') { this.commit({ tool: 'fill', x: p[0] | 0, y: p[1] | 0, color: this.color, assist: !!(this.assist && this.obj) }); return; }
      if (this.tool === 'stamp') { this.commit({ tool: 'stamp', x: p[0], y: p[1], color: this.color, size: this.size, seed: (Math.random() * 1e9) | 0 }); return; }
      try { this.live.setPointerCapture(e.pointerId); } catch (_) {}
      this._pushUndo();
      this.cur = { tool: this.tool, color: this.color, size: this.size, seed: (Math.random() * 1e9) | 0, pts: [p] };
      this._rng = rng(this.cur.seed);
      this._prep(this.cur);
      this._seg(this.cur, 0, this._target(this.cur));
    }
    _move(e) {
      if (!this.cur) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of evs.length ? evs : [e]) {
        const p = this._pos(ev);
        const last = this.cur.pts[this.cur.pts.length - 1];
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 2) continue;
        this.cur.pts.push(p);
        this._seg(this.cur, this.cur.pts.length - 1, this._target(this.cur));
      }
    }
    _up() {
      if (!this.cur) return;
      const a = this.cur;
      this.cur = null;
      this._finishStroke(a);
      this.actions.push(a); this.redoActions = [];
      this._changed();
    }

    /* --------------------------- 선 그리기 --------------------------- */
    _target(a) { return a.tool === 'eraser' ? this.u : this.l; }
    _prep(a) {
      const t = TOOLS[a.tool];
      const c = this._target(a);
      this.live.style.opacity = a.tool === 'eraser' ? 1 : t.alpha;
      c.save();
      c.lineCap = 'round'; c.lineJoin = 'round';
      c.lineWidth = t.w(a.size);
      c.strokeStyle = c.fillStyle = a.color;
      if (a.tool === 'eraser') c.globalCompositeOperation = 'destination-out';
      if (t.blur) { c.shadowColor = a.color; c.shadowBlur = t.w(a.size) * 0.7; }
    }
    _seg(a, k, c) {
      const P = a.pts, t = TOOLS[a.tool];
      if (k === 0) {
        if (t.tex) this._crayon(c, [P[0], P[0]], a);
        else { c.beginPath(); c.arc(P[0][0], P[0][1], c.lineWidth / 2, 0, Math.PI * 2); c.fill(); }
        return;
      }
      const from = k === 1 ? P[0] : mid(P[k - 2], P[k - 1]);
      const ctrl = P[k - 1];
      const to = mid(P[k - 1], P[k]);
      if (t.tex) { this._crayon(c, this._quadPts(from, ctrl, to), a); return; }
      c.beginPath(); c.moveTo(from[0], from[1]); c.quadraticCurveTo(ctrl[0], ctrl[1], to[0], to[1]); c.stroke();
    }
    _segEnd(a, c) {
      const P = a.pts, n = P.length;
      if (n < 2) return;
      const from = mid(P[n - 2], P[n - 1]), to = P[n - 1];
      if (TOOLS[a.tool].tex) { this._crayon(c, [from, to], a); return; }
      c.beginPath(); c.moveTo(from[0], from[1]); c.lineTo(to[0], to[1]); c.stroke();
    }
    _quadPts(a, b, c) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]);
      const n = Math.max(1, Math.ceil(len / 2));
      const out = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, u = 1 - t;
        out.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]);
      }
      return out;
    }
    _crayon(c, pts, a) {
      const r = this._rng, rad = TOOLS.crayon.w(a.size) / 2;
      for (const p of pts) {
        for (let i = 0; i < 6; i++) {
          const ang = r() * Math.PI * 2, d = Math.sqrt(r()) * rad;
          c.globalAlpha = 0.35 + r() * 0.65;
          c.fillRect(p[0] + Math.cos(ang) * d, p[1] + Math.sin(ang) * d, 1.6, 1.6);
        }
      }
      c.globalAlpha = 1;
    }
    _finishStroke(a) {
      const c = this._target(a);
      this._segEnd(a, c);
      c.restore();
      if (a.tool !== 'eraser') {
        this.u.save();
        this.u.globalAlpha = TOOLS[a.tool].alpha;
        this.u.drawImage(this.live, 0, 0);
        this.u.restore();
        this.l.clearRect(0, 0, W, H);
      }
      this.live.style.opacity = 1;
    }
    _strokeInstant(a) {
      this._rng = rng(a.seed);
      this._prep(a);
      const c = this._target(a);
      for (let k = 0; k < a.pts.length; k++) this._seg(a, k, c);
      this._finishStroke(a);
    }

    /* --------------------------- 동작 실행 --------------------------- */
    commit(a) {
      this._pushUndo();
      this.apply(a);
      this.actions.push(a); this.redoActions = [];
      this._changed();
    }
    apply(a) {
      if (a.tool === 'fill') this._flood(a);
      else if (a.tool === 'stamp') this._stamp(a);
      else if (a.tool === 'clear') this.u.clearRect(0, 0, W, H);
      else this._strokeInstant(a);
    }
    _stamp(a) {
      const c = this.u, r = rng(a.seed), s = 10 + a.size * 2.2;
      c.save();
      c.fillStyle = a.color; c.shadowColor = a.color; c.shadowBlur = 10;
      MDEngine.spark(c, a.x, a.y, s);
      for (let i = 0; i < 3; i++) {
        const ang = r() * Math.PI * 2, d = s * (1.1 + r() * 0.8);
        MDEngine.spark(c, a.x + Math.cos(ang) * d, a.y + Math.sin(ang) * d, s * (0.25 + r() * 0.3));
      }
      c.restore();
    }
    _flood(a) {
      const cc = this.comp.getContext('2d', { willReadFrequently: true });
      cc.setTransform(1, 0, 0, 1, 0, 0);
      cc.globalAlpha = 1;
      cc.fillStyle = '#ffffff'; cc.fillRect(0, 0, W, H);
      if (a.assist && this.obj) cc.drawImage(this.lineart, 0, 0);
      cc.drawImage(this.user, 0, 0);
      const src = cc.getImageData(0, 0, W, H).data;
      const x0 = Math.max(0, Math.min(W - 1, a.x)), y0 = Math.max(0, Math.min(H - 1, a.y));
      const si = (y0 * W + x0) * 4;
      const sr = src[si], sg = src[si + 1], sb = src[si + 2];
      const tol = 60;
      const match = (i) => { const j = i * 4; return Math.abs(src[j] - sr) + Math.abs(src[j + 1] - sg) + Math.abs(src[j + 2] - sb) <= tol; };
      const mask = new Uint8Array(W * H);
      const stack = [y0 * W + x0];
      while (stack.length) {
        let i = stack.pop();
        const y = (i / W) | 0;
        let x = i - y * W;
        while (x > 0 && !mask[i - 1] && match(i - 1)) { x--; i--; }
        let up = false, down = false;
        while (x < W && !mask[i] && match(i)) {
          mask[i] = 1;
          if (y > 0) { const n = i - W; if (!mask[n] && match(n)) { if (!up) { stack.push(n); up = true; } } else up = false; }
          if (y < H - 1) { const n = i + W; if (!mask[n] && match(n)) { if (!down) { stack.push(n); down = true; } } else down = false; }
          x++; i++;
        }
      }
      const [r, g, b] = hex2rgb(a.color);
      const img = this.u.getImageData(0, 0, W, H);
      const d = img.data;
      for (let pass = 0; pass < 2; pass++) {
        // 1px 확장해서 선 가장자리 틈을 메움
        const grow = pass === 0 ? null : new Uint8Array(mask);
        for (let i = 0; i < W * H; i++) {
          let on = mask[i];
          if (pass === 1 && !on) {
            const x = i % W;
            on = (x > 0 && grow[i - 1]) || (x < W - 1 && grow[i + 1]) || (i >= W && grow[i - W]) || (i < W * H - W && grow[i + W]);
            if (!on) continue;
            // 진한 선 위는 덮지 않음
            const j = i * 4;
            if (src[j] + src[j + 1] + src[j + 2] < 200) continue;
          } else if (pass === 0 && !on) continue;
          if (pass === 1 && mask[i]) continue;
          const j = i * 4;
          d[j] = r; d[j + 1] = g; d[j + 2] = b; d[j + 3] = 255;
        }
      }
      this.u.putImageData(img, 0, 0);
    }

    /* --------------------------- 되돌리기 --------------------------- */
    _pushUndo() {
      this.undoStack.push(this.u.getImageData(0, 0, W, H));
      if (this.undoStack.length > 25) this.undoStack.shift();
      this.redoStack = [];
    }
    undo() {
      if (this.busy || !this.undoStack.length) return;
      this.redoStack.push(this.u.getImageData(0, 0, W, H));
      this.u.putImageData(this.undoStack.pop(), 0, 0);
      if (this.actions.length) this.redoActions.push(this.actions.pop());
      this._changed();
    }
    redo() {
      if (this.busy || !this.redoStack.length) return;
      this.undoStack.push(this.u.getImageData(0, 0, W, H));
      this.u.putImageData(this.redoStack.pop(), 0, 0);
      if (this.redoActions.length) this.actions.push(this.redoActions.pop());
      this._changed();
    }
    clear() { if (!this.busy) this.commit({ tool: 'clear' }); }
    clearAll(silent) {
      this.u.clearRect(0, 0, W, H); this.l.clearRect(0, 0, W, H);
      this.undoStack = []; this.redoStack = []; this.actions = []; this.redoActions = [];
      this.dirty = false;
      if (!silent) this._changed();
    }
    _changed() { this.dirty = this.actions.some((a) => a.tool !== 'clear'); if (this.onChange) this.onChange(); }
    isEmpty() { return !this.actions.length || this.actions[this.actions.length - 1].tool === 'clear'; }

    /* --------------------------- 타임랩스 --------------------------- */
    async replay(onProgress) {
      if (this.busy || !this.actions.length) return;
      this.busy = true;
      const snap = this.u.getImageData(0, 0, W, H);
      const list = this.actions.slice();
      try {
        this.u.clearRect(0, 0, W, H);
        await frame();
        for (let n = 0; n < list.length; n++) {
          const a = list[n];
          if (onProgress) onProgress(n / list.length);
          if (a.tool === 'fill' || a.tool === 'stamp' || a.tool === 'clear') {
            this.apply(a);
            for (let i = 0; i < 6; i++) await frame();
            continue;
          }
          this._rng = rng(a.seed);
          this._prep(a);
          const c = this._target(a);
          const step = Math.max(2, Math.ceil(a.pts.length / 40));
          for (let k = 0; k < a.pts.length; k++) {
            this._seg(a, k, c);
            if (k % step === 0) await frame();
          }
          this._finishStroke(a);
        }
        if (onProgress) onProgress(1);
      } catch (err) {
        console.error(err);
        this.u.putImageData(snap, 0, 0);
      }
      this.busy = false;
    }

    /* --------------------------- 생동감 마법 --------------------------- */
    setMagic(on) {
      this.magic = on;
      if (on) {
        this.confetti = [];
        const cols = ['#ff5a8a', '#ffd23f', '#3fb4ff', '#7ed957', '#b07cff', '#ff9124'];
        for (let i = 0; i < 120; i++) {
          this.confetti.push({ x: 400 + (Math.random() - 0.5) * 200, y: 420, vx: (Math.random() - 0.5) * 16, vy: -8 - Math.random() * 14, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length], life: 1 });
        }
        if (!this._magicRaf) {
          let last = performance.now(), t = 0;
          const step = (now) => {
            const dt = Math.min(0.05, (now - last) / 1000); last = now; t += dt;
            this._fxTime = t;
            this.f.setTransform(1, 0, 0, 1, 0, 0);
            this.f.clearRect(0, 0, W, H);
            if (this.magic) { this.f.setTransform(2, 0, 0, 2, 0, 0); MDEngine.drawFx(this.f, this.obj, t, Math.min(1, t * 2)); }
            this._drawConfetti(dt);
            if (this.magic || this.confetti.length) this._magicRaf = requestAnimationFrame(step);
            else { this._magicRaf = null; this.f.setTransform(1, 0, 0, 1, 0, 0); this.f.clearRect(0, 0, W, H); }
          };
          this._magicRaf = requestAnimationFrame(step);
        }
      }
    }
    _drawConfetti(dt) {
      const c = this.f;
      c.save();
      c.setTransform(1, 0, 0, 1, 0, 0);
      this.confetti = this.confetti.filter((p) => p.life > 0);
      for (const p of this.confetti) {
        p.vy += 22 * dt; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.vx *= 0.99; p.life -= dt * 0.45;
        c.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-6, -3, 12, 6); c.restore();
      }
      c.restore();
      // fx 캔버스는 400 좌표계로 그림
    }

    /* --------------------------- 내보내기 --------------------------- */
    exportCanvas(size = W) {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      const x = c.getContext('2d');
      x.fillStyle = '#ffffff'; x.fillRect(0, 0, size, size);
      x.drawImage(this.user, 0, 0, size, size);
      if (this.magic) { x.save(); x.scale(size / 400, size / 400); MDEngine.drawFx(x, this.obj, this._fxTime || 1, 1); x.restore(); }
      return c;
    }
  }

  window.MDDraw = MDDraw;
})();
