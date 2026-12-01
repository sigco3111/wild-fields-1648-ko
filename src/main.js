// ================= game flow & main loop =================
const SIM_DT = 1 / 30;
let lastTs = 0, acc = 0, hudT = 0, miniT = 0, fogDirty = true, attract = true;
const OPTS = { ai: 1, diff: 1 };
function wireHooks() {
  HOOK.toast = (msg, kind) => { if (!attract) toast(msg, kind); };
  HOOK.sfx = (name, x, z) => { if (x !== undefined && !visibleAt(x, z) && !attract) return; sfx(name, x, z); };
  HOOK.event = (type, d) => {
    switch (type) {
      case 'placed': if (WORLD) terrainFlatten(d); break;
      case 'treefall': treeFell(d); break;
      case 'fog': fogDirty = true; break;
      case 'depleted': if (!attract && G.vis[idx(d.tx, d.tz)]) toast(`${d.type === 'berry' ? '열매 덤불' : d.type === 'gold' ? '금광' : '채석장'}이 고갈되었습니다`); break;
      case 'attacked': if (attract) break;
        if (G.t - UI.attackT > 14 || !UI.lastAlert || hyp(UI.lastAlert.x - d.x, UI.lastAlert.z - d.z) > 18) {
          if (G.t - UI.attackT > 4) { UI.attackT = G.t; showAlert(d.kind === 'b' ? `${d.d.name}${josa(d.d.name, '이/가')} 공격받고 있습니다` : d.d.cls === 'worker' ? '농민이 공격받고 있습니다' : '우리 병력이 교전 중입니다', d.x, d.z); sfx('horn'); }
        }
        break;
      case 'built': if (!attract && d.team === 0) { toast(`${d.d.name}${josa(d.d.name, '이/가')} 완공되었습니다`); sfx('built'); } break;
      case 'researched': if (!attract) { toast(`${TECH[d].name} 연구가 완료되었습니다`); sfx('research'); } break;
      case 'trained': if (!attract) sfx('trained'); break;
      case 'destroyed': if (attract) break; if (d.team === 0) toast(`우리 ${d.d.name}${josa(d.d.name, '이/가')} 파괴되었습니다`, 'bad'); else if (d.seen) toast(`적의 ${d.d.name}${josa(d.d.name, '이/가')} 파괴되었습니다`); break;
      case 'eliminated': if (attract) break; if (d.id === 0) toast('우리 군대가 무너졌습니다', 'bad'); else toast(`${d.name}${josa(d.name, '이/가')} 패배했습니다`); break;
      case 'aiattack': if (!attract) toast(`정찰병 보고: ${G.teams[d.team].name} 병사 ${d.size}명이 우리를 향해 진군하고 있습니다`, 'warn'); break;
      case 'over': if (!attract) setTimeout(showEnd, 2200); break;
    }
  };
}
function resetVisuals() {
  clearBuildings();
  RV.clear();
  if (FX.soft) { FX.soft.n = 0; FX.add.n = 0; FX.decals.length = 0; FX.marks.length = 0; }
  for (const k in GHOST.cache) GHOST.cache[k].visible = false;
}
function setupWorld() {
  resetVisuals();
  resetWear();
  buildWorld();
  for (const b of G.builds) terrainFlatten(b);
  updateFogTex(); fogDirty = false;
  MINI.dirty = true;
}
function startAttract() {
  attract = true; REVEAL = true; U.fogOn.value = 0;
  newGame({ seed: 9047, players: 2, allAI: true, diff: 1, p0level: 1 });
  // let the towns grow a little before the curtain rises
  for (let i = 0; i < 30 * 200; i++) step(SIM_DT);
  G.vis.fill(2);
  setupWorld();
  const th = G.builds.find(b => b.team === 0 && b.type === 'townhall');
  CAM.tx = th.x + 3; CAM.tz = th.z - 2; CAM.tdist = CAM.dist = 22; CAM.tyaw = CAM.yaw = -0.6;
  G.paused = false; G.speed = 1;
}
function startBattle() {
  attract = false; REVEAL = false; U.fogOn.value = 1;
  UI.sel = []; UI.groups = {}; UI.place = null; UI.amode = false; UI.pings = []; UI.lastAlert = null; UI.attackT = -99; UI.inspect = null; UI.watch = false;
  const seed = (Date.now() % 1000000) | 0;
  newGame({ seed, players: 1 + OPTS.ai, diff: OPTS.diff });
  // you know the land around your own town
  { const s = G.starts[0]; for (let z = 0; z < N; z++) for (let x = 0; x < N; x++) if (!G.vis[z * N + x] && hyp(x + 0.5 - s.x, z + 0.5 - s.z) < 21) G.vis[z * N + x] = 1; }
  setupWorld();
  const th = G.builds.find(b => b.team === 0 && b.type === 'townhall');
  CAM.tyaw = CAM.yaw = -Math.PI / 4; CAM.tdist = CAM.dist = 26;
  centerOn(th.x + 2, th.z - 2);
  UI.speedI = 0; setSpeed();
  $('#start').hidden = true; $('#end').hidden = true; $('#pause').hidden = true; $('#tip').hidden = true;
  $('#top').hidden = false; $('#bar').hidden = false;
  G.paused = false;
  refreshPanel(true); hud();
  toast(tl('농민을 일터에 배치하세요. 숲, 열매 덤불, 광산을 우클릭하세요.', '"유휴"를 탭해 농민을 선택한 다음 숲, 열매 덤불, 광산을 탭하세요.'));
  setTimeout(() => toast(tl('농민을 선택하고 격자에서 건물을 골라 건설하세요.', '드래그로 지도를 움직이고, 핀치로 확대·축소, 두 손가락으로 비틀어 회전합니다. 길게 누른 후 드래그하면 여럿을 선택합니다.')), 4500);
  $('#game').focus();
}
function togglePause(on) {
  if (attract || (G.over && !UI.watch)) return;
  G.paused = on;
  $('#pause').hidden = !on;
  document.querySelectorAll('#p-q button').forEach(b => b.classList.toggle('on', +b.dataset.v === QUAL.level));
}
function showEnd() {
  const win = G.winner === G.teams[0].side;
  $('#end-title').textContent = win ? '승리' : '패배';
  const m = Math.floor(G.t / 60), s = Math.floor(G.t % 60);
  $('#end-lede').textContent = win ? `적의 마을은 잿더미가 되었습니다. ${m}분 ${s}초 만에 야생의 초원이 당신의 것이 되었습니다.` : `${m}분 ${s}초 만에 우리 마을 회관이 무너졌습니다. 이제 초원은 남의 것입니다.`;
  const rows = G.teams.map(t => `<tr><td><span class="swatch" style="background:${t.color}"></span>${t.name}${t.id === 0 ? ' (나)' : ''}</td><td>${t.stats.trained}</td><td>${t.stats.lost}</td><td>${t.stats.kills}</td><td>${t.stats.razed}</td><td>${t.stats.gathered.reduce((a, b) => a + b, 0)}</td><td>${t.stats.peak}</td></tr>`).join('');
  $('#endstats').innerHTML = `<thead><tr><th>진영</th><th>생산</th><th>손실</th><th>처치</th><th>파괴</th><th>채집</th><th>최대 인구</th></tr></thead><tbody>${rows}</tbody>`;
  $('#end').hidden = false;
  sfx(win ? 'victory' : 'defeat');
}
function segment(sel, fn) {
  document.querySelectorAll(sel + ' button').forEach(b => b.addEventListener('click', () => { document.querySelectorAll(sel + ' button').forEach(x => x.classList.remove('on')); b.classList.add('on'); fn(+b.dataset.v); }));
}
function setQuality(v) {
  const regrow = [0, 1, 3, 5][v] !== [0, 1, 3, 5][QUAL.level];
  QUAL.level = v; applyQuality();
  if (regrow && G.teams.length) setupWorld();
  try { localStorage.setItem('wf-quality', String(v)); } catch (_) { }
}
function frame(ts) {
  if (window.__wfHold && !window.__wfOnce) { requestAnimationFrame(frame); return; }
  window.__wfOnce = false;
  const real = window.__wfHold ? 0.05 : Math.min(0.1, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  let sdt = 0;
  if (!G.paused && (!G.over || attract)) {
    acc += real * G.speed;
    let n = 0;
    while (acc >= SIM_DT && n < 8) {
      for (const u of G.units) { u.px = u.x; u.pz = u.z; u.pang = u.ang; }
      step(SIM_DT); acc -= SIM_DT; n++; sdt += SIM_DT;
    }
    if (n === 8) acc = 0;
  }
  const alpha = clamp(acc / SIM_DT, 0, 1);
  U.time.value += real;
  adaptQuality(real);
  if (attract) { CAM.tyaw += real * 0.025; }
  else edgeScroll(real);
  touchFrame(real);
  updateCamera(real);
  updateGrass();
  if (!attract) updateWear(real * G.speed);
  if (fogDirty) { updateFogTex(false); fogDirty = false; }
  easeFog(real);
  syncBuildings(real, sdt);
  drawUnits(real, alpha);
  drawFx(real, alpha);
  updateFalling(real);
  if (UI.drag && UI.drag.active && UI.drag.a && UI.drag.b) formationPreview(UI.drag.a, UI.drag.b, false);
  updateGhost(UI.place);
  if (WORLD && WORLD.water) { const w = WORLD.water.material.uniforms; w.uFogC.value.copy(scene.fog.color); w.uFogN.value = scene.fog.near; w.uFogF.value = scene.fog.far; }
  if (BM.forge) BM.forge.emissiveIntensity = 2.4 + Math.sin(U.time.value * 13) * 0.5 + Math.sin(U.time.value * 7.3) * 0.4;
  if (composer) composer.render(); else renderer.render(scene, camera);
  if (!attract) drawOverlay(alpha); else if (octx) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, overlay.width, overlay.height); }
  if (!attract) {
    if ((hudT -= real) <= 0) { hudT = 0.2; hud(); refreshPanel(false); updateDeposits(); }
    if ((miniT -= real) <= 0) { miniT = 0.25; drawMinimap(); }
    $('#game').style.cursor = UI.place ? 'cell' : UI.amode ? 'crosshair' : 'default';
  } else if ((hudT -= real) <= 0) { hudT = 0.5; updateDeposits(); }
  musicTick();
  requestAnimationFrame(frame);
}
// step graphics down once if this machine cannot keep a playable frame rate
const PERF = { ema: 16, slow: 0, grace: 4 };
function adaptQuality(dt) {
  if (window.__wfHold || document.hidden || dt <= 0) return;
  if ((PERF.grace -= dt) > 0) return;
  PERF.ema = PERF.ema * 0.94 + dt * 1000 * 0.06;
  PERF.slow = PERF.ema > 42 ? PERF.slow + dt : Math.max(0, PERF.slow - dt);
  if (PERF.slow > 4 && QUAL.level > 0) {
    const to = QUAL.level - 1;
    PERF.slow = 0; PERF.ema = 16; PERF.grace = 6;
    setQuality(to);
    document.querySelectorAll('#o-q button, #p-q button').forEach(b => b.classList.toggle('on', +b.dataset.v === to));
    if (!attract) toast(`전투를 부드럽게 유지하기 위해 그래픽 품질을 '${QUAL.names[to]}' 단계로 낮췄습니다. 메뉴에서 변경할 수 있습니다.`);
  }
}
function boot() {
  if (!window.THREE) { $('#btn-start').textContent = '3D 엔진을 불러오지 못했습니다. 연결을 확인하고 새로고침하세요.'; return; }
  if (matchMedia('(pointer: coarse)').matches) { touchMode(true); QUAL.level = 1; }
  try { const q = +localStorage.getItem('wf-quality'); if (q >= 0 && q <= 3 && localStorage.getItem('wf-quality') !== null) QUAL.level = q; } catch (_) { }
  document.querySelectorAll('#o-q button').forEach(b => b.classList.toggle('on', +b.dataset.v === QUAL.level));
  init3D();
  overlay = $('#overlay'); octx = overlay.getContext('2d');
  MINI.cv = $('#mini'); MINI.ctx = MINI.cv.getContext('2d');
  const btn = $('#btn-start');
  loadAssets(p => { btn.textContent = `초원을 불러오는 중… ${Math.round(p * 100)}%`; }).then(ok => {
    const cr = document.querySelector('.credit');
    if (cr) cr.textContent = ok ? `스캔된 바위, 식물, 소품, 텍스처: Poly Haven (CC0) · 모델 ${Object.keys(ASSETS.geo).length}개 로드됨` + (ASSETS.fails ? ` · 파일 ${ASSETS.fails}개 누락` : '') : '스캔 에셋을 불러오지 못해 기본 외형을 사용합니다. 페이지를 새로고침해 다시 시도하세요.';
    boot2();
  });
}
function boot2() {
  initFx(); initUnits(1400); bmats();
  resize();
  window.addEventListener('resize', resize);
  wireHooks();
  renderIcons();
  setupInput();
  setupTouch();
  segment('#o-ai', v => OPTS.ai = v);
  segment('#o-diff', v => OPTS.diff = v);
  segment('#o-q', v => setQuality(v));
  segment('#p-q', v => setQuality(v));
  segment('#p-snd', v => { AU.on = !!v; if (AU.master) AU.master.gain.value = v ? 0.55 : 0; });
  segment('#p-mus', v => { AU.music = !!v; if (AU.musBus) AU.musBus.gain.value = v ? 0.32 : 0; });
  $('#btn-start').addEventListener('click', () => { ensureAudio(); startBattle(); });
  $('#btn-resume').addEventListener('click', () => togglePause(false));
  $('#btn-restart').addEventListener('click', () => { $('#pause').hidden = true; G.paused = false; $('#top').hidden = true; $('#bar').hidden = true; $('#start').hidden = false; startAttract(); });
  $('#btn-quit').addEventListener('click', () => { $('#pause').hidden = true; G.paused = false; for (const b of G.builds) if (b.team === 0) b.hp = 0; for (const u of G.units) if (u.team === 0) u.hp = 0; G.builds = G.builds.filter(b => b.hp > 0); G.units = G.units.filter(u => u.hp > 0); checkTeams(); });
  $('#btn-again').addEventListener('click', () => { $('#end').hidden = true; $('#top').hidden = true; $('#bar').hidden = true; $('#start').hidden = false; startAttract(); });
  $('#btn-watch').addEventListener('click', () => { $('#end').hidden = true; UI.watch = true; });
  startAttract();
  $('#btn-start').disabled = false; $('#btn-start').textContent = '시작';
  requestAnimationFrame(frame);
  window.__wf = { G, CAM, UI, startBattle, step, BENT, RV, renderer, orderMove, spawnUnit, placeBuilding, setSel, smartCommand, QUAL, applyQuality, pickAt, project, startPlace, confirmPlace, queueUnit, FX, newGame, setupWorld, updateFog, centerOn, renderIcons };
}
window.addEventListener('load', boot);
