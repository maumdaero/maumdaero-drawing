/* maumdaero 드로잉 - 사물 그림 데이터 (400 x 400 좌표계)
 * 각 사물은 5단계로 구성됩니다.
 *  sketch : 연한 연필 가이드 도형
 *  parts  : layer 'outline'(윤곽선) / 'detail'(세부 구조) 선 + fill(색칠 단계 색)
 *  finish : 그림자·하이라이트 (완성 단계)
 */
(function () {
  const f = (n) => +n.toFixed(1);
  const pairs = (a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(f(a[i]) + ' ' + f(a[i + 1])); return o; };
  const H = {
    rect: (x, y, w, h) => `M${x} ${y}H${x + w}V${y + h}H${x}Z`,
    rrect: (x, y, w, h, r) => `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`,
    circle: (cx, cy, r) => `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx} ${cy + r}A${r} ${r} 0 1 1 ${cx} ${cy - r}Z`,
    ellipse: (cx, cy, rx, ry) => `M${cx} ${cy - ry}A${rx} ${ry} 0 1 1 ${cx} ${cy + ry}A${rx} ${ry} 0 1 1 ${cx} ${cy - ry}Z`,
    poly: (...p) => 'M' + pairs(p).join('L') + 'Z',
    line: (...p) => 'M' + pairs(p).join('L'),
    star: (cx, cy, R, r, n = 5) => {
      let s = '';
      for (let i = 0; i < n * 2; i++) {
        const rad = i % 2 ? r : R, a = -Math.PI / 2 + (i * Math.PI) / n;
        s += (i ? 'L' : 'M') + f(cx + rad * Math.cos(a)) + ' ' + f(cy + rad * Math.sin(a));
      }
      return s + 'Z';
    },
    heart: (cx, cy, s) => `M${cx} ${cy + s}C${f(cx - s * 1.6)} ${cy} ${f(cx - s * 0.9)} ${f(cy - s * 1.1)} ${cx} ${f(cy - s * 0.35)}C${f(cx + s * 0.9)} ${f(cy - s * 1.1)} ${f(cx + s * 1.6)} ${cy} ${cx} ${cy + s}Z`,
    awning: (x, y, w, h, n) => {
      let s = `M${x} ${y}H${x + w}V${y + h}`;
      for (let i = n - 1; i >= 0; i--) s += `Q${f(x + ((i + 0.5) * w) / n)} ${y + h + 10} ${f(x + (i * w) / n)} ${y + h}`;
      return s + 'Z';
    },
  };

  // part helpers
  const O = (d, fill, o = {}) => ({ d, fill, layer: 'outline', ...o });
  const D = (d, fill, o = {}) => ({ d, fill, layer: 'detail', ...o });
  const F = (d, fill, o = {}) => ({ d, fill, layer: 'none', stroke: false, ...o });
  const T = (text, x, y, size, fill) => ({ text, x, y, size, fill, layer: 'detail' });
  const Sh = (d, fill, alpha = 0.2) => ({ d, fill, alpha });
  const HL = (d, stroke = '#ffffff', alpha = 0.7, w = 3) => ({ d, stroke, alpha, w });
  const WHITE = { sc: '#ffffff' };

  function sunRays() {
    const out = [];
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6, da = 0.2;
      const p = (r, ang) => [200 + r * Math.cos(ang), 200 + r * Math.sin(ang)];
      const [x1, y1] = p(68, a - da), [x2, y2] = p(142, a), [x3, y3] = p(68, a + da);
      out.push(O(H.poly(x1, y1, x2, y2, x3, y3), i % 2 ? '#ffb300' : '#ff9124'));
    }
    return out;
  }

  let bulbs = '', bulbPts = [];
  for (let i = 0; i < 11; i++) {
    const x = 75 + i * 25;
    bulbs += H.circle(x, 91.5, 4) + H.circle(x, 141, 4);
    bulbPts.push([x, 91.5], [x, 141]);
  }
  const winRow = (y) => [104, 154, 206, 256].map((x) => H.rect(x, y, 40, 40)).join('');
  const libCols = [92, 140, 240, 288];

  const OBJECTS = [
    /* ---------------------------- 자연 ---------------------------- */
    {
      id: 'mountain', name: '산', emoji: '⛰️', cat: 'nature', fx: ['clouds', 'sparkle'],
      hint: '크고 작은 세모 두 개를 겹쳐서 시작해요',
      sketch: [H.poly(40, 320, 150, 140, 260, 320), H.poly(120, 320, 250, 105, 380, 320), H.line(20, 320, 380, 320)],
      parts: [
        F(H.rrect(20, 40, 360, 300, 24), '#d8f1ff'),
        D(H.circle(330, 80, 22), '#ffd54a'),
        O(H.poly(40, 322, 150, 140, 260, 322), '#86bd7f'),
        O(H.poly(120, 322, 250, 105, 380, 322), '#5fa36c'),
        D('M150 140L176 183L164 176L153 189L141 177L126 180Z', '#ffffff'),
        D('M250 105L286 165L270 157L257 172L243 158L217 160Z', '#ffffff'),
        O(H.rrect(20, 316, 360, 26, 8), '#a6d873'),
        D(H.poly(60, 330, 72, 296, 84, 330), '#3f8a52'),
        D(H.poly(300, 334, 314, 294, 328, 334), '#3f8a52'),
        D(H.poly(330, 334, 342, 304, 354, 334), '#4d9b5e'),
      ],
      finish: [Sh(H.poly(250, 105, 380, 322, 300, 322), '#1d4d2c', 0.18), Sh(H.circle(324, 74, 7), '#ffffff', 0.5)],
    },
    {
      id: 'tree', name: '나무', emoji: '🌳', cat: 'nature', fx: ['leaves', 'sparkle'],
      hint: '큰 동그라미(나뭇잎)와 세로선(줄기)으로 시작해요',
      sketch: [H.circle(200, 165, 100), H.line(200, 335, 200, 220), H.line(170, 335, 230, 335)],
      parts: [
        D(H.ellipse(200, 336, 120, 14), '#a5d977'),
        O('M184 334C189 296 191 262 188 222L212 222C209 262 211 296 218 334Z', '#8b5a2b'),
        D('M199 262C185 247 172 240 160 230'),
        O(H.circle(140, 195, 48), '#57b05a'),
        O(H.circle(260, 195, 48), '#57b05a'),
        O(H.circle(165, 128, 46), '#63bf62'),
        O(H.circle(238, 128, 46), '#63bf62'),
        O(H.circle(200, 175, 66), '#4fa653'),
        D(H.circle(160, 170, 8), '#ff4d4d'), D(H.circle(235, 160, 8), '#ff4d4d'), D(H.circle(205, 212, 8), '#ff4d4d'),
        D(H.circle(258, 205, 8), '#ff4d4d'), D(H.circle(150, 118, 7), '#ff4d4d'),
        D('M196 300Q202 295 207 302'),
      ],
      finish: [
        Sh(H.circle(178, 150, 22), '#ffffff', 0.18), Sh(H.circle(150, 112, 14), '#ffffff', 0.2),
        Sh('M204 225L212 222C209 262 211 296 218 334L208 334C205 296 203 262 204 225Z', '#3a2410', 0.25),
        Sh(H.circle(157, 167, 2.5), '#ffffff', 0.9), Sh(H.circle(232, 157, 2.5), '#ffffff', 0.9), Sh(H.circle(202, 209, 2.5), '#ffffff', 0.9),
      ],
    },
    {
      id: 'sea', name: '바다', emoji: '🌊', cat: 'nature', fx: ['waves', 'sparkle'],
      hint: '가로선 두 개로 하늘 · 바다 · 모래를 나눠요',
      sketch: [H.rect(20, 40, 360, 290), H.line(20, 205, 380, 205), H.line(20, 298, 380, 298), H.poly(140, 236, 260, 236, 200, 150)],
      parts: [
        O(H.rect(20, 40, 360, 290), '#c6ecff'),
        D(H.circle(310, 92, 28), '#ffd54a'),
        D('M60 100Q75 85 95 95Q110 80 130 95Q148 95 148 108H58Q50 100 60 100Z', '#ffffff'),
        O('M20 205Q70 190 120 205T220 205T320 205Q350 213 380 205V330H20Z', '#2f8fd8'),
        D('M60 240Q80 232 100 240', null, WHITE), D('M250 275Q270 267 290 275', null, WHITE), D('M300 228Q315 222 330 228', null, WHITE),
        D(H.line(200, 236, 200, 150)),
        D(H.poly(205, 158, 205, 230, 252, 230), '#ffffff'),
        D(H.poly(195, 168, 195, 230, 160, 230), '#ffe9a8'),
        D(H.poly(200, 150, 222, 156, 200, 162), '#ff4d4d'),
        D('M138 236L262 236L244 260L156 260Z', '#e8594b'),
        O('M20 300Q120 280 220 300T380 296V330H20Z', '#f3d9a0'),
        D(H.star(80, 315, 9, 4), '#ff8a65'),
        D('M300 320A12 12 0 0 1 324 320Z', '#ffc1d6'),
        D('M110 140Q120 130 130 140Q140 130 150 140'),
        D('M240 112Q247 105 254 112Q261 105 268 112'),
      ],
      finish: [Sh(H.ellipse(310, 222, 30, 4), '#fff7c2', 0.8), Sh(H.poly(205, 170, 205, 230, 215, 230), '#9fc7e8', 0.4), Sh(H.circle(302, 84, 8), '#ffffff', 0.5)],
    },
    {
      id: 'sun', name: '해', emoji: '☀️', cat: 'nature', fx: ['rays', 'sparkle'],
      hint: '동그라미 하나와 큰 원 가이드로 햇살 길이를 정해요',
      sketch: [H.circle(200, 200, 75), H.circle(200, 200, 142), H.line(200, 50, 200, 350), H.line(50, 200, 350, 200)],
      parts: [
        ...sunRays(),
        O(H.circle(200, 200, 75), '#ffd23f'),
        D(H.ellipse(175, 190, 7, 10), '#3b2a1a'), D(H.ellipse(225, 190, 7, 10), '#3b2a1a'),
        D('M170 220Q200 248 230 220'),
        F(H.ellipse(160, 216, 12, 7), '#ff9a8b'), F(H.ellipse(240, 216, 12, 7), '#ff9a8b'),
      ],
      finish: [Sh(H.circle(172, 165, 18), '#ffffff', 0.35), Sh(H.circle(177, 186, 2.5), '#ffffff', 1), Sh(H.circle(227, 186, 2.5), '#ffffff', 1)],
    },
    {
      id: 'moon', name: '달', emoji: '🌙', cat: 'nature', fx: ['twinkle'],
      fxData: { twinkles: [[70, 150], [330, 140], [260, 330], [120, 330], [340, 230]], twinkleColor: '#fff3a0' },
      hint: '원 두 개를 겹치면 초승달 모양이 생겨요',
      sketch: [H.circle(200, 200, 90), H.circle(283, 200, 100)],
      parts: [
        F(H.rrect(30, 30, 340, 340, 30), '#22306a'),
        O('M230 115A90 90 0 1 0 230 285A100 100 0 0 1 230 115Z', '#ffe680'),
        D('M140 185Q150 177 160 185'),
        D('M145 225Q160 240 175 225'),
        F(H.ellipse(150, 208, 9, 5), '#ffb3a7'),
        D(H.circle(152, 140, 6), '#f5d35c'), D(H.circle(160, 262, 7), '#f5d35c'),
        D(H.star(300, 90, 16, 7), '#fff3a0'), D(H.star(320, 300, 12, 5), '#fff3a0'), D(H.star(90, 80, 10, 4), '#fff3a0'),
        D(H.star(268, 200, 9, 4), '#fff3a0'), D(H.star(80, 320, 8, 3.5), '#fff3a0'),
      ],
      finish: [HL('M126 168Q122 200 133 232', '#ffffff', 0.6, 4), Sh(H.circle(296, 86, 4), '#ffffff', 0.7)],
    },
    {
      id: 'star', name: '별', emoji: '⭐', cat: 'nature', fx: ['twinkle', 'sparkle'],
      fxData: { twinkles: [[60, 200], [345, 200], [200, 365], [120, 60], [290, 55]], twinkleColor: '#ffbf1f' },
      hint: '큰 원과 작은 원 사이를 오가며 뾰족하게 그려요',
      sketch: [H.circle(200, 210, 130), H.circle(200, 210, 58), H.line(200, 60, 200, 350), H.line(60, 210, 340, 210)],
      parts: [
        O(H.star(200, 210, 130, 58), '#ffd84a', { w: 4 }),
        D(H.ellipse(180, 205, 6, 9), '#3b2a1a'), D(H.ellipse(220, 205, 6, 9), '#3b2a1a'),
        D('M182 228Q200 244 218 228'),
        F(H.ellipse(165, 224, 9, 5), '#ff9a8b'), F(H.ellipse(235, 224, 9, 5), '#ff9a8b'),
        D(H.star(70, 90, 14, 6), '#ffe680'), D(H.star(335, 80, 10, 4), '#ffe680'),
        D(H.star(330, 330, 16, 7), '#ffe680'), D(H.star(80, 320, 9, 4), '#ffe680'),
      ],
      finish: [Sh(H.poly(200, 84, 168, 162, 200, 176), '#ffffff', 0.35), Sh(H.circle(182, 201, 2), '#ffffff', 1), Sh(H.circle(222, 201, 2), '#ffffff', 1)],
    },

    /* ------------------------- 건물 · 장소 ------------------------- */
    {
      id: 'house', name: '집', emoji: '🏠', cat: 'building', fx: ['smoke', 'sparkle'],
      hint: '큰 세모(지붕)와 네모(벽)로 시작해요',
      sketch: [H.line(200, 95, 200, 345), H.poly(90, 195, 200, 105, 310, 195), H.rect(110, 190, 180, 140), H.line(60, 335, 340, 335)],
      parts: [
        D(H.ellipse(200, 338, 165, 20), '#b8e07c'),
        O(H.rect(240, 120, 26, 55), '#c0583f'),
        O(H.rect(110, 190, 180, 140), '#ffe3a6'),
        O(H.poly(88, 198, 200, 104, 312, 198), '#ef6b55'),
        D(H.circle(200, 162, 15), '#a6dcff'), D(H.line(185, 162, 215, 162)),
        D(H.rect(128, 218, 42, 38), '#a6dcff'), D(H.line(149, 218, 149, 256)), D(H.line(128, 237, 170, 237)),
        D(H.rect(230, 218, 42, 38), '#a6dcff'), D(H.line(251, 218, 251, 256)), D(H.line(230, 237, 272, 237)),
        D('M178 330V268A22 22 0 0 1 222 268V330Z', '#8d5a3b'),
        D(H.circle(212, 300, 3.5), '#ffd34d'),
        D(H.ellipse(122, 324, 22, 13), '#6cc070'), D(H.ellipse(278, 324, 22, 13), '#6cc070'),
        D(H.circle(116, 320, 5), '#ff7aa8'), D(H.circle(284, 320, 5), '#ffd23f'),
      ],
      finish: [
        Sh(H.rect(110, 198, 180, 14), '#000000', 0.12),
        HL(H.line(134, 224, 144, 224), '#ffffff', 0.9, 3), HL(H.line(236, 224, 246, 224), '#ffffff', 0.9, 3),
        Sh(H.rect(258, 175, 8, 6), '#000000', 0.15),
      ],
    },
    {
      id: 'school', name: '학교', emoji: '🏫', cat: 'building', fx: ['sparkle'],
      hint: '넓은 네모 위에 높은 탑을 세워요',
      sketch: [H.rect(70, 170, 260, 160), H.rect(160, 110, 80, 220), H.poly(150, 112, 200, 62, 250, 112), H.line(40, 330, 360, 330)],
      parts: [
        D(H.rrect(30, 322, 340, 22, 10), '#9fd67a'),
        O(H.rect(70, 170, 260, 160), '#ffd9a0'),
        O(H.poly(60, 172, 70, 150, 330, 150, 340, 172), '#e8735a'),
        O(H.rect(160, 110, 80, 220), '#ffc477'),
        O(H.poly(150, 112, 200, 62, 250, 112), '#e0524a'),
        D(H.line(200, 62, 200, 28)), D(H.poly(200, 28, 232, 37, 200, 46), '#ff5252'),
        D(H.circle(200, 140, 18), '#ffffff'), D(H.line(200, 140, 200, 128)), D(H.line(200, 140, 209, 145)),
        T('학교', 200, 184, 22, '#7a3e1d'),
        D(H.rect(88, 190, 26, 30), '#a8dcff'), D(H.rect(124, 190, 26, 30), '#a8dcff'),
        D(H.rect(88, 250, 26, 30), '#a8dcff'), D(H.rect(124, 250, 26, 30), '#a8dcff'),
        D(H.rect(250, 190, 26, 30), '#a8dcff'), D(H.rect(286, 190, 26, 30), '#a8dcff'),
        D(H.rect(250, 250, 26, 30), '#a8dcff'), D(H.rect(286, 250, 26, 30), '#a8dcff'),
        D(H.rect(178, 205, 44, 30), '#a8dcff'),
        D(H.rect(180, 262, 40, 68), '#8a5a3b'), D(H.line(200, 262, 200, 330)),
      ],
      finish: [Sh(H.rect(70, 172, 90, 8), '#000000', 0.1), Sh(H.rect(240, 172, 90, 8), '#000000', 0.1), Sh(H.rect(160, 112, 80, 6), '#000000', 0.1)],
    },
    {
      id: 'hospital', name: '병원', emoji: '🏥', cat: 'building', fx: ['sparkle'],
      hint: '큰 네모 건물과 위쪽 간판 네모로 시작해요',
      sketch: [H.rect(95, 120, 210, 210), H.rect(150, 50, 100, 62), H.line(200, 40, 200, 345)],
      parts: [
        D(H.rrect(40, 322, 320, 22, 10), '#9fd67a'),
        O(H.rect(95, 120, 210, 210), '#f4f8ff'),
        O(H.rect(88, 112, 224, 16), '#7fb7e6'),
        O(H.rrect(150, 50, 100, 62, 10), '#ffffff'),
        D(H.poly(193, 61, 207, 61, 207, 74, 220, 74, 220, 88, 207, 88, 207, 101, 193, 101, 193, 88, 180, 88, 180, 74, 193, 74), '#ff4d4d'),
        T('병원', 200, 150, 22, '#2b6cb0'),
        D(H.rect(115, 170, 40, 30), '#bfe6ff'), D(H.rect(180, 170, 40, 30), '#bfe6ff'), D(H.rect(245, 170, 40, 30), '#bfe6ff'),
        D(H.rect(115, 212, 40, 30), '#bfe6ff'), D(H.rect(180, 212, 40, 30), '#bfe6ff'), D(H.rect(245, 212, 40, 30), '#bfe6ff'),
        D(H.rect(160, 250, 80, 10), '#ff6b6b'),
        D(H.rect(170, 260, 60, 70), '#9fd3f0'), D(H.line(200, 260, 200, 330)),
        D(H.ellipse(122, 322, 25, 14), '#5fb760'), D(H.ellipse(278, 322, 25, 14), '#5fb760'),
      ],
      finish: [Sh(H.rect(285, 128, 20, 202), '#5b7aa0', 0.12), HL(H.line(120, 176, 130, 176), '#ffffff', 0.9), HL(H.line(250, 176, 260, 176), '#ffffff', 0.9)],
    },
    {
      id: 'park', name: '공원', emoji: '🏞️', cat: 'building', fx: ['butterfly', 'sparkle'],
      hint: '땅 · 길 · 나무 위치를 큰 도형으로 먼저 잡아요',
      sketch: [H.rrect(30, 200, 340, 140, 24), 'M170 340Q200 290 260 205', H.circle(91, 135, 45), H.rect(268, 240, 80, 45)],
      parts: [
        F(H.rrect(30, 40, 340, 300, 24), '#dff4ff'),
        D(H.circle(290, 85, 24), '#ffd54a'),
        D('M150 90Q160 76 178 84Q192 70 210 84Q226 84 226 98H146Q138 92 150 90Z', '#ffffff'),
        O('M30 205Q120 185 200 200T370 195V316A24 24 0 0 1 346 340H54A24 24 0 0 1 30 316Z', '#9bd66b'),
        O('M170 340Q195 290 255 200L280 200Q225 290 235 340Z', '#f2dcae'),
        O(H.ellipse(100, 290, 52, 18), '#7cc8f2'),
        O(H.rect(84, 150, 14, 90), '#8b5a2b'),
        O(H.circle(91, 135, 42), '#4caf50'),
        O(H.rect(330, 150, 10, 60), '#8b5a2b'),
        O(H.circle(335, 140, 26), '#66bb6a'),
        D(H.rect(268, 240, 80, 8), '#c27c48'), D(H.rect(268, 256, 80, 9), '#c27c48'),
        D(H.line(278, 248, 278, 256)), D(H.line(338, 248, 338, 256)),
        D(H.line(276, 265, 276, 285)), D(H.line(340, 265, 340, 285)),
        D(H.ellipse(112, 287, 10, 6), '#ffeb3b'),
        D(H.circle(60, 250, 6), '#ff7aa8'), D(H.circle(150, 240, 6), '#ffd23f'), D(H.circle(185, 322, 6), '#ff8a65'), D(H.circle(310, 312, 6), '#ce93d8'),
      ],
      finish: [Sh(H.ellipse(88, 284, 20, 4), '#ffffff', 0.6), Sh(H.circle(78, 120, 14), '#ffffff', 0.2), Sh(H.ellipse(308, 292, 44, 4), '#000000', 0.12)],
    },
    {
      id: 'library', name: '도서관', emoji: '📚', cat: 'building', fx: ['sparkle'],
      hint: '세모 지붕과 기둥이 들어갈 네모를 그려요',
      sketch: [H.poly(70, 150, 200, 82, 330, 150), H.rect(80, 150, 240, 175), H.line(60, 325, 340, 325)],
      parts: [
        D(H.rrect(40, 328, 320, 18, 8), '#9fd67a'),
        O(H.rect(80, 175, 240, 125), '#efe2cc'),
        D('M182 300V250A18 18 0 0 1 218 250V300Z', '#8d5a3b'),
        ...libCols.map((x) => O(H.rect(x, 178, 20, 122), '#fbf6ee')),
        O(H.rect(74, 150, 252, 26), '#e5cfac'),
        O(H.poly(66, 152, 200, 84, 334, 152), '#c99b6d'),
        T('도서관', 200, 164, 18, '#5a3b1e'),
        D('M200 112C188 104 176 104 168 108V136C176 132 188 132 200 140C212 132 224 132 232 136V108C224 104 212 104 200 112Z', '#ffffff'),
        D(H.line(200, 112, 200, 140)),
        O(H.rect(70, 300, 260, 12), '#d9d2c5'),
        O(H.rect(60, 312, 280, 14), '#cfc6b6'),
      ],
      finish: libCols.map((x) => Sh(H.rect(x + 13, 178, 7, 122), '#8b7355', 0.18)).concat([Sh(H.rect(80, 176, 240, 6), '#000000', 0.1)]),
    },
    {
      id: 'cinema', name: '영화관', emoji: '🎬', cat: 'building', fx: ['blink', 'sparkle'],
      fxData: { bulbs: bulbPts },
      hint: '건물 네모 위에 넓은 간판 네모를 얹어요',
      sketch: [H.rect(80, 130, 240, 200), H.rect(60, 85, 280, 62), H.line(200, 60, 200, 345)],
      parts: [
        D(H.rrect(40, 326, 320, 18, 8), '#c9c9d3'),
        O(H.rect(80, 140, 240, 190), '#6b3fa0'),
        O(H.rrect(60, 85, 280, 62, 12), '#ffcc33'),
        D(H.rrect(80, 98, 240, 36, 8), '#2b1a44'),
        T('CINEMA', 200, 117, 24, '#ffe66d'),
        D(bulbs, '#fff6c2', { w: 1.5 }),
        D(H.rect(98, 175, 50, 72), '#ff7b7b'), D(H.rect(252, 175, 50, 72), '#7bd3ff'),
        D(H.star(123, 205, 14, 6), '#ffe66d'), D(H.heart(277, 208, 12), '#ffffff'),
        D(H.rect(165, 240, 70, 90), '#2b1a44'), D(H.line(200, 240, 200, 330)),
        D(H.poly(110, 292, 140, 292, 135, 326, 115, 326), '#ff5252'),
        D('M110 292Q112 280 120 284Q125 274 132 282Q140 278 140 292Z', '#fff8e1'),
      ],
      finish: [Sh(H.rect(80, 147, 240, 10), '#000000', 0.2), Sh(H.rect(165, 240, 70, 6), '#000000', 0.2)],
    },
    {
      id: 'department', name: '백화점', emoji: '🏬', cat: 'building', fx: ['balloons', 'sparkle'],
      hint: '높은 네모 건물과 간판 자리를 먼저 잡아요',
      sketch: [H.rect(90, 90, 220, 240), H.rect(115, 50, 170, 46), H.line(200, 40, 200, 345)],
      parts: [
        D(H.rrect(40, 326, 320, 18, 8), '#d7d7e0'),
        O(H.rect(90, 92, 220, 238), '#fbd3e0'),
        O(H.rrect(115, 50, 170, 46, 10), '#ff5a8a'),
        T('백화점', 200, 74, 24, '#ffffff'),
        D(H.line(90, 160, 310, 160)), D(H.line(90, 225, 310, 225)),
        D(winRow(108), '#bde4ff'), D(winRow(173), '#bde4ff'),
        D(H.awning(95, 228, 210, 14, 7), '#ff8fb1'),
        D(H.rect(104, 248, 55, 55), '#fff3c4'), D(H.rect(241, 248, 55, 55), '#fff3c4'),
        D(H.poly(131, 258, 119, 294, 143, 294), '#ff7aa8'), D(H.circle(131, 256, 6), '#ffd8b5'),
        D('M262 270Q269 258 276 270'), D(H.rect(256, 270, 26, 24), '#7e57c2'),
        D(H.rect(172, 250, 56, 80), '#9fd3f0'), D(H.line(200, 250, 200, 330)),
      ],
      finish: [Sh(H.rect(290, 96, 20, 234), '#a0526e', 0.12), HL(H.line(110, 114, 120, 114), '#ffffff', 0.9), HL(H.line(212, 114, 222, 114), '#ffffff', 0.9)],
    },
    {
      id: 'traders', name: '트레이더스', emoji: '🛒', cat: 'building', fx: ['sparkle'],
      hint: '넓고 낮은 네모와 간판 띠를 그려요',
      sketch: [H.rect(40, 160, 320, 170), H.rect(32, 138, 336, 40), H.line(20, 330, 380, 330)],
      parts: [
        D(H.rrect(20, 326, 360, 22, 8), '#c8ccd2'),
        O(H.rect(40, 170, 320, 160), '#f4f1ea'),
        O(H.rect(32, 138, 336, 40), '#1f3b70'),
        T('TRADERS', 200, 159, 26, '#ffd400'),
        D(H.rect(40, 178, 320, 10), '#ffd400'),
        D(H.rect(60, 205, 70, 30), '#cfe8f7'), D(H.rect(270, 205, 70, 30), '#cfe8f7'),
        D(H.rect(145, 228, 110, 12), '#ffd400'),
        D(H.rect(155, 240, 90, 90), '#a9d8f5'), D(H.line(200, 240, 200, 330)),
        D(H.rect(70, 290, 34, 36), '#d7a86e'), D(H.rect(104, 300, 28, 26), '#c8955a'), D(H.rect(80, 262, 26, 28), '#e0b57d'),
        D('M258 290H272L284 318'),
        D(H.poly(280, 298, 338, 298, 330, 318, 284, 318), '#ff7043'),
        D(H.circle(290, 324, 5), '#333333'), D(H.circle(326, 324, 5), '#333333'),
      ],
      finish: [Sh(H.rect(40, 188, 320, 8), '#000000', 0.08), HL(H.line(165, 250, 165, 280), '#ffffff', 0.8)],
    },

    /* ------------------------- 생활 물건 ------------------------- */
    {
      id: 'fridge', name: '냉장고', emoji: '🧊', cat: 'thing', fx: ['sparkle'],
      hint: '긴 네모 하나와 가로선으로 문을 나눠요',
      sketch: [H.rect(130, 55, 140, 285), H.line(130, 160, 270, 160), H.line(200, 40, 200, 350)],
      parts: [
        O(H.rect(147, 335, 18, 14), '#5b6470'), O(H.rect(235, 335, 18, 14), '#5b6470'),
        O(H.rrect(130, 55, 140, 285, 18), '#eaf3fa'),
        D(H.line(130, 160, 270, 160)),
        D(H.rrect(244, 95, 12, 44, 6), '#9fb0c0'), D(H.rrect(244, 180, 12, 70, 6), '#9fb0c0'),
        D(H.circle(160, 92, 9), '#ff6b6b'), D(H.heart(195, 100, 11), '#ff8fb1'),
        D(H.rect(150, 185, 48, 56), '#fff59d'), D(H.line(158, 200, 190, 200)), D(H.line(158, 212, 186, 212)), D(H.line(158, 224, 180, 224)),
        D(H.circle(174, 185, 5), '#4fc3f7'),
        D(H.rect(150, 262, 60, 44), '#ffffff'), D(H.circle(166, 278, 7), '#ffd54a'), D('M155 300L172 286L185 296L195 282L206 300'),
      ],
      finish: [Sh(H.rrect(138, 65, 9, 85, 4), '#ffffff', 0.9), Sh(H.rrect(138, 170, 9, 160, 4), '#ffffff', 0.9), Sh(H.rect(258, 62, 8, 270), '#7a8fa3', 0.2), Sh(H.ellipse(200, 351, 100, 6), '#000000', 0.1)],
    },
    {
      id: 'car', name: '자동차', emoji: '🚗', cat: 'thing', fx: ['drive', 'sparkle'],
      hint: '긴 네모 몸통, 사다리꼴 지붕, 바퀴 동그라미 두 개!',
      sketch: [H.rect(60, 215, 300, 58), H.poly(122, 215, 165, 165, 282, 165, 322, 215), H.circle(122, 274, 30), H.circle(290, 274, 30)],
      parts: [
        O('M58 270V238Q60 220 80 218L122 214L160 172Q168 163 180 163H264Q277 163 286 173L322 214L344 219Q362 223 362 242V270Q362 276 356 276H64Q58 276 58 270Z', '#ff5b5b'),
        D('M214 176H262Q269 176 274 183L299 212H214Z', '#c4e8ff'),
        D('M204 176V212H142L167 184Q172 176 181 176Z', '#c4e8ff'),
        D(H.line(209, 214, 209, 268)), D(H.line(218, 230, 236, 230)), D(H.line(150, 230, 168, 230)),
        D(H.ellipse(350, 238, 7, 9), '#ffe066'), D(H.rrect(58, 232, 8, 16, 3), '#ffab40'), D(H.rrect(338, 258, 24, 10, 4), '#d0d0d0'),
        O(H.circle(122, 274, 30), '#33333a'), O(H.circle(290, 274, 30), '#33333a'),
        D(H.circle(122, 274, 12), '#cfd4da'), D(H.circle(290, 274, 12), '#cfd4da'),
        D(H.line(30, 305, 370, 305)),
      ],
      finish: [Sh('M222 180L238 180L222 202Z', '#ffffff', 0.7), Sh('M184 180L196 180L196 196Z', '#ffffff', 0.5), HL('M90 230H130', '#ffffff', 0.5, 4), HL('M240 222H320', '#ffffff', 0.4, 4), Sh(H.ellipse(205, 305, 160, 6), '#000000', 0.15)],
    },
    {
      id: 'glasses', name: '안경', emoji: '👓', cat: 'thing', fx: ['sparkle'],
      hint: '같은 크기 동그라미 두 개를 나란히 그려요',
      sketch: [H.circle(135, 210, 62), H.circle(265, 210, 62), H.line(200, 140, 200, 280), H.line(50, 210, 350, 210)],
      parts: [
        D(H.line(76, 196, 40, 178), null, { w: 6, sc: '#3a2d5c' }), D(H.line(324, 196, 360, 178), null, { w: 6, sc: '#3a2d5c' }),
        O(H.circle(135, 210, 60), '#d4f0ff', { w: 7, sc: '#3a2d5c' }), O(H.circle(265, 210, 60), '#d4f0ff', { w: 7, sc: '#3a2d5c' }),
        D('M192 196Q200 184 208 196', null, { w: 6, sc: '#3a2d5c' }),
        D(H.ellipse(186, 232, 4, 7), '#e0e0e0'), D(H.ellipse(214, 232, 4, 7), '#e0e0e0'),
      ],
      finish: [HL('M105 180Q118 166 135 164', '#ffffff', 0.95, 6), HL('M235 180Q248 166 265 164', '#ffffff', 0.95, 6), Sh(H.circle(110, 196, 4), '#ffffff', 0.9), Sh(H.circle(240, 196, 4), '#ffffff', 0.9), Sh(H.ellipse(200, 300, 120, 7), '#000000', 0.08)],
    },
    {
      id: 'shoe', name: '신발', emoji: '👟', cat: 'thing', fx: ['sparkle'],
      hint: '납작한 밑창 네모와 부드러운 곡선 하나로 시작해요',
      sketch: [H.rect(48, 290, 315, 32), 'M62 290Q70 200 150 215Q180 165 240 180Q320 235 355 260', H.line(40, 322, 370, 322)],
      parts: [
        O('M60 292L64 222Q68 202 94 206L150 216Q176 172 214 176L240 182Q298 230 344 250Q364 260 356 292Z', '#4f8cff'),
        O('M48 300Q48 290 60 290H350Q366 290 364 304L362 312Q360 322 346 322H62Q48 322 48 308Z', '#ffffff'),
        D(H.line(56, 306, 358, 306)),
        D('M110 278Q200 270 300 238Q228 290 112 288Z', '#ffffff'),
        D(H.rrect(62, 226, 18, 50, 8), '#ff7043'),
        D('M180 188L210 200'), D('M172 200L204 212'), D('M168 214L200 224'),
      ],
      finish: [HL('M92 214Q120 216 145 222', '#ffffff', 0.5, 4), Sh(H.ellipse(205, 326, 160, 6), '#000000', 0.12)],
    },
    {
      id: 'pencil', name: '연필', emoji: '✏️', cat: 'thing', fx: ['sparkle'], rotate: -28,
      hint: '긴 네모와 뾰족한 세모를 이어요',
      sketch: [H.rect(50, 180, 240, 40), H.poly(290, 180, 345, 200, 290, 220), H.line(40, 200, 355, 200)],
      parts: [
        O(H.rrect(42, 180, 34, 40, 10), '#ff8fa3'),
        O(H.rect(70, 178, 26, 44), '#c7ccd4'), D(H.line(79, 178, 79, 222)), D(H.line(87, 178, 87, 222)),
        O(H.rect(96, 180, 194, 40), '#ffcc33'), D(H.line(96, 193, 290, 193)), D(H.line(96, 207, 290, 207)),
        O(H.poly(290, 180, 345, 200, 290, 220), '#f3cfa0'),
        D(H.poly(328, 194, 345, 200, 328, 206), '#3b3b3b'),
        T('MAUMDAERO', 193, 200, 11, '#8a5a12'),
      ],
      finish: [HL(H.line(100, 186, 285, 186), '#ffffff', 0.55, 3), Sh(H.rect(96, 207, 194, 13), '#c98a00', 0.25)],
    },
    {
      id: 'sofa', name: '소파', emoji: '🛋️', cat: 'thing', fx: ['sparkle'],
      hint: '넓은 네모를 위(등받이)와 아래(방석)로 나눠요',
      sketch: [H.rect(55, 150, 290, 150), H.line(200, 140, 200, 330), H.line(55, 235, 345, 235)],
      parts: [
        D(H.ellipse(200, 330, 150, 12), '#ffe0b2'),
        O(H.rect(88, 296, 12, 26), '#6b4a2b'), O(H.rect(300, 296, 12, 26), '#6b4a2b'),
        O(H.rrect(80, 150, 240, 100, 26), '#6aa7a1'),
        D(H.rrect(108, 168, 88, 72, 18), '#f6c177'), D(H.rrect(204, 168, 88, 72, 18), '#f28c8c'),
        O(H.rrect(84, 232, 232, 56, 14), '#7fc1b9'),
        D(H.line(200, 238, 200, 284)),
        O(H.rrect(52, 198, 52, 104, 22), '#5c968f'), O(H.rrect(296, 198, 52, 104, 22), '#5c968f'),
        D(H.circle(152, 204, 4), '#d99a4a'), D(H.circle(248, 204, 4), '#d05f5f'),
      ],
      finish: [HL('M122 180Q130 175 145 175', '#ffffff', 0.6, 3), HL('M218 180Q226 175 241 175', '#ffffff', 0.6, 3), Sh(H.rect(104, 278, 192, 10), '#000000', 0.08), HL('M64 212V240', '#ffffff', 0.35, 4)],
    },
  ];

  window.MD_SHAPES = H;
  window.MD_OBJECTS = OBJECTS;
})();
