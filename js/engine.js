/* maumdaero 드로잉 - 그리기 애니메이션 엔진
 * 사물 데이터를 5단계 타임라인으로 변환하고, 시간 t의 장면을 canvas에 그립니다.
 */
(function () {
  const SVGNS = 'http://www.w3.org/2000/svg';
  const FONT = '"Jua", "Gowun Dodum", "Malgun Gothic", sans-serif';
  const STAGES = [
    { key: 'sketch', name: '스케치', icon: '✏️', color: '#8f9ab0', tip: '연필로 아주 연하게! 큰 도형(○ □ △)으로 위치와 크기를 잡아요.' },
    { key: 'outline', name: '윤곽선', icon: '🖊️', color: '#5b5bd6', tip: '스케치를 따라 진한 선으로 바깥 모양을 그려요. 천천히 한 번에!' },
    { key: 'detail', name: '세부 구조', icon: '🔍', color: '#00a3a3', tip: '창문 · 눈 · 무늬처럼 안쪽의 작은 구조를 그려 넣어요.' },
    { key: 'color', name: '색칠', icon: '🎨', color: '#ff8a3d', tip: '넓은 곳부터 색칠해요. 페인트통을 쓰면 선 안쪽만 쉽게 채워져요.' },
    { key: 'finish', name: '완성', icon: '✨', color: '#ff4f9a', tip: '밝은 곳엔 하이라이트, 어두운 곳엔 그림자! 생동감이 살아나요.' },
  ];

  let svg = null;
  function measure(d, withPts) {
    if (!svg) {
      svg = document.createElementNS(SVGNS, 'svg');
      svg.setAttribute('width', '400');
      svg.setAttribute('height', '400');
      svg.style.cssText = 'position:absolute;left:-9999px;top:-9999px;visibility:hidden;pointer-events:none';
      document.body.appendChild(svg);
    }
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    svg.appendChild(p);
    const len = p.getTotalLength();
    const bb = p.getBBox();
    let pts = null;
    if (withPts) {
      pts = [];
      const n = Math.max(2, Math.ceil(len / 6));
      for (let i = 0; i <= n; i++) {
        const q = p.getPointAtLength((len * i) / n);
        pts.push([q.x, q.y]);
      }
    }
    svg.removeChild(p);
    return { len, bbox: { x: bb.x, y: bb.y, w: bb.width, h: bb.height }, pts };
  }

  function segs(d) {
    return d.split(/(?=M)/).filter((s) => s.trim()).map((s) => {
      const m = measure(s, true);
      return { path: new Path2D(s), len: m.len, pts: m.pts };
    });
  }

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const prog = (o, t) => (o.dur ? clamp((t - o.start) / o.dur) : t >= o.start ? 1 : 0);

  function build(obj) {
    if (obj._m) return obj._m;
    const SK = 560, SP = 400;
    const m = { sketch: [], parts: [], finish: [], stages: {} };
    let t = 0.5;

    m.stages.sketch = { start: t };
    for (const d of obj.sketch) for (const s of segs(d)) { s.start = t; s.dur = Math.max(0.15, s.len / SK); t += s.dur; m.sketch.push(s); }
    m.stages.sketch.end = t; t += 0.5;

    m.parts = obj.parts.map((p) => {
      const q = { ...p };
      if (p.text) { q.isText = true; return q; }
      q.path = new Path2D(p.d);
      q.bbox = measure(p.d).bbox;
      q.segs = p.stroke === false ? [] : segs(p.d);
      q.w = p.w || (p.layer === 'outline' ? 3.4 : 2.4);
      return q;
    });

    for (const L of ['outline', 'detail']) {
      m.stages[L] = { start: t };
      for (const q of m.parts) {
        if (q.layer !== L) continue;
        if (q.isText) { q.start = t; q.dur = 0.6; t += 0.6; continue; }
        for (const s of q.segs) { s.start = t; s.dur = Math.max(0.12, s.len / SP); t += s.dur; }
      }
      m.stages[L].end = t; t += 0.5;
    }

    m.stages.color = { start: t };
    let last = t;
    for (const q of m.parts) {
      if (!q.fill || q.isText) continue;
      q.fs = t; q.fd = 0.5; t += 0.3; last = q.fs + q.fd;
    }
    t = Math.max(t, last);
    m.stages.color.end = t; t += 0.4;

    m.stages.finish = { start: t };
    for (const f of obj.finish || []) { m.finish.push({ ...f, path: new Path2D(f.d), start: t, dur: 0.5 }); t += 0.3; }
    t += 0.3;
    m.stages.finish.end = t;
    m.total = t + 2.8;

    m.palette = [...new Set(m.parts.filter((q) => q.fill && !q.isText).map((q) => q.fill))];
    obj._m = m;
    return m;
  }

  function stageIndex(m, t) {
    let idx = 0;
    STAGES.forEach((s, i) => { if (t >= m.stages[s.key].start - 0.25) idx = i; });
    return idx;
  }

  function strokePartial(ctx, s, p) {
    if (p <= 0) return;
    if (p >= 1) { ctx.setLineDash([]); ctx.stroke(s.path); return; }
    ctx.setLineDash([s.len, s.len + 10]);
    ctx.lineDashOffset = s.len * (1 - p);
    ctx.stroke(s.path);
    ctx.setLineDash([]);
  }
  const ptAt = (s, p) => s.pts[Math.round(p * (s.pts.length - 1))];

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawCursor(ctx, x, y, kind, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-Math.PI / 4);
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 3;
    if (kind === 'brush') {
      ctx.fillStyle = '#c98b4a'; ctx.fillRect(22, -3, 46, 6);
      ctx.fillStyle = '#c0c7d1'; ctx.fillRect(12, -4.5, 12, 9);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -6, 13, -5); ctx.lineTo(13, 5); ctx.quadraticCurveTo(4, 6, 0, 0); ctx.fill();
    } else {
      ctx.fillStyle = '#f3cfa0'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(12, -5.5); ctx.lineTo(12, 5.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = color || '#444'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4.5, -2); ctx.lineTo(4.5, 2); ctx.fill();
      ctx.fillStyle = '#ffcc33'; ctx.fillRect(12, -5.5, 40, 11);
      ctx.fillStyle = '#c7ccd4'; ctx.fillRect(52, -5.5, 6, 11);
      ctx.fillStyle = '#ff8fa3'; ctx.fillRect(58, -5.5, 7, 11);
    }
    ctx.restore();
  }

  function drawBadge(ctx, m, t) {
    const i = stageIndex(m, t), s = STAGES[i];
    const done = t >= m.stages.finish.end;
    const label = done ? '✨ 완성!' : `${i + 1}단계 · ${s.name}`;
    ctx.save();
    ctx.font = `17px ${FONT}`;
    const w = ctx.measureText(label).width + 26;
    ctx.fillStyle = 'rgba(255,255,255,.93)';
    rr(ctx, 12, 12, w, 30, 15); ctx.fill();
    ctx.strokeStyle = s.color; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#3a3350'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    ctx.fillText(label, 25, 28);
    ctx.font = `11px ${FONT}`; ctx.textAlign = 'right'; ctx.fillStyle = 'rgba(58,51,80,.45)';
    ctx.fillText('maumdaero 드로잉', 392, 384);
    ctx.fillStyle = 'rgba(0,0,0,.06)'; ctx.fillRect(0, 396, 400, 4);
    ctx.fillStyle = s.color; ctx.fillRect(0, 396, 400 * clamp(t / m.total), 4);
    ctx.restore();
  }

  /* ----------------------------- 생동감 효과 ----------------------------- */
  function spark(c, x, y, s) {
    c.beginPath();
    c.moveTo(x, y - s); c.quadraticCurveTo(x, y, x + s, y); c.quadraticCurveTo(x, y, x, y + s);
    c.quadraticCurveTo(x, y, x - s, y); c.quadraticCurveTo(x, y, x, y - s); c.fill();
  }
  function cloud(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(255,255,255,.92)';
    c.beginPath(); c.arc(0, 0, 16, 0, 7); c.arc(20, -8, 20, 0, 7); c.arc(42, 0, 15, 0, 7); c.fill();
    c.fillRect(0, 0, 42, 15); c.restore();
  }
  const FX = {
    sparkle(c, t, o) {
      const pts = o.sparkles || [[60, 70], [340, 70], [355, 250], [45, 240], [300, 360], [110, 362]];
      const cols = ['#ffd23f', '#ff8fb1', '#7fd3ff'];
      pts.forEach(([x, y], i) => {
        const k = (Math.sin(t * 3 + i * 1.7) + 1) / 2;
        c.save(); c.globalAlpha *= 0.25 + 0.75 * k; c.fillStyle = cols[i % 3];
        c.shadowColor = cols[i % 3]; c.shadowBlur = 8; spark(c, x, y, 4 + k * 7); c.restore();
      });
    },
    smoke(c, t) {
      for (let i = 0; i < 5; i++) {
        const ph = (t * 0.3 + i / 5) % 1;
        const x = 253 + Math.sin(ph * 5 + i) * 8 + ph * 20, y = 112 - ph * 95, r = 7 + ph * 16;
        c.save(); c.globalAlpha *= (1 - ph) * 0.55; c.fillStyle = '#b9bec7';
        c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.restore();
      }
    },
    clouds(c, t) {
      [[0, 70, 1], [230, 118, 0.7]].forEach(([off, y, s]) => cloud(c, ((t * 14 * s + off) % 480) - 60, y, s));
    },
    leaves(c, t) {
      for (let i = 0; i < 7; i++) {
        const ph = (t * 0.12 + i / 7) % 1;
        const x = 110 + i * 30 + Math.sin(ph * 9 + i) * 14, y = 150 + ph * 185;
        c.save(); c.globalAlpha *= Math.min(1, (1 - ph) * 5, ph * 8);
        c.translate(x, y); c.rotate(ph * 10 + i);
        c.fillStyle = i % 2 ? '#7cc96a' : '#f4b942';
        c.beginPath(); c.ellipse(0, 0, 7, 3.5, 0, 0, 7); c.fill(); c.restore();
      }
    },
    waves(c, t) {
      c.save(); c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const y = 222 + i * 15, x = ((t * 25 + i * 90) % 420) - 20;
        c.globalAlpha = 0.85 * Math.sin(((x + 20) / 420) * Math.PI);
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 10, y - 7, x + 20, y); c.quadraticCurveTo(x + 30, y + 7, x + 40, y); c.stroke();
      }
      c.restore();
      c.save(); c.fillStyle = '#fffbe0';
      for (let i = 0; i < 3; i++) { const k = (Math.sin(t * 4 + i * 2) + 1) / 2; c.globalAlpha = k; spark(c, 290 + i * 20, 220 + (i % 2) * 6, 3 + k * 4); }
      c.restore();
    },
    rays(c, t) {
      c.save(); c.translate(200, 200); c.rotate(t * 0.25);
      c.fillStyle = 'rgba(255,190,40,.28)';
      for (let i = 0; i < 12; i++) {
        c.rotate(Math.PI / 6);
        c.beginPath(); c.moveTo(150, -6); c.lineTo(178 + Math.sin(t * 3 + i) * 8, 0); c.lineTo(150, 6); c.fill();
      }
      c.restore();
      c.save(); c.strokeStyle = 'rgba(255,200,50,.35)'; c.lineWidth = 4;
      c.beginPath(); c.arc(200, 200, 84 + Math.sin(t * 2.5) * 4, 0, 7); c.stroke(); c.restore();
    },
    twinkle(c, t, o) {
      const pts = o.twinkles || [[70, 90], [330, 90], [340, 320], [60, 320]];
      pts.forEach(([x, y], i) => {
        const k = (Math.sin(t * 2.6 + i * 2.1) + 1) / 2;
        c.save(); c.globalAlpha *= 0.2 + 0.8 * k; c.fillStyle = o.twinkleColor || '#ffd23f';
        c.shadowColor = o.twinkleColor || '#ffd23f'; c.shadowBlur = 12; spark(c, x, y, 3 + k * 9); c.restore();
      });
    },
    blink(c, t, o) {
      (o.bulbs || []).forEach(([x, y], i) => {
        if ((Math.floor(t * 4) + i) % 2) return;
        const g = c.createRadialGradient(x, y, 0, x, y, 10);
        g.addColorStop(0, 'rgba(255,255,220,1)'); g.addColorStop(0.4, 'rgba(255,230,90,.8)'); g.addColorStop(1, 'rgba(255,200,0,0)');
        c.fillStyle = g; c.beginPath(); c.arc(x, y, 10, 0, 7); c.fill();
      });
    },
    drive(c, t) {
      c.save(); c.lineCap = 'round'; c.lineWidth = 3;
      [200, 225, 250].forEach((y, i) => {
        const ph = (t * 1.6 + i * 0.33) % 1;
        c.strokeStyle = `rgba(90,90,120,${(1 - ph) * 0.7})`;
        const x = 48 - ph * 30;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 26, y); c.stroke();
      });
      for (let i = 0; i < 3; i++) {
        const ph = (t * 0.9 + i / 3) % 1;
        c.fillStyle = `rgba(180,170,160,${(1 - ph) * 0.5})`;
        c.beginPath(); c.arc(84 - ph * 50, 296 - ph * 10, 5 + ph * 10, 0, 7); c.fill();
      }
      c.restore();
    },
    balloons(c, t) {
      const cols = ['#ff5a8a', '#3fb4ff', '#ffd23f'];
      [60, 345, 330].forEach((bx, i) => {
        const ph = (t * 0.07 + i / 3) % 1;
        const x = bx + Math.sin(t * 1.2 + i) * 8, y = 380 - ph * 360;
        c.save(); c.globalAlpha *= Math.min(1, (1 - ph) * 6);
        c.strokeStyle = '#8a8aa0'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, y + 15); c.quadraticCurveTo(x - 5, y + 30, x, y + 44); c.stroke();
        c.fillStyle = cols[i]; c.beginPath(); c.ellipse(x, y, 12, 15, 0, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(x - 4, y - 5, 3, 5, -0.4, 0, 7); c.fill();
        c.restore();
      });
    },
    butterfly(c, t) {
      const cols = ['#ff8fb1', '#b07cff'];
      for (let i = 0; i < 2; i++) {
        const x = 200 + Math.sin(t * 0.6 + i * 3) * 120, y = 130 + Math.sin(t * 1.1 + i) * 40 + i * 60;
        const flap = 0.25 + Math.abs(Math.sin(t * 12 + i)) * 0.75;
        c.save(); c.translate(x, y); c.fillStyle = cols[i];
        c.save(); c.scale(flap, 1);
        c.beginPath(); c.ellipse(-7, -3, 7, 6, 0, 0, 7); c.ellipse(7, -3, 7, 6, 0, 0, 7); c.fill();
        c.beginPath(); c.ellipse(-5, 5, 5, 4, 0, 0, 7); c.ellipse(5, 5, 5, 4, 0, 0, 7); c.fill();
        c.restore();
        c.fillStyle = '#3a3350'; c.fillRect(-1, -7, 2, 15); c.restore();
      }
    },
  };

  function drawFx(ctx, obj, time, alpha = 1) {
    if (alpha <= 0) return;
    const list = (obj && obj.fx) || ['sparkle'];
    const o = (obj && obj.fxData) || {};
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const n of list) if (FX[n]) { ctx.save(); FX[n](ctx, time, o); ctx.restore(); }
    ctx.restore();
  }

  /* ------------------------------ 렌더링 ------------------------------ */
  function render(ctx, obj, t, o = {}) {
    const m = build(obj);
    const S = o.scale || 1;
    ctx.save();
    ctx.setTransform(S, 0, 0, S, 0, 0);
    ctx.globalAlpha = 1;
    if (!o.transparent) { ctx.fillStyle = '#fffdf8'; ctx.fillRect(0, 0, 400, 400); }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    ctx.save();
    if (obj.rotate) { ctx.translate(200, 200); ctx.rotate((obj.rotate * Math.PI) / 180); ctx.translate(-200, -200); }
    let cursor = null;

    // 1) 스케치
    const det = m.stages.detail.end;
    const ska = o.lineart ? 0 : t < det ? 1 : clamp(1 - (t - det) / 1.5);
    if (ska > 0) {
      ctx.save();
      ctx.strokeStyle = '#8f96a3'; ctx.lineWidth = 1.6;
      for (const s of m.sketch) {
        const p = prog(s, t);
        if (p <= 0) continue;
        ctx.globalAlpha = ska * 0.6; strokePartial(ctx, s, p);
        ctx.save(); ctx.translate(1.3, -0.9); ctx.globalAlpha = ska * 0.3; strokePartial(ctx, s, p); ctx.restore();
        if (p < 1) cursor = { pt: ptAt(s, p), kind: 'pencil', color: '#8f96a3' };
      }
      ctx.restore();
    }

    // 2~4) 파트: 색칠 → 선
    for (const q of m.parts) {
      if (q.isText) {
        const p = prog(q, t);
        if (p <= 0) continue;
        ctx.save();
        ctx.font = `${q.size}px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const w = ctx.measureText(q.text).width;
        if (p < 1) { ctx.beginPath(); ctx.rect(q.x - w / 2 - 3, q.y - q.size, (w + 6) * p, q.size * 2); ctx.clip(); }
        ctx.fillStyle = q.fill; ctx.fillText(q.text, q.x, q.y);
        ctx.restore();
        if (p < 1) cursor = { pt: [q.x - w / 2 + w * p, q.y + q.size * 0.3], kind: 'pencil', color: q.fill };
        continue;
      }
      if (q.fill && !o.lineart) {
        const fp = clamp((t - q.fs) / q.fd);
        if (fp > 0) {
          const b = q.bbox;
          ctx.save();
          if (fp < 1) {
            ctx.beginPath(); ctx.rect(b.x - 4, b.y - 4, (b.w + 8) * fp, b.h + 8); ctx.clip();
            ctx.globalAlpha = 0.45 + 0.55 * fp;
            cursor = { pt: [b.x - 4 + (b.w + 8) * fp, b.y + b.h * (0.5 + 0.38 * Math.sin(fp * 22))], kind: 'brush', color: q.fill };
          }
          ctx.fillStyle = q.fill; ctx.fill(q.path);
          ctx.restore();
        }
      }
      if (q.segs.length) {
        ctx.strokeStyle = q.sc || '#2d2a32';
        ctx.lineWidth = q.w;
        for (const s of q.segs) {
          const p = o.lineart ? 1 : prog(s, t);
          if (p <= 0) continue;
          strokePartial(ctx, s, p);
          if (p < 1) cursor = { pt: ptAt(s, p), kind: 'pencil', color: '#2d2a32' };
        }
      }
    }

    // 5) 완성: 그림자 · 하이라이트
    if (!o.lineart) {
      for (const f of m.finish) {
        const p = prog(f, t);
        if (p <= 0) continue;
        ctx.save();
        ctx.globalAlpha = f.alpha * p;
        if (f.stroke) { ctx.strokeStyle = f.stroke; ctx.lineWidth = f.w; ctx.stroke(f.path); }
        else { ctx.fillStyle = f.fill; ctx.fill(f.path); }
        ctx.restore();
        if (p < 1) cursor = { pt: [m.finish.indexOf(f) % 2 ? 300 : 120, 120], kind: 'none' };
      }
    }

    if (o.cursor && cursor && cursor.kind !== 'none') drawCursor(ctx, cursor.pt[0], cursor.pt[1], cursor.kind, cursor.color);
    ctx.restore(); // rotation

    if (o.fxTime != null && !o.lineart) {
      const a = clamp((t - m.stages.finish.end) / 0.8);
      if (a > 0) drawFx(ctx, obj, o.fxTime, a);
    }
    if (o.badge) drawBadge(ctx, m, t);
    ctx.restore();
  }

  window.MDEngine = { STAGES, build, render, drawFx, stageIndex, FONT, spark };
})();
