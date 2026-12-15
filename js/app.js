/* maumdaero 드로잉 - 앱 (화면 전환, 영상 보기, 직접 그리기, 작품첩) */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = MDEngine, STAGES = E.STAGES;
  const ORDER = ['house', 'mountain', 'tree', 'sea', 'sun', 'moon', 'star', 'fridge', 'school', 'hospital', 'park', 'library', 'cinema', 'department', 'traders', 'car', 'glasses', 'shoe', 'pencil', 'sofa'];
  const OBJS = [
    ...ORDER.map((id) => MD_OBJECTS.find((o) => o.id === id)).filter(Boolean),
    ...MD_OBJECTS.filter((o) => !ORDER.includes(o.id)),
  ];
  const byId = (id) => OBJS.find((o) => o.id === id);
  const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const GKEY = 'maumdaero.gallery.v1';

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  function download(href, name) {
    const a = document.createElement('a');
    a.href = href; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* =============================== 홈 =============================== */
  const hero = new MDPlayer($('#heroCanvas'));
  let heroIdx = 0;
  hero.speed = 1.6;
  hero.onEnd = () => setTimeout(() => {
    if (!hero.active) return;
    heroIdx = (heroIdx + 1) % OBJS.length;
    hero.load(OBJS[heroIdx]); hero.play();
  }, 900);

  function buildHome() {
    const grid = $('#objGrid');
    grid.innerHTML = '';
    OBJS.forEach((o) => {
      const a = document.createElement('a');
      a.className = 'obj-card';
      a.href = `#/learn/${o.id}`;
      a.dataset.cat = o.cat;
      a.innerHTML = `<canvas width="300" height="300" aria-hidden="true"></canvas>
        <div class="obj-info"><b><span>${o.emoji}</span> ${o.name}</b><small>${o.hint}</small></div>
        <span class="obj-go">영상 보기 ▶</span>`;
      grid.appendChild(a);
    });
    // 썸네일은 나눠서 그려 첫 화면이 멈추지 않게
    const cards = $$('.obj-card canvas', grid);
    let i = 0;
    const next = () => {
      for (let batch = 0; batch < 4 && i < cards.length; batch++, i++) {
        E.render(cards[i].getContext('2d'), OBJS[i], 1e9, { scale: 0.75 });
      }
      if (i < cards.length) setTimeout(next, 0);
    };
    next();
  }
  $$('.filters .chip').forEach((b) => b.addEventListener('click', () => {
    $$('.filters .chip').forEach((x) => x.classList.toggle('active', x === b));
    const c = b.dataset.cat;
    $$('.obj-card').forEach((card) => (card.hidden = c !== 'all' && card.dataset.cat !== c));
  }));

  /* ============================ 영상 보기 ============================ */
  const player = new MDPlayer($('#playerCanvas'));
  let learnObj = null, scrubbing = false;

  function showLearn(obj) {
    learnObj = obj;
    player.load(obj);
    $('#learnTitle').textContent = obj.name;
    $('#learnEmoji').textContent = obj.emoji;
    $('#learnHint').textContent = obj.hint;
    $('#goDraw').href = `#/draw/${obj.id}`;
    const m = player.model;
    // 타임라인 단계 표시
    const marks = $('#stageMarks');
    marks.innerHTML = '';
    STAGES.forEach((s) => {
      const st = m.stages[s.key];
      const d = document.createElement('button');
      d.className = 'mark';
      d.style.left = (st.start / m.total) * 100 + '%';
      d.style.width = (Math.max(0.3, st.end - st.start) / m.total) * 100 + '%';
      d.style.background = s.color;
      d.title = s.name;
      d.addEventListener('click', () => { player.seek(st.start); player.play(); });
      marks.appendChild(d);
    });
    // 단계 목록
    const list = $('#stageList');
    list.innerHTML = '';
    STAGES.forEach((s, i) => {
      const li = document.createElement('li');
      li.style.setProperty('--c', s.color);
      li.innerHTML = `<button><span class="num">${i + 1}</span><span class="ico">${s.icon}</span><span class="txt"><b>${s.name}</b><small>${i === 0 ? obj.hint + ' · ' : ''}${s.tip}</small></span></button>`;
      li.querySelector('button').addEventListener('click', () => { player.seek(m.stages[s.key].start); player.play(); });
      list.appendChild(li);
    });
    player.start();
    player.play();
  }
  player.onTick = (t) => {
    if (!player.model) return;
    if (!scrubbing) $('#scrub').value = Math.round((t / player.total) * 1000);
    $('#timeLabel').textContent = `${fmt(t)} / ${fmt(player.total)}`;
    const i = E.stageIndex(player.model, t);
    $$('#stageList li').forEach((li, k) => { li.classList.toggle('active', k === i); li.classList.toggle('done', k < i || t >= player.model.stages.finish.end); });
    const label = player.playing ? '❚❚' : '▶';
    if ($('#playBtn').textContent !== label) $('#playBtn').textContent = label;
    $('#bigPlay').hidden = player.playing || player.recording;
  };
  $('#playBtn').addEventListener('click', () => player.toggle());
  $('#bigPlay').addEventListener('click', () => player.play());
  $('#playerCanvas').addEventListener('click', () => { if (!player.recording) player.toggle(); });
  $('#restartBtn').addEventListener('click', () => { player.seek(0); player.play(); });
  $('#speedSel').addEventListener('change', (e) => (player.speed = +e.target.value));
  $('#loopChk').addEventListener('change', (e) => (player.loop = e.target.checked));
  const scrub = $('#scrub');
  scrub.addEventListener('input', () => { scrubbing = true; player.pause(); player.seek((scrub.value / 1000) * player.total); });
  scrub.addEventListener('change', () => (scrubbing = false));
  const step = (d) => {
    const i = OBJS.indexOf(learnObj);
    location.hash = `#/learn/${OBJS[(i + d + OBJS.length) % OBJS.length].id}`;
  };
  $('#prevObj').addEventListener('click', () => step(-1));
  $('#nextObj').addEventListener('click', () => step(1));
  $('#recordBtn').addEventListener('click', async () => {
    if (!MDPlayer.supportsRecording()) { toast('이 브라우저는 동영상 저장을 지원하지 않아요. 크롬에서 열어 주세요.'); return; }
    const btn = $('#recordBtn');
    btn.disabled = true;
    $('#recBadge').hidden = false;
    toast('🎬 처음부터 끝까지 녹화하고 있어요. 잠시만 기다려 주세요!');
    try {
      const { blob, ext } = await player.record();
      const url = URL.createObjectURL(blob);
      download(url, `maumdaero-${learnObj.name}-그리기.${ext}`);
      setTimeout(() => URL.revokeObjectURL(url), 10000);
      toast('✅ 동영상을 저장했어요!');
    } catch (e) {
      console.error(e);
      toast('동영상 저장에 실패했어요.');
    }
    btn.disabled = false;
    $('#recBadge').hidden = true;
  });

  /* ============================ 직접 그리기 ============================ */
  const board = new MDDraw({ guide: $('#guideCanvas'), user: $('#userCanvas'), live: $('#liveCanvas'), fx: $('#fxCanvas') });
  const BASE = ['#2d2a32', '#8f96a3', '#ffffff', '#ff5b5b', '#ff9124', '#ffd23f', '#7ed957', '#2fb36b', '#3fb4ff', '#4f6bff', '#b07cff', '#ff8fb1', '#8b5a2b', '#f3d9a0'];
  const PRESET = {
    sketch: { tool: 'pencil', color: '#8f96a3', size: 4 },
    outline: { tool: 'pen', color: '#2d2a32', size: 6 },
    detail: { tool: 'pen', color: '#2d2a32', size: 4 },
    color: { tool: 'fill', color: null, size: 10 },
    finish: { tool: 'brush', color: '#ffffff', size: 6 },
  };
  const mini = $('#miniCanvas'), miniCtx = mini.getContext('2d');
  let drawObj = undefined, stepIdx = 0, miniRaf = null;

  function setTool(t) {
    board.tool = t;
    $$('#toolBtns .tool').forEach((b) => b.classList.toggle('active', b.dataset.tool === t));
    $('#board').dataset.tool = t;
  }
  function setColor(c) {
    board.color = c;
    $('#colorPick').value = c;
    $$('.palette .sw').forEach((s) => s.classList.toggle('active', s.dataset.c === c));
    updateSizeDot();
  }
  function setSize(s) { board.size = s; $('#sizeRange').value = s; updateSizeDot(); }
  function updateSizeDot() {
    const d = $('#sizeDot');
    const px = Math.max(4, Math.min(30, board.size));
    d.style.width = d.style.height = px + 'px';
    d.style.background = board.color;
  }
  function swatches(el, colors) {
    el.innerHTML = '';
    colors.forEach((c) => {
      const b = document.createElement('button');
      b.className = 'sw'; b.dataset.c = c; b.style.background = c; b.title = c;
      b.setAttribute('aria-label', `색 ${c}`);
      b.addEventListener('click', () => { setColor(c); if (board.tool === 'eraser') setTool('pen'); });
      el.appendChild(b);
    });
  }
  swatches($('#basePalette'), BASE);

  function showDraw(obj) {
    const changed = drawObj !== obj;
    if (changed) {
      if (board.dirty && drawObj !== undefined && !confirm('지금 그림을 지우고 새로 시작할까요?')) {
        location.hash = drawObj ? `#/draw/${drawObj.id}` : '#/draw/free';
        return;
      }
      drawObj = obj;
      board.setMagic(false);
      $('#magicBtn').classList.remove('on');
      board.load(obj);
    }
    $('#drawTitle').textContent = obj ? `${obj.emoji} ${obj.name} 따라 그리기` : '🖍️ 자유 그리기';
    $('#drawBack').href = obj ? `#/learn/${obj.id}` : '#/';
    $('#stepTabs').hidden = $('#stepCard').hidden = $('#guideCard').hidden = !obj;
    $('#objPalLabel').hidden = $('#objPalette').hidden = !obj;
    if (obj) {
      swatches($('#objPalette'), E.build(obj).palette);
      const tabs = $('#stepTabs');
      tabs.innerHTML = '';
      STAGES.forEach((s, i) => {
        const b = document.createElement('button');
        b.className = 'step-tab';
        b.style.setProperty('--c', s.color);
        b.innerHTML = `<span class="num">${i + 1}</span>${s.icon} ${s.name}`;
        b.addEventListener('click', () => selectStep(i));
        tabs.appendChild(b);
      });
      selectStep(changed ? 0 : stepIdx, !changed);
      startMini();
    } else {
      stopMini();
      setTool('pen'); setColor('#2d2a32'); setSize(6);
    }
    updateButtons();
  }
  function selectStep(i, keepTool) {
    stepIdx = i;
    const s = STAGES[i];
    board.setStage(s.key);
    $$('#stepTabs .step-tab').forEach((b, k) => { b.classList.toggle('active', k === i); b.classList.toggle('done', k < i); });
    $('#stepTitle').innerHTML = `<span style="color:${s.color}">${i + 1}단계</span> ${s.icon} ${s.name}`;
    $('#stepTip').textContent = (i === 0 ? drawObj.hint + '. ' : '') + s.tip;
    $('#prevStep').disabled = i === 0;
    $('#nextStep').textContent = i === STAGES.length - 1 ? '🪄 생동감 마법!' : '다음 단계 →';
    const p = PRESET[s.key];
    if (!keepTool) {
      setTool(p.tool);
      setColor(p.color || E.build(drawObj).palette[0] || '#ff5b5b');
      setSize(p.size);
    }
    miniStart = performance.now();
  }
  $('#prevStep').addEventListener('click', () => stepIdx > 0 && selectStep(stepIdx - 1));
  $('#nextStep').addEventListener('click', () => {
    if (stepIdx < STAGES.length - 1) selectStep(stepIdx + 1);
    else toggleMagic(true);
  });

  let miniStart = 0;
  function startMini() {
    if (miniRaf) return;
    let fxT = 0, last = performance.now();
    const loop = (now) => {
      fxT += (now - last) / 1000; last = now;
      if (drawObj) {
        const m = E.build(drawObj), st = m.stages[STAGES[stepIdx].key];
        const span = Math.max(0.5, st.end - st.start) + 1.6;
        const t = st.start - 0.2 + (((now - miniStart) / 1000) % span);
        E.render(miniCtx, drawObj, Math.min(t, st.end + 0.01), { scale: mini.width / 400, cursor: true, fxTime: STAGES[stepIdx].key === 'finish' ? fxT : null });
      }
      miniRaf = requestAnimationFrame(loop);
    };
    miniRaf = requestAnimationFrame(loop);
  }
  function stopMini() { cancelAnimationFrame(miniRaf); miniRaf = null; }

  $$('#toolBtns .tool').forEach((b) => b.addEventListener('click', () => setTool(b.dataset.tool)));
  $('#sizeRange').addEventListener('input', (e) => setSize(+e.target.value));
  $('#colorPick').addEventListener('input', (e) => setColor(e.target.value));
  $('#guideRange').addEventListener('input', (e) => board.setGuideOpacity(e.target.value / 100));
  $('#assistChk').addEventListener('change', (e) => (board.assist = e.target.checked));

  function updateButtons() {
    $('#undoBtn').disabled = !board.undoStack.length;
    $('#redoBtn').disabled = !board.redoStack.length;
  }
  board.onChange = updateButtons;
  $('#undoBtn').addEventListener('click', () => board.undo());
  $('#redoBtn').addEventListener('click', () => board.redo());
  $('#clearBtn').addEventListener('click', () => { if (!board.isEmpty() && confirm('그림을 모두 지울까요?')) board.clear(); });
  document.addEventListener('keydown', (e) => {
    if (!$('#view-draw').classList.contains('active')) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? board.redo() : board.undo(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); board.redo(); }
  });

  function toggleMagic(force) {
    const on = force != null ? force : !board.magic;
    board.setMagic(on);
    $('#magicBtn').classList.toggle('on', on);
    $('#board').classList.toggle('alive', on);
    if (on) toast('🪄 그림에 생동감이 생겼어요! 저장하면 반짝이도 함께 담겨요.');
  }
  $('#magicBtn').addEventListener('click', () => toggleMagic());

  $('#replayBtn').addEventListener('click', async () => {
    if (board.isEmpty()) { toast('먼저 그림을 그려 주세요!'); return; }
    const bar = $('#replayBar');
    bar.hidden = false;
    await board.replay((p) => (bar.firstElementChild.style.width = p * 100 + '%'));
    setTimeout(() => (bar.hidden = true), 600);
  });

  function drawingName() { return drawObj ? drawObj.name : '자유그림'; }
  $('#downloadBtn').addEventListener('click', () => {
    if (board.isEmpty()) { toast('먼저 그림을 그려 주세요!'); return; }
    download(board.exportCanvas(800).toDataURL('image/png'), `maumdaero-${drawingName()}.png`);
    toast('💾 그림을 저장했어요!');
  });
  $('#saveGalleryBtn').addEventListener('click', () => {
    if (board.isEmpty()) { toast('먼저 그림을 그려 주세요!'); return; }
    const list = loadGallery();
    list.unshift({ id: Date.now(), name: drawingName(), emoji: drawObj ? drawObj.emoji : '🖍️', date: new Date().toLocaleString('ko-KR'), img: board.exportCanvas(480).toDataURL('image/jpeg', 0.85) });
    while (list.length > 30) list.pop();
    try { saveGallery(list); toast('📒 작품첩에 담았어요!'); }
    catch (e) { toast('저장 공간이 가득 찼어요. 작품첩에서 몇 개를 지워 주세요.'); }
  });

  /* ============================== 작품첩 ============================== */
  function loadGallery() { try { return JSON.parse(localStorage.getItem(GKEY)) || []; } catch (e) { return []; } }
  function saveGallery(l) { localStorage.setItem(GKEY, JSON.stringify(l)); }
  function showGallery() {
    const list = loadGallery(), grid = $('#galleryGrid');
    grid.innerHTML = '';
    $('#galleryEmpty').hidden = list.length > 0;
    list.forEach((it) => {
      const d = document.createElement('div');
      d.className = 'obj-card art';
      d.innerHTML = `<img src="${it.img}" alt="${it.name} 작품" />
        <div class="obj-info"><b>${it.emoji} ${it.name}</b><small>${it.date}</small></div>
        <div class="art-actions"><button class="btn small" data-act="dl">💾 저장</button><button class="btn small danger" data-act="del">🗑️ 삭제</button></div>`;
      d.querySelector('[data-act=dl]').addEventListener('click', () => download(it.img, `maumdaero-${it.name}-${it.id}.jpg`));
      d.querySelector('[data-act=del]').addEventListener('click', () => {
        if (!confirm('이 작품을 삭제할까요?')) return;
        saveGallery(loadGallery().filter((x) => x.id !== it.id));
        showGallery();
      });
      grid.appendChild(d);
    });
  }

  /* ============================== 라우터 ============================== */
  function showView(name) {
    document.body.dataset.view = name;
    $$('.view').forEach((v) => v.classList.toggle('active', v.id === 'view-' + name));
    $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === name || (name === 'draw' && a.dataset.nav === 'free' && !drawObj)));
    if (name !== 'learn') { player.pause(); player.stop(); }
    if (name !== 'home') hero.stop();
    if (name !== 'draw') stopMini();
    window.scrollTo(0, 0);
  }
  function route() {
    const [v, id] = location.hash.replace(/^#\/?/, '').split('/');
    if (v === 'learn' && byId(id)) { showView('learn'); showLearn(byId(id)); }
    else if (v === 'draw') { const o = id === 'free' ? null : byId(id) || null; showView('draw'); showDraw(o); $$('.nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === 'free' && !drawObj)); }
    else if (v === 'gallery') { showView('gallery'); showGallery(); }
    else {
      showView('home');
      if (!hero.obj) hero.load(OBJS[0]);
      hero.start(); hero.play();
    }
  }
  window.addEventListener('hashchange', route);

  function init() {
    buildHome();
    route();
  }
  if (document.fonts && document.fonts.load) {
    Promise.race([document.fonts.load('20px Jua'), new Promise((r) => setTimeout(r, 1200))]).finally(init);
  } else init();
})();
