/* maumdaero 드로잉 - 확장 80종 (사람 24 + 운동 28 + 과일 28 = 기존 20종 포함 총 100종) */
(function () {
  const H = window.MD_SHAPES;
  const OBJS = window.MD_OBJECTS;
  if (!H || !OBJS) return;

  const O = (d, fill, o = {}) => ({ d, fill, layer: 'outline', ...o });
  const D = (d, fill, o = {}) => ({ d, fill, layer: 'detail', ...o });
  const F = (d, fill, o = {}) => ({ d, fill, layer: 'none', stroke: false, ...o });
  const Sh = (d, fill, alpha = 0.2) => ({ d, fill, alpha });
  const HL = (d, stroke = '#ffffff', alpha = 0.7, w = 3) => ({ d, stroke, alpha, w });

  function faceParts(cx, cy, r, opts = {}) {
    const { glasses = false, beard = false, blush = '#ff9aa2', smile = 'happy', browColor = '#3a2d28' } = opts;
    const ex = r * 0.36;
    const ey = cy - r * 0.06;
    const er = Math.max(4, r * 0.14);
    const out = [
      F(H.ellipse(cx - r * 0.48, cy + r * 0.24, r * 0.16, r * 0.09), blush),
      F(H.ellipse(cx + r * 0.48, cy + r * 0.24, r * 0.16, r * 0.09), blush),
      D(H.circle(cx - ex, ey, er), '#ffffff'),
      D(H.circle(cx + ex, ey, er), '#ffffff'),
      F(H.circle(cx - ex, ey, er * 0.62), '#1f2937'),
      F(H.circle(cx + ex, ey, er * 0.62), '#1f2937'),
      F(H.circle(cx - ex - er * 0.25, ey - er * 0.25, Math.max(1.4, er * 0.26)), '#ffffff'),
      F(H.circle(cx + ex - er * 0.25, ey - er * 0.25, Math.max(1.4, er * 0.26)), '#ffffff'),
      D(`M${cx - ex - er} ${ey - er * 1.4}Q${cx - ex} ${ey - er * 1.85} ${cx - ex + er} ${ey - er * 1.3}`, null, { sc: browColor, w: 2.2 }),
      D(`M${cx + ex - er} ${ey - er * 1.3}Q${cx + ex} ${ey - er * 1.85} ${cx + ex + er} ${ey - er * 1.4}`, null, { sc: browColor, w: 2.2 }),
      D(`M${cx - 1.5} ${cy + r * 0.04}Q${cx + 4} ${cy + r * 0.18} ${cx - 1} ${cy + r * 0.24}`),
    ];
    if (smile === 'open') {
      out.push(D(`M${cx - r * 0.24} ${cy + r * 0.4}Q${cx} ${cy + r * 0.68} ${cx + r * 0.24} ${cy + r * 0.4}Z`, '#e11d48'));
    } else if (smile === 'determined') {
      out.push(D(`M${cx - r * 0.2} ${cy + r * 0.46}Q${cx} ${cy + r * 0.4} ${cx + r * 0.2} ${cy + r * 0.46}`));
    } else {
      out.push(D(`M${cx - r * 0.22} ${cy + r * 0.42}Q${cx} ${cy + r * 0.62} ${cx + r * 0.22} ${cy + r * 0.42}`));
    }
    if (glasses) {
      out.push(
        D(H.circle(cx - ex, ey, er * 1.65), null, { sc: '#334155', w: 2.4 }),
        D(H.circle(cx + ex, ey, er * 1.65), null, { sc: '#334155', w: 2.4 }),
        D(H.line(cx - ex + er * 1.65, ey, cx + ex - er * 1.65, ey), null, { sc: '#334155', w: 2.4 })
      );
    }
    if (beard) {
      out.push(D(`M${cx - r * 0.26} ${cy + r * 0.34}Q${cx} ${cy + r * 0.24} ${cx + r * 0.26} ${cy + r * 0.34}`, '#e2e8f0'));
    }
    return out;
  }

  /* ============================ 1. 사람 (24종) ============================ */
  function buildPerson(spec) {
    const {
      id, name, emoji, hint, gender, age,
      shirt, pants, hairColor, skin = '#ffd8b8',
      glasses = false, beard = false, prop = 'none',
    } = spec;

    const scaleMap = { child: 0.78, elem: 0.86, college: 0.96, adult: 1.0, middle: 1.0, elder: 0.96 };
    const s = scaleMap[age] || 1;
    const headR = age === 'child' ? 42 : age === 'elem' ? 38 : 34;
    const headY = age === 'child' ? 142 : age === 'elem' ? 124 : 108;
    const neckY = headY + headR - 4;
    const torsoTop = neckY + 14;
    const torsoH = Math.round(92 * s);
    const torsoW = Math.round((gender === 'M' ? 76 : 66) * s);
    const hipY = torsoTop + torsoH;
    const footY = Math.min(346, hipY + Math.round(96 * s));

    const sketch = [
      H.circle(200, headY, headR),
      H.rrect(200 - torsoW / 2, torsoTop, torsoW, torsoH, 16),
      H.line(200, headY - headR, 200, footY),
      H.line(200 - torsoW / 2 - 26, torsoTop + 56, 200 + torsoW / 2 + 26, torsoTop + 56),
      H.line(182, hipY, 176, footY),
      H.line(218, hipY, 224, footY),
    ];

    const parts = [
      D(H.ellipse(200, footY + 6, 74, 12), '#e2e8f0'),
    ];

    // 뒷머리 (여성 장발/단발/쪽진머리)
    if (gender === 'F') {
      if (age === 'child') {
        parts.push(O(H.circle(200 - headR - 10, headY - 6, 16), hairColor), O(H.circle(200 + headR + 10, headY - 6, 16), hairColor));
      } else if (age === 'elem' || age === 'college') {
        parts.push(O(H.rrect(200 - headR - 6, headY - 12, (headR + 6) * 2, headR * 2.1, 22), hairColor));
      } else if (age === 'middle') {
        parts.push(O(H.circle(200 - headR + 4, headY + 6, 18), hairColor), O(H.circle(200 + headR - 4, headY + 6, 18), hairColor));
      } else if (age === 'elder') {
        parts.push(O(H.circle(200, headY - headR - 8, 16), hairColor));
      } else {
        parts.push(O(H.rrect(200 - headR - 4, headY - 10, (headR + 4) * 2, headR * 2.2, 20), hairColor));
      }
    }

    // 팔·손
    const armWave = prop === 'wave' || prop === 'flower';
    parts.push(
      O(`M${200 - torsoW / 2 + 4} ${torsoTop + 12}L${200 - torsoW / 2 - 26} ${torsoTop + 62}L${200 - torsoW / 2 - 14} ${torsoTop + 68}L${200 - torsoW / 2 + 12} ${torsoTop + 28}Z`, shirt),
      D(H.circle(200 - torsoW / 2 - 20, torsoTop + 66, 9), skin),
      O(
        armWave
          ? `M${200 + torsoW / 2 - 4} ${torsoTop + 12}L${200 + torsoW / 2 + 34} ${torsoTop - 22}L${200 + torsoW / 2 + 24} ${torsoTop - 30}L${200 + torsoW / 2 - 10} ${torsoTop + 24}Z`
          : `M${200 + torsoW / 2 - 4} ${torsoTop + 12}L${200 + torsoW / 2 + 26} ${torsoTop + 62}L${200 + torsoW / 2 + 14} ${torsoTop + 68}L${200 + torsoW / 2 - 12} ${torsoTop + 28}Z`,
        shirt
      ),
      D(H.circle(armWave ? 200 + torsoW / 2 + 30 : 200 + torsoW / 2 + 20, armWave ? torsoTop - 26 : torsoTop + 66, 9), skin)
    );

    // 다리 & 신발
    if (gender === 'F' && (age === 'child' || age === 'elem' || age === 'adult')) {
      parts.push(
        O(H.rect(176, hipY + 26, 16, footY - hipY - 32), skin),
        O(H.rect(208, hipY + 26, 16, footY - hipY - 32), skin),
        O(`M${200 - torsoW / 2 + 4} ${hipY - 4}L${200 + torsoW / 2 - 4} ${hipY - 4}L${200 + torsoW / 2 + 14} ${hipY + 46}L${200 - torsoW / 2 - 14} ${hipY + 46}Z`, pants)
      );
    } else {
      parts.push(
        O(H.rrect(200 - torsoW / 2 + 4, hipY - 4, torsoW / 2 - 6, footY - hipY - 4, 8), pants),
        O(H.rrect(202, hipY - 4, torsoW / 2 - 6, footY - hipY - 4, 8), pants)
      );
    }
    parts.push(
      O(H.ellipse(182, footY, 16, 8), '#334155'),
      O(H.ellipse(218, footY, 16, 8), '#334155')
    );

    // 몸통 상의 + 목
    parts.push(
      O(H.rect(191, neckY, 18, 18), skin),
      O(H.rrect(200 - torsoW / 2, torsoTop, torsoW, torsoH, 18), shirt)
    );

    // 의상 디테일 (넥타이/카라/앞치마/가디건)
    if (prop === 'tie') {
      parts.push(D(H.poly(200, torsoTop + 4, 206, torsoTop + 26, 200, torsoTop + 64, 194, torsoTop + 26), '#ef4444'));
    } else if (prop === 'apron') {
      parts.push(D(H.rrect(200 - torsoW * 0.34, torsoTop + 18, torsoW * 0.68, torsoH - 22, 10), '#ffffff'));
    } else if (prop === 'bag') {
      parts.push(D(H.line(200 - torsoW * 0.25, torsoTop + 4, 200 - torsoW * 0.25, torsoTop + 54), null, { sc: '#475569', w: 4 }), D(H.line(200 + torsoW * 0.25, torsoTop + 4, 200 + torsoW * 0.25, torsoTop + 54), null, { sc: '#475569', w: 4 }));
    } else if (prop === 'doctor') {
      parts.push(D(`M182 ${torsoTop + 8}Q200 ${torsoTop + 42} 218 ${torsoTop + 8}`, null, { sc: '#334155', w: 3 }));
    } else {
      parts.push(D(`M184 ${torsoTop + 4}Q200 ${torsoTop + 18} 216 ${torsoTop + 4}`, null, { sc: '#ffffff', w: 3 }));
    }

    // 머리 & 앞머리 & 얼굴
    parts.push(
      O(H.circle(200 - headR, headY + 4, 7), skin),
      O(H.circle(200 + headR, headY + 4, 7), skin),
      O(H.circle(200, headY, headR), skin),
      ...faceParts(200, headY, headR, { glasses, beard, browColor: hairColor }),
      O(`M${200 - headR} ${headY - 6}A${headR} ${headR} 0 0 1 ${200 + headR} ${headY - 6}Q${200 + headR * 0.4} ${headY - headR * 0.45} ${200} ${headY - headR * 0.32}Q${200 - headR * 0.4} ${headY - headR * 0.45} ${200 - headR} ${headY - 6}Z`, hairColor)
    );

    // 추가 소품 (모자, 리본, 책, 커피, 지팡이, 꽃)
    if (prop === 'cap') {
      parts.push(
        D(`M${200 - headR} ${headY - 14}A${headR} ${headR * 0.85} 0 0 1 ${200 + headR} ${headY - 14}Z`, '#2563eb'),
        D(H.rrect(200 - 10, headY - 22, headR + 22, 10, 5), '#1d4ed8')
      );
    } else if (prop === 'ribbon') {
      parts.push(D(H.poly(200, headY - headR - 2, 180, headY - headR - 14, 180, headY - headR + 8), '#f43f5e'), D(H.poly(200, headY - headR - 2, 220, headY - headR - 14, 220, headY - headR + 8), '#f43f5e'));
    } else if (prop === 'book' || prop === 'laptop') {
      parts.push(D(H.rrect(200 + torsoW / 2 + 4, torsoTop + 38, 28, 34, 4), prop === 'laptop' ? '#64748b' : '#38bdf8'));
    } else if (prop === 'coffee') {
      parts.push(D(H.rrect(200 + torsoW / 2 + 10, torsoTop + 44, 18, 24, 4), '#92400e'));
    } else if (prop === 'cane') {
      parts.push(D(`M${200 + torsoW / 2 + 20} ${torsoTop + 68}V${footY}M${200 + torsoW / 2 + 20} ${torsoTop + 68}A8 8 0 0 1 ${200 + torsoW / 2 + 34} ${torsoTop + 68}`, null, { sc: '#78350f', w: 4 }));
    } else if (prop === 'flower') {
      parts.push(D(H.circle(200 + torsoW / 2 + 30, torsoTop - 38, 12), '#fb7185'), D(H.circle(200 + torsoW / 2 + 30, torsoTop - 38, 5), '#facc15'));
    } else if (prop === 'chef') {
      parts.push(D(H.rrect(200 - 26, headY - headR - 28, 52, 28, 12), '#ffffff'));
    }

    return {
      id, name, emoji, cat: 'people', fx: ['sparkle'], hint,
      sketch, parts,
      finish: [
        HL(`M${200 - headR * 0.45} ${headY - headR * 0.72}Q${200} ${headY - headR * 0.88} ${200 + headR * 0.4} ${headY - headR * 0.72}`, '#ffffff', 0.45, 3),
        Sh(H.rrect(200 + 6, torsoTop + 8, torsoW / 2 - 8, torsoH - 16, 10), '#000000', 0.1),
      ],
    };
  }

  const PEOPLE_SPECS = [
    { id: 'kid_boy', name: '남자 어린아이', emoji: '👦', hint: '동그란 큰 머리와 작은 몸 비율로 그려요', gender: 'M', age: 'child', shirt: '#60a5fa', pants: '#3b82f6', hairColor: '#3a2d28' },
    { id: 'kid_girl', name: '여자 어린아이', emoji: '👧', hint: '양갈래 머리와 치마 비율을 잡아요', gender: 'F', age: 'child', shirt: '#f472b6', pants: '#fb7185', hairColor: '#4a3525' },
    { id: 'kid_cap', name: '모자 쓴 남자아이', emoji: '🧢', hint: '얼굴 위에 야구모자 챙을 덧붙여요', gender: 'M', age: 'child', shirt: '#4ade80', pants: '#1d4ed8', hairColor: '#2d2a32', prop: 'cap' },
    { id: 'kid_ribbon', name: '리본 단 여자아이', emoji: '🎀', hint: '머리 위 큰 리본이 포인트예요', gender: 'F', age: 'child', shirt: '#fde047', pants: '#f97316', hairColor: '#3a2d28', prop: 'ribbon' },

    { id: 'elem_boy', name: '초등 남학생', emoji: '🎒', hint: '책가방 끈과 활동적인 비율을 그려요', gender: 'M', age: 'elem', shirt: '#38bdf8', pants: '#1e3a8a', hairColor: '#1f2937', prop: 'bag' },
    { id: 'elem_girl', name: '초등 여학생', emoji: '🎒', hint: '단발머리와 책가방 끈을 표현해요', gender: 'F', age: 'elem', shirt: '#c084fc', pants: '#a855f7', hairColor: '#3a2d28', prop: 'bag' },
    { id: 'elem_wave_boy', name: '인사하는 초등 남학생', emoji: '👋', hint: '한쪽 팔을 위로 들어 반갑게 손 흔들어요', gender: 'M', age: 'elem', shirt: '#fb923c', pants: '#334155', hairColor: '#2d2a32', prop: 'wave' },
    { id: 'elem_happy_girl', name: '웃는 초등 여학생', emoji: '😊', hint: '치마와 밝은 상의로 경쾌하게 표현해요', gender: 'F', age: 'elem', shirt: '#34d399', pants: '#059669', hairColor: '#451a03', prop: 'wave' },

    { id: 'col_boy', name: '남자 대학생', emoji: '🧑‍🎓', hint: '키가 크고 단정한 캐주얼 차림으로 그려요', gender: 'M', age: 'college', shirt: '#818cf8', pants: '#1e293b', hairColor: '#1f2937', prop: 'bag' },
    { id: 'col_girl', name: '여자 대학생', emoji: '👩‍🎓', hint: '긴 머리와 전공책을 들고 있어요', gender: 'F', age: 'college', shirt: '#f9a8d4', pants: '#3b82f6', hairColor: '#451a03', prop: 'book' },
    { id: 'col_laptop', name: '노트북 든 남대생', emoji: '💻', hint: '옆에 노트북을 끼고 걷는 모습이에요', gender: 'M', age: 'college', shirt: '#2dd4bf', pants: '#334155', hairColor: '#27272a', prop: 'laptop' },
    { id: 'col_coffee', name: '커피 든 여대생', emoji: '☕', hint: '손에 따뜻한 커피 컵을 들려줘요', gender: 'F', age: 'college', shirt: '#fbbf24', pants: '#475569', hairColor: '#57361f', prop: 'coffee' },

    { id: 'adult_man', name: '성인 남성', emoji: '👨‍💼', hint: '어깨가 반듯한 정장과 넥타이를 그려요', gender: 'M', age: 'adult', shirt: '#475569', pants: '#1e293b', hairColor: '#111827', prop: 'tie' },
    { id: 'adult_woman', name: '성인 여성', emoji: '👩‍💼', hint: '단정한 블라우스와 스커트를 채색해요', gender: 'F', age: 'adult', shirt: '#f8fafc', pants: '#334155', hairColor: '#3a2d28' },
    { id: 'adult_chef', name: '요리사 남성', emoji: '👨‍🍳', hint: '높은 요리사 모자와 앞치마를 그려요', gender: 'M', age: 'adult', shirt: '#f1f5f9', pants: '#1f2937', hairColor: '#2d2a32', prop: 'chef' },
    { id: 'adult_doc', name: '의사 여성', emoji: '👩‍⚕️', hint: '하얀 가운과 청진기가 특징이에요', gender: 'F', age: 'adult', shirt: '#ffffff', pants: '#0284c7', hairColor: '#1f2937', prop: 'doctor' },

    { id: 'mid_man', name: '중년 남성', emoji: '🧔', hint: '안경과 차분한 셔츠 색으로 표현해요', gender: 'M', age: 'middle', shirt: '#0d9488', pants: '#334155', hairColor: '#475569', glasses: true, prop: 'tie' },
    { id: 'mid_woman', name: '중년 여성', emoji: '👩', hint: '부드러운 웨이브 머리와 가디건을 그려요', gender: 'F', age: 'middle', shirt: '#fb7185', pants: '#475569', hairColor: '#4b3832', glasses: true },
    { id: 'mid_apron', name: '앞치마 중년 남성', emoji: '🍳', hint: '따뜻한 색 상의 위에 앞치마를 둘러요', gender: 'M', age: 'middle', shirt: '#60a5fa', pants: '#1e293b', hairColor: '#334155', prop: 'apron' },
    { id: 'mid_flower', name: '꽃 든 중년 여성', emoji: '💐', hint: '한 손에 화사한 꽃을 들고 미소 지어요', gender: 'F', age: 'middle', shirt: '#a78bfa', pants: '#334155', hairColor: '#5c4033', prop: 'flower' },

    { id: 'elder_man', name: '할아버지', emoji: '👴', hint: '은빛 머리와 흰 수염, 지팡이를 그려요', gender: 'M', age: 'elder', shirt: '#78716c', pants: '#44403c', hairColor: '#e2e8f0', glasses: true, beard: true, prop: 'cane' },
    { id: 'elder_woman', name: '할머니', emoji: '👵', hint: '둥근 안경과 다정한 쪽진 머리를 그려요', gender: 'F', age: 'elder', shirt: '#f9a8d4', pants: '#57534e', hairColor: '#e2e8f0', glasses: true },
    { id: 'elder_walk_man', name: '산책 할아버지', emoji: '👴', hint: '편안한 조끼와 반가운 인사 포즈예요', gender: 'M', age: 'elder', shirt: '#84cc16', pants: '#475569', hairColor: '#cbd5e1', beard: true, prop: 'wave' },
    { id: 'elder_smile_woman', name: '미소 할머니', emoji: '👵', hint: '포근한 카디건과 꽃을 들려줘요', gender: 'F', age: 'elder', shirt: '#fdba74', pants: '#64748b', hairColor: '#f1f5f9', glasses: true, prop: 'flower' },
  ];

  /* ============================ 2. 운동 (28종) ============================ */
  function buildSport(spec) {
    const { id, name, emoji, hint, sport, shirt, pants, hair = '#2d2a32', pose = 'main' } = spec;
    const isSwim = sport === 'swim';
    const isBike = sport === 'bike';

    const sketch = [
      H.circle(isSwim ? 120 : 195, isSwim ? 185 : 105, 30),
      H.line(isSwim ? 120 : 195, isSwim ? 185 : 135, isSwim ? 280 : 190, isSwim ? 215 : 230),
      H.circle(285, isSwim ? 265 : 275, 22),
    ];

    const parts = [];

    if (isSwim) {
      parts.push(
        F(H.rrect(20, 60, 360, 280, 22), '#e0f2fe'),
        O('M20 220Q70 202 120 220T220 220T320 220Q350 228 380 220V340H20Z', '#38bdf8'),
        O('M135 205L255 198L248 232L135 224Z', shirt),
        O(pose === 'main' ? 'M140 198L205 148L216 158L152 208Z' : 'M150 202L96 155L108 144L162 194Z', '#ffd8b8'),
        D('M252 204L320 192L322 206L250 220Z', '#ffd8b8'),
        O(H.circle(116, 190, 28), '#ffd8b8'),
        O('M88 186A28 28 0 0 1 144 186Z', shirt),
        ...faceParts(116, 192, 26, { glasses: true, browColor: hair }),
        D('M45 256Q90 242 135 256M220 264Q270 250 320 264', null, { sc: '#ffffff', w: 3.5 })
      );
      return {
        id, name, emoji, cat: 'sports', fx: ['waves', 'sparkle'], hint, sketch, parts,
        finish: [HL('M65 288Q110 278 155 288', '#ffffff', 0.75, 3), Sh(H.ellipse(200, 232, 80, 12), '#0369a1', 0.25)],
      };
    }

    if (isBike) {
      parts.push(
        D(H.ellipse(200, 336, 130, 12), '#e2e8f0'),
        O(H.circle(115, 282, 46), null, { sc: '#1e293b', w: 6 }),
        O(H.circle(285, 282, 46), null, { sc: '#1e293b', w: 6 }),
        D(H.circle(115, 282, 10), '#94a3b8'), D(H.circle(285, 282, 10), '#94a3b8'),
        O('M115 282L185 210L258 210L285 282M185 210L202 282L115 282M202 282L258 210', null, { sc: pose === 'mtb' ? '#16a34a' : '#ef4444', w: 5 }),
        D('M248 188H274M168 194H198', null, { sc: '#334155', w: 5 }),
        O('M170 202L196 246L176 286L160 282L176 246L158 212Z', pants),
        O('M162 142L214 148L204 210L156 202Z', shirt),
        O('M198 152L254 188L246 198L190 166Z', '#ffd8b8'),
        O(H.circle(206, 114, 28), '#ffd8b8'),
        ...faceParts(206, 114, 26, { glasses: pose === 'mtb', browColor: hair }),
        O('M176 110A30 26 0 0 1 236 110Z', pose === 'mtb' ? '#f97316' : '#38bdf8')
      );
      return {
        id, name, emoji, cat: 'sports', fx: ['sparkle'], hint, sketch, parts,
        finish: [HL('M60 150H96M45 180H86', '#94a3b8', 0.65, 3), Sh(H.circle(115, 282, 36), '#ffffff', 0.25)],
      };
    }

    // 일반 역동적 스포츠 포즈
    parts.push(D(H.ellipse(200, 340, 96, 12), '#e2e8f0'));

    // 팔·다리 (종목/포즈에 따른 동작)
    const kick = sport === 'soccer' || sport === 'taekwondo';
    const jump = sport === 'volleyball' || sport === 'basketball' || sport === 'handball';
    const swing = sport === 'badminton' || sport === 'baseball' || sport === 'golf' || sport === 'tennis' || sport === 'pingpong';

    parts.push(
      O(kick ? 'M172 224L154 328L174 332L190 230Z' : 'M172 224L148 326L168 330L190 230Z', pants),
      O(kick ? 'M210 222L284 266L272 284L198 238Z' : 'M208 224L244 322L224 330L192 232Z', pants),
      O(H.ellipse(162, 332, 16, 8), sport === 'taekwondo' ? '#ffd8b8' : '#1e293b'),
      O(H.ellipse(kick ? 282 : 236, kick ? 276 : 328, 16, 8), sport === 'taekwondo' ? '#ffd8b8' : '#1e293b'),
      O(H.rrect(164, 138, 72, 92, 18), shirt),
      O(jump ? 'M168 148L124 96L138 86L178 140Z' : 'M168 148L124 196L138 206L178 158Z', '#ffd8b8'),
      O(swing || jump ? 'M232 148L278 96L290 108L240 162Z' : 'M232 148L282 184L272 198L224 162Z', '#ffd8b8')
    );

    if (sport === 'taekwondo') {
      parts.push(D(H.rect(164, 198, 72, 12), '#111827'));
    }

    // 머리 & 얼굴
    parts.push(
      O(H.circle(200, 104, 30), '#ffd8b8'),
      ...faceParts(200, 104, 28, { smile: sport === 'boxing' ? 'determined' : 'happy', browColor: hair }),
      O(`M170 98A30 30 0 0 1 230 98Q210 82 200 88Q190 82 170 98Z`, hair)
    );

    // 종목별 공·장비
    if (sport === 'soccer') {
      parts.push(O(H.circle(304, 294, 24), '#ffffff'), D(H.star(304, 294, 10, 6, 5), '#1e293b'));
    } else if (sport === 'volleyball') {
      parts.push(O(H.circle(292, 82, 24), '#fef08a'), D('M272 74Q292 88 312 74M276 94Q292 80 308 94', null, { sc: '#2563eb', w: 2.5 }));
    } else if (sport === 'basketball') {
      parts.push(O(H.circle(296, 88, 25), '#f97316'), D('M271 88H321M296 63V113', null, { sc: '#7c2d12', w: 2.2 }));
    } else if (sport === 'badminton') {
      parts.push(D(H.line(282, 102, 316, 68), null, { sc: '#475569', w: 4 }), O(H.ellipse(328, 56, 18, 24), '#e0f2fe'), D(H.poly(312, 118, 326, 104, 330, 122), '#ffffff'));
    } else if (sport === 'baseball') {
      parts.push(O('M276 106L342 54L348 64L284 114Z', '#d97706'), O(H.circle(110, 134, 14), '#ffffff'), D('M102 126Q110 134 102 142', null, { sc: '#ef4444', w: 2 }));
    } else if (sport === 'handball') {
      parts.push(O(H.circle(292, 92, 20), '#38bdf8'), D(H.circle(292, 92, 10), '#0284c7'));
    } else if (sport === 'golf') {
      parts.push(D(H.line(276, 112, 328, 322), null, { sc: '#64748b', w: 4 }), O(H.rrect(320, 316, 26, 12, 4), '#1e293b'), O(H.circle(260, 330, 10), '#ffffff'));
    } else if (sport === 'boxing') {
      parts.push(O(H.circle(124, 198, 22), '#ef4444'), O(H.circle(282, 184, 24), '#ef4444'));
    } else if (sport === 'tennis') {
      parts.push(D(H.line(282, 102, 314, 70), null, { sc: '#16a34a', w: 4 }), O(H.ellipse(326, 58, 20, 26), '#fef08a'), O(H.circle(110, 130, 12), '#a3e635'));
    } else if (sport === 'pingpong') {
      parts.push(O(H.circle(296, 86, 20), '#ef4444'), O(H.circle(116, 130, 10), '#ffffff'));
    } else if (sport === 'ski') {
      parts.push(O(H.line(120, 336, 290, 336), null, { sc: '#2563eb', w: 6 }), D(H.line(126, 200, 96, 328), null, { sc: '#475569', w: 3 }));
    }

    return {
      id, name, emoji, cat: 'sports', fx: ['sparkle'], hint, sketch, parts,
      finish: [HL('M174 148V184', '#ffffff', 0.4, 3), Sh(H.rrect(206, 146, 24, 76, 8), '#000000', 0.1)],
    };
  }

  const SPORTS_SPECS = [
    { id: 'sp_soccer', name: '축구 슛', emoji: '⚽', hint: '다리를 크게 뻗어 공을 차는 동작이에요', sport: 'soccer', shirt: '#ef4444', pants: '#1e293b' },
    { id: 'sp_soccer_gk', name: '축구 골키퍼', emoji: '⚽', hint: '공을 막아내는 역동적인 자세를 그려요', sport: 'soccer', shirt: '#facc15', pants: '#0f172a' },
    { id: 'sp_volley', name: '배구 스파이크', emoji: '🏐', hint: '점프하며 팔을 높이 뻗어 스파이크해요', sport: 'volleyball', shirt: '#3b82f6', pants: '#1e3a8a' },
    { id: 'sp_volley_rec', name: '배구 리시브', emoji: '🏐', hint: '두 손을 모아 공을 받아내는 동작이에요', sport: 'volleyball', shirt: '#06b6d4', pants: '#1e293b' },
    { id: 'sp_basket', name: '농구 슛', emoji: '🏀', hint: '한 손으로 공을 높이 띄워 슛을 던져요', sport: 'basketball', shirt: '#f97316', pants: '#7c2d12' },
    { id: 'sp_basket_drib', name: '농구 드리블', emoji: '🏀', hint: '무릎을 낮춰 공을 튕기며 달려요', sport: 'basketball', shirt: '#ef4444', pants: '#1f2937' },
    { id: 'sp_badminton', name: '배드민턴 스매시', emoji: '🏸', hint: '라켓을 높이 휘둘러 셔틀콕을 쳐요', sport: 'badminton', shirt: '#22c55e', pants: '#14532d' },
    { id: 'sp_badminton_srv', name: '배드민턴 서브', emoji: '🏸', hint: '가볍게 무릎을 굽혀 서브를 넣어요', sport: 'badminton', shirt: '#38bdf8', pants: '#0f172a' },
    { id: 'sp_baseball', name: '야구 홈런 스윙', emoji: '⚾', hint: '배트를 힘차게 휘두르는 타자예요', sport: 'baseball', shirt: '#f8fafc', pants: '#1d4ed8' },
    { id: 'sp_baseball_pit', name: '야구 투수', emoji: '⚾', hint: '다리를 들어 올리고 공을 던져요', sport: 'baseball', shirt: '#e2e8f0', pants: '#dc2626' },
    { id: 'sp_handball', name: '핸드볼 점프슛', emoji: '🤾', hint: '공을 쥐고 높이 뛰어올라 던져요', sport: 'handball', shirt: '#a855f7', pants: '#3b0764' },
    { id: 'sp_handball_pass', name: '핸드볼 패스', emoji: '🤾', hint: '어깨를 틀어 빠르게 패스해요', sport: 'handball', shirt: '#ec4899', pants: '#334155' },
    { id: 'sp_golf', name: '골프 드라이버 샷', emoji: '⛳', hint: '길게 뻗은 클럽과 중심 이동을 그려요', sport: 'golf', shirt: '#10b981', pants: '#f1f5f9' },
    { id: 'sp_golf_putt', name: '골프 퍼팅', emoji: '⛳', hint: '고개를 숙이고 공을 조준해요', sport: 'golf', shirt: '#0ea5e9', pants: '#334155' },
    { id: 'sp_swim', name: '수영 자유형', emoji: '🏊', hint: '물결을 가르며 힘차게 팔을 저어요', sport: 'swim', shirt: '#2563eb', pants: '#1d4ed8', pose: 'main' },
    { id: 'sp_swim_back', name: '수영 접영·배영', emoji: '🏊', hint: '물보라와 팔 동작을 시원하게 그려요', sport: 'swim', shirt: '#ec4899', pants: '#be185d', pose: 'alt' },
    { id: 'sp_bike', name: '로드 라이딩', emoji: '🚴', hint: '두 바퀴와 삼각형 프레임부터 잡아요', sport: 'bike', shirt: '#ef4444', pants: '#1e293b', pose: 'road' },
    { id: 'sp_bike_mtb', name: '산악 라이딩', emoji: '🚵', hint: '헬멧과 고글을 쓰고 힘차게 달려요', sport: 'bike', shirt: '#22c55e', pants: '#14532d', pose: 'mtb' },
    { id: 'sp_boxing', name: '복싱 펀치', emoji: '🥊', hint: '빨간 글러브를 끼고 앞주먹을 뻗어요', sport: 'boxing', shirt: '#dc2626', pants: '#1e293b' },
    { id: 'sp_boxing_guard', name: '복싱 가드', emoji: '🥊', hint: '두 글러브를 얼굴 앞에 세워 방어해요', sport: 'boxing', shirt: '#2563eb', pants: '#0f172a' },
    { id: 'sp_tkd', name: '태권도 발차기', emoji: '🥋', hint: '도복과 검은 띠, 높이 뻗은 발차기예요', sport: 'taekwondo', shirt: '#ffffff', pants: '#f8fafc' },
    { id: 'sp_tkd_punch', name: '태권도 정권 지르기', emoji: '🥋', hint: '기합과 함께 반듯하게 주먹을 질러요', sport: 'taekwondo', shirt: '#f8fafc', pants: '#e2e8f0' },
    { id: 'sp_run', name: '달리기', emoji: '🏃', hint: '팔과 다리를 크게 교차해 달려요', sport: 'run', shirt: '#facc15', pants: '#1e293b' },
    { id: 'sp_yoga', name: '요가 나무 자세', emoji: '🧘', hint: '균형을 잡고 두 팔을 위로 모아요', sport: 'volleyball', shirt: '#c084fc', pants: '#4c1d95' },
    { id: 'sp_tennis', name: '테니스 스윙', emoji: '🎾', hint: '노란 테니스 공을 향해 라켓을 휘둘러요', sport: 'tennis', shirt: '#4ade80', pants: '#ffffff' },
    { id: 'sp_pingpong', name: '탁구 스매시', emoji: '🏓', hint: '작은 탁구채로 빠르게 공을 넘겨요', sport: 'pingpong', shirt: '#fb7185', pants: '#1e293b' },
    { id: 'sp_skate', name: '피겨 스케이트', emoji: '⛸️', hint: '얼음 위에서 우아하게 균형을 잡아요', sport: 'run', shirt: '#93c5fd', pants: '#3b82f6' },
    { id: 'sp_ski', name: '스키 활강', emoji: '⛷️', hint: '눈밭 위를 내려가는 역동적인 자세예요', sport: 'ski', shirt: '#f97316', pants: '#1e293b' },
  ];

  /* ============================ 3. 과일 (28종) ============================ */
  function buildFruit(spec) {
    const { id, name, emoji, hint, shape, c1, c2 = '#16a34a' } = spec;
    const sketch = [H.circle(200, 210, 96), H.line(200, 90, 200, 330)];
    const parts = [D(H.ellipse(200, 326, 86, 12), '#e2e8f0')];
    const finish = [HL('M146 168Q158 148 180 144', '#ffffff', 0.65, 5), Sh(H.ellipse(230, 250, 36, 48), '#000000', 0.14)];

    if (shape === 'apple') {
      parts.push(
        O('M200 138C152 114 102 154 114 224C122 278 162 316 200 306C238 316 278 278 286 224C298 154 248 114 200 138Z', c1),
        D('M200 138Q204 106 214 96', null, { sc: '#78350f', w: 6 }),
        O('M206 118Q242 94 260 120Q234 140 206 118Z', c2)
      );
    } else if (shape === 'banana') {
      sketch.splice(0, 2, H.line(90, 260, 310, 140));
      parts.push(
        O('M92 246Q176 318 308 170Q318 148 296 134Q216 244 106 226Q86 232 92 246Z', c1),
        D('M296 134L312 120L320 128L308 146Z', '#78350f')
      );
    } else if (shape === 'strawberry') {
      parts.push(
        O('M200 136C140 136 114 188 146 254C166 296 186 316 200 316C214 316 234 296 254 254C286 188 260 136 200 136Z', c1),
        O('M146 140L174 120L200 134L226 120L254 140L224 152L200 142L176 152Z', '#22c55e'),
        D(H.circle(172, 190, 3), '#fde047'), D(H.circle(200, 184, 3), '#fde047'), D(H.circle(228, 192, 3), '#fde047'),
        D(H.circle(182, 228, 3), '#fde047'), D(H.circle(218, 228, 3), '#fde047'), D(H.circle(200, 268, 3), '#fde047')
      );
    } else if (shape === 'grape') {
      const pts = [[164, 174], [200, 174], [236, 174], [148, 212], [184, 212], [216, 212], [252, 212], [168, 250], [200, 250], [232, 250], [184, 286], [216, 286], [200, 314]];
      parts.push(D('M200 136V102', null, { sc: '#78350f', w: 6 }), O('M202 118Q242 96 258 122Q232 142 202 118Z', '#22c55e'));
      pts.forEach(([x, y]) => parts.push(O(H.circle(x, y, 22), c1)));
    } else if (shape === 'watermelon') {
      parts.push(
        O(H.circle(200, 206, 102), c1),
        D('M152 118Q174 206 152 294M200 104V308M248 118Q226 206 248 294', null, { sc: c2, w: 9 })
      );
    } else if (shape === 'slice') {
      parts.push(
        O('M92 214A108 108 0 0 0 308 214Z', '#16a34a'),
        D('M106 214A94 94 0 0 0 294 214Z', '#ffffff'),
        O('M114 214A86 86 0 0 0 286 214Z', c1),
        D(H.circle(164, 246, 3.5), '#1e293b'), D(H.circle(200, 260, 3.5), '#1e293b'), D(H.circle(236, 246, 3.5), '#1e293b')
      );
    } else if (shape === 'cherry') {
      parts.push(
        D('M200 104Q168 156 156 226M200 104Q232 156 244 226', null, { sc: '#15803d', w: 5 }),
        O('M200 104Q240 84 256 112Q228 126 200 104Z', '#22c55e'),
        O(H.circle(152, 254, 46), c1),
        O(H.circle(248, 254, 46), c1)
      );
    } else if (shape === 'pineapple') {
      parts.push(
        O('M176 146L150 92L186 122L200 78L214 122L250 92L224 146Z', '#16a34a'),
        O(H.ellipse(200, 232, 66, 84), c1),
        D('M152 178L248 274M142 222L224 304M176 154L258 236M248 178L152 274M258 222L176 304M224 154L142 236', null, { sc: '#b45309', w: 2.5 })
      );
    } else if (shape === 'kiwi' || shape === 'avocado') {
      parts.push(
        O(H.ellipse(200, 214, 78, 96), c2),
        O(H.ellipse(200, 214, 66, 84), c1),
        O(H.circle(200, shape === 'avocado' ? 242 : 214, shape === 'avocado' ? 28 : 20), shape === 'avocado' ? '#78350f' : '#fef9c3')
      );
    } else if (shape === 'pear') {
      parts.push(
        O('M200 120C172 120 162 156 154 190C140 220 128 242 136 276C146 312 254 312 264 276C272 242 260 220 246 190C238 156 228 120 200 120Z', c1),
        D('M200 120Q204 94 214 86', null, { sc: '#78350f', w: 5 }),
        O('M204 102Q236 86 248 108Q226 122 204 102Z', '#22c55e')
      );
    } else {
      // round / citrus / peach / mango / berry / tomato
      parts.push(
        O(H.ellipse(200, 214, shape === 'lemon' || shape === 'mango' ? 96 : 88, shape === 'lemon' ? 68 : 86), c1),
        D('M200 128Q206 102 214 96', null, { sc: '#78350f', w: 5 }),
        O('M204 112Q238 92 254 116Q228 134 204 112Z', c2)
      );
      if (shape === 'peach') {
        parts.push(D('M200 138Q184 204 200 286', null, { sc: '#f43f5e', w: 3 }));
      }
    }

    return { id, name, emoji, cat: 'fruit', fx: ['sparkle'], hint, sketch, parts, finish };
  }

  const FRUIT_SPECS = [
    { id: 'fr_apple', name: '빨간 사과', emoji: '🍎', hint: '둥근 하트 모양 윤곽으로 사과를 잡아요', shape: 'apple', c1: '#ef4444' },
    { id: 'fr_green_apple', name: '풋사과', emoji: '🍏', hint: '상큼한 연두색으로 사과를 채색해요', shape: 'apple', c1: '#86efac' },
    { id: 'fr_banana', name: '바나나', emoji: '🍌', hint: '부드러운 초승달 곡선을 겹쳐 그려요', shape: 'banana', c1: '#fde047' },
    { id: 'fr_strawberry', name: '딸기', emoji: '🍓', hint: '동글한 역삼각형과 노란 씨앗을 찍어요', shape: 'strawberry', c1: '#f43f5e' },
    { id: 'fr_grape', name: '포도', emoji: '🍇', hint: '동그란 알맹이를 역삼각형으로 쌓아요', shape: 'grape', c1: '#9333ea' },
    { id: 'fr_green_grape', name: '청포도', emoji: '🍇', hint: '투명한 연두빛 알맹이를 포개어 그려요', shape: 'grape', c1: '#a3e635' },
    { id: 'fr_watermelon', name: '수박', emoji: '🍉', hint: '큰 원에 지그재그 줄무늬를 넣어요', shape: 'watermelon', c1: '#22c55e', c2: '#14532d' },
    { id: 'fr_watermelon_slice', name: '수박 조각', emoji: '🍉', hint: '반달 모양에 빨간 과육과 씨를 그려요', shape: 'slice', c1: '#ef4444' },
    { id: 'fr_orange', name: '오렌지', emoji: '🍊', hint: '동그란 원 위에 초록 잎을 얹어요', shape: 'round', c1: '#fb923c' },
    { id: 'fr_tangerine', name: '제주 귤', emoji: '🍊', hint: '납작 동그란 주황빛 귤을 그려요', shape: 'round', c1: '#f97316' },
    { id: 'fr_lemon', name: '레몬', emoji: '🍋', hint: '양끝이 살짝 뾰족한 타원으로 시작해요', shape: 'lemon', c1: '#fde047' },
    { id: 'fr_peach', name: '복숭아', emoji: '🍑', hint: '가운데 살짝 파인 곡선이 포인트예요', shape: 'peach', c1: '#fda4af' },
    { id: 'fr_cherry', name: '체리', emoji: '🍒', hint: '쌍둥이 두 알을 V자 줄기로 연결해요', shape: 'cherry', c1: '#e11d48' },
    { id: 'fr_pineapple', name: '파인애플', emoji: '🍍', hint: '뾰족한 잎사귀와 마름모 격자를 그려요', shape: 'pineapple', c1: '#facc15' },
    { id: 'fr_kiwi', name: '키위 단면', emoji: '🥝', hint: '갈색 껍질 안쪽의 상큼한 초록 속살이에요', shape: 'kiwi', c1: '#84cc16', c2: '#92400e' },
    { id: 'fr_mango', name: '망고', emoji: '🥭', hint: '노란빛과 주황빛이 도는 타원 과일이에요', shape: 'mango', c1: '#fbbf24' },
    { id: 'fr_pear', name: '배', emoji: '🍐', hint: '위쪽은 좁고 아래쪽은 둥근 물방울 모양이에요', shape: 'pear', c1: '#fef08a' },
    { id: 'fr_melon', name: '멜론', emoji: '🍈', hint: '연두색 둥근 멜론에 그물 무늬를 넣어요', shape: 'watermelon', c1: '#bef264', c2: '#65a30d' },
    { id: 'fr_blueberry', name: '블루베리', emoji: '🫐', hint: '작은 파란 알맹이들을 옹기종기 모아요', shape: 'grape', c1: '#3b82f6' },
    { id: 'fr_avocado', name: '아보카도', emoji: '🥑', hint: '가운데 둥근 갈색 씨앗을 채색해요', shape: 'avocado', c1: '#bef264', c2: '#15803d' },
    { id: 'fr_tomato', name: '방울토마토', emoji: '🍅', hint: '동글동글 반짝이는 빨간 열매예요', shape: 'round', c1: '#ef4444' },
    { id: 'fr_coconut', name: '코코넛', emoji: '🥥', hint: '단단한 갈색 껍질과 하얀 속살을 그려요', shape: 'kiwi', c1: '#f8fafc', c2: '#78350f' },
    { id: 'fr_persimmon', name: '홍시 감', emoji: '🍊', hint: '주황빛 동근 감과 꼭지를 표현해요', shape: 'peach', c1: '#ea580c' },
    { id: 'fr_fig', name: '무화과', emoji: '🟣', hint: '물방울 모양 보라빛 과일을 그려요', shape: 'pear', c1: '#7e22ce' },
    { id: 'fr_papaya', name: '파파야', emoji: '🥭', hint: '주황빛이 도는 길쭉한 열대 과일이에요', shape: 'mango', c1: '#fb923c' },
    { id: 'fr_raspberry', name: '라즈베리', emoji: '🍓', hint: '작고 붉은 산딸기를 둥글게 채워요', shape: 'strawberry', c1: '#e11d48' },
    { id: 'fr_lime', name: '라임', emoji: '🍋', hint: '진한 초록빛 타원형 상큼한 라임이에요', shape: 'lemon', c1: '#4ade80' },
    { id: 'fr_pomegranate', name: '석류', emoji: '🍎', hint: '짙은 붉은빛의 둥근 석류를 그려요', shape: 'apple', c1: '#be123c' },
  ];

  PEOPLE_SPECS.forEach((s) => OBJS.push(buildPerson(s)));
  SPORTS_SPECS.forEach((s) => OBJS.push(buildSport(s)));
  FRUIT_SPECS.forEach((s) => OBJS.push(buildFruit(s)));
})();
