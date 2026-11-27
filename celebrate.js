/* ==========================================================
   CELEBRATE.JS — Full Interactive Celebration Engine
   Auto-countdown → Candle Blow → Fireworks → Drag-Knife Cut
   ========================================================== */

(function () {
  'use strict';

  /* ─── DOM Refs ─────────────────────────────────────────── */
  const overlay      = document.getElementById('countdownOverlay');
  const countNum     = document.getElementById('countdownNumber');
  const blowBanner   = document.getElementById('blowAnnouncement');
  const sceneStatus  = document.getElementById('sceneStatus');
  const cakeAmbient  = document.getElementById('cakeAmbientGlow');
  const knifeTool    = document.getElementById('knifeTool');
  const knifeHint    = document.getElementById('knifeHintLabel');
  const cakeCutSlice = document.getElementById('cakeCutSlice');
  const sliceCanvas  = document.getElementById('sliceCanvas');
  const celebMsg     = document.getElementById('birthdayCelebMsg');
  const toastMsg     = document.getElementById('toastMessage');
  const confettiLayer= document.getElementById('confetti-layer');
  const ambientLayer = document.getElementById('ambient-layer');
  const cakeCanvas   = document.getElementById('cakeCanvas');
  const fwCanvas     = document.getElementById('fireworksCanvas');
  const leftFwCanvas = document.getElementById('leftFireworkCanvas');
  const rightFwCanvas= document.getElementById('rightFireworkCanvas');

  const cakeCtx   = cakeCanvas   && cakeCanvas.getContext('2d');
  const fwCtx     = fwCanvas     && fwCanvas.getContext('2d');
  const leftCtx   = leftFwCanvas && leftFwCanvas.getContext('2d');
  const rightCtx  = rightFwCanvas&& rightFwCanvas.getContext('2d');

  let audioCtx = null;

  /* ─── Helpers ──────────────────────────────────────────── */
  function getAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function showToast(msg, dur = 3200) {
    if (!toastMsg) return;
    toastMsg.textContent = msg;
    toastMsg.classList.add('show');
    clearTimeout(toastMsg._t);
    toastMsg._t = setTimeout(() => toastMsg.classList.remove('show'), dur);
  }

  function playTone(freq, type='sine', vol=0.22, dur=0.35, delay=0) {
    try {
      const ctx = getAudio();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime + delay;
      osc.type = freq === 'noise' ? 'sawtooth' : type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + dur + 0.01);
    } catch(e) {}
  }

  /* ─── Ambient Floating Particles ──────────────────────── */
  if (ambientLayer) {
    const symbols = ['✦','✨','🌸','♡','💜','⭐'];
    for (let i = 0; i < 16; i++) {
      const p = document.createElement('span');
      p.className = 'ambient-particle';
      p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      p.style.left = Math.random() * 100 + '%';
      p.style.animationDuration = (12 + Math.random() * 14) + 's';
      p.style.animationDelay = (Math.random() * 10) + 's';
      p.style.fontSize = (12 + Math.random() * 14) + 'px';
      ambientLayer.appendChild(p);
    }
  }

  /* ══════════════════════════════════════════════════════════
     1. CAKE DRAWING — Beautiful 3-Tier Canvas Cake
     ══════════════════════════════════════════════════════════ */
  const CAKE = {
    cx: 260, // center x
    bottomY: 370,
    tiers: [
      { w: 460, h: 95,  y: 0 },   // base  (bottom)
      { w: 340, h: 90,  y: 0 },   // mid
      { w: 220, h: 80,  y: 0 },   // top
    ],
    pedestalH: 22,
    pedestalW: 500,
    // computed after layout
    topSurface: 0,
  };

  // Resolve tier Y positions (stacked from bottom)
  function layoutTiers() {
    let y = CAKE.bottomY - CAKE.pedestalH;
    for (let i = 0; i < CAKE.tiers.length; i++) {
      y -= CAKE.tiers[i].h;
      CAKE.tiers[i].y = y;
    }
    CAKE.topSurface = CAKE.tiers[CAKE.tiers.length - 1].y;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  // Draw icing drips
  function drawDrips(ctx, x, y, w, color, count = 9) {
    const spacing = w / (count + 1);
    for (let i = 0; i < count; i++) {
      const dx = x + spacing * (i + 1);
      const dh = 12 + (i % 3) * 8;
      ctx.beginPath();
      ctx.ellipse(dx, y + dh / 2, 5, dh / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  // Draw rose/flower
  function drawRose(ctx, x, y, r, col1, col2) {
    // petals
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(angle) * r * 0.7, y + Math.sin(angle) * r * 0.7, r * 0.55, r * 0.38, angle, 0, Math.PI * 2);
      ctx.fillStyle = col1;
      ctx.fill();
    }
    // center
    ctx.beginPath();
    ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = col2;
    ctx.fill();
  }

  function drawHeart(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.moveTo(0, -0.5);
    ctx.bezierCurveTo(0.5, -1, 1, -0.3, 0, 0.5);
    ctx.bezierCurveTo(-1, -0.3, -0.5, -1, 0, -0.5);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.restore();
  }

  /* Draw the full beautiful cake */
  let cakeCutLine = null; // {x} once cut

  function drawCake() {
    if (!cakeCtx) return;
    const ctx = cakeCtx;
    const W = cakeCanvas.width, H = cakeCanvas.height;
    ctx.clearRect(0, 0, W, H);

    layoutTiers();
    const cx = CAKE.cx;

    /* Pedestal */
    const px = cx - CAKE.pedestalW / 2;
    const py = CAKE.bottomY - CAKE.pedestalH;
    const pedGrad = ctx.createLinearGradient(px, py, px, py + CAKE.pedestalH);
    pedGrad.addColorStop(0, '#f5e4cf');
    pedGrad.addColorStop(0.5, '#dfc5a6');
    pedGrad.addColorStop(1, '#c4a47e');
    ctx.fillStyle = pedGrad;
    roundRect(ctx, px, py, CAKE.pedestalW, CAKE.pedestalH, 10);
    ctx.fill();
    ctx.strokeStyle = '#3c234d'; ctx.lineWidth = 2.5; ctx.stroke();

    // Pillar
    const pillW = 80, pillH = 18;
    const pillX = cx - pillW/2, pillY = py + CAKE.pedestalH;
    const pillGrad = ctx.createLinearGradient(pillX, 0, pillX + pillW, 0);
    pillGrad.addColorStop(0, '#c4a47e');
    pillGrad.addColorStop(0.5, '#f5e4cf');
    pillGrad.addColorStop(1, '#c4a47e');
    ctx.fillStyle = pillGrad;
    ctx.fillRect(pillX, pillY, pillW, pillH);
    ctx.strokeStyle = '#3c234d'; ctx.lineWidth = 2.2;
    ctx.strokeRect(pillX, pillY, pillW, pillH);

    // Base plate
    const bpW = 160, bpH = 14;
    const bpX = cx - bpW/2, bpY = pillY + pillH;
    const bpGrad = ctx.createLinearGradient(0, bpY, 0, bpY + bpH);
    bpGrad.addColorStop(0, '#dfc5a6');
    bpGrad.addColorStop(1, '#b89369');
    ctx.fillStyle = bpGrad;
    roundRect(ctx, bpX, bpY, bpW, bpH, 6);
    ctx.fill();
    ctx.strokeStyle = '#3c234d'; ctx.lineWidth = 2.2; ctx.stroke();

    /* Tiers (bottom → top = index 0 → 2) */
    const tierColors = [
      { body1: '#f8e8ff', body2: '#e8c8f5', side1: '#d4a8e8', side2: '#b882d4', frost: 'rgba(255,255,255,0.9)', roseC1: '#ec4899', roseC2: '#db2777' },
      { body1: '#fdf2ff', body2: '#eed5f8', side1: '#c89ee0', side2: '#a878c8', frost: 'rgba(255,255,255,0.9)', roseC1: '#a855f7', roseC2: '#7c3aed' },
      { body1: '#fff8ff', body2: '#f3e0ff', side1: '#bc8ed8', side2: '#9868c0', frost: 'rgba(255,255,255,0.9)', roseC1: '#f472b6', roseC2: '#ec4899' },
    ];

    CAKE.tiers.forEach((tier, idx) => {
      const tx = cx - tier.w / 2;
      const ty = tier.y;
      const tc = tierColors[idx];
      const r = 16;

      // Main body gradient
      const bodyGrad = ctx.createLinearGradient(tx, ty, tx + tier.w, ty + tier.h);
      bodyGrad.addColorStop(0, tc.body1);
      bodyGrad.addColorStop(0.5, tc.body2);
      bodyGrad.addColorStop(1, tc.side1);

      ctx.save();

      // If a cut happened, clip the slice out
      if (cakeCutLine !== null) {
        const sliceX = cakeCutLine;
        // draw full tier minus the thin slice piece
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        // Remove only a thin ~42px slice from the right of the cut
        const sliceWidth = 42;
        roundRect(ctx, sliceX, ty - 2, sliceWidth + 8, tier.h + 14, r);
        ctx.clip('evenodd');
      }

      roundRect(ctx, tx, ty, tier.w, tier.h, r);
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.strokeStyle = '#3c234d'; ctx.lineWidth = 2.8; ctx.stroke();

      // White frosting cap
      ctx.beginPath();
      ctx.ellipse(cx, ty + 8, tier.w / 2 - 4, 14, 0, 0, Math.PI * 2);
      ctx.fillStyle = tc.frost;
      ctx.fill();

      // Purple icing drips
      drawDrips(ctx, tx + 10, ty + 10, tier.w - 20, '#a855f7', 8 + idx * 2);

      // Side decoration: dots/beads
      const beadCount = 8 + idx * 3;
      const spacing = (tier.w - 30) / beadCount;
      for (let b = 0; b < beadCount; b++) {
        ctx.beginPath();
        ctx.arc(tx + 15 + b * spacing, ty + tier.h - 12, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#fcd34d';
        ctx.fill();
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1; ctx.stroke();
      }

      // Roses along the bottom
      const roseCount = 5 + idx * 2;
      const rSpacing = (tier.w - 40) / (roseCount - 1);
      for (let r2 = 0; r2 < roseCount; r2++) {
        const rx = tx + 20 + r2 * rSpacing;
        const ry = ty + tier.h - 1;
        drawRose(ctx, rx, ry, 9, tc.roseC1, tc.roseC2);
      }

      // Hearts on body
      if (idx > 0) {
        drawHeart(ctx, cx - 30, ty + tier.h/2 + 2, 8, 'rgba(167,139,250,0.35)');
        drawHeart(ctx, cx + 15, ty + tier.h/2, 6, 'rgba(244,114,182,0.35)');
      }

      ctx.restore();
    });

    // Happy Birthday text on middle tier
    const midTier = CAKE.tiers[1];
    ctx.save();
    const textY = midTier.y + midTier.h / 2 + 8;
    ctx.font = 'bold 13px Poppins, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#4c1d95';
    ctx.letterSpacing = '2px';
    ctx.fillText('★ HAPPY BIRTHDAY ★', cx, textY);
    ctx.restore();

    // Top tier star on surface
    ctx.save();
    ctx.font = '18px serif';
    ctx.textAlign = 'center';
    ctx.fillText('⭐', cx, CAKE.tiers[2].y - 2);
    ctx.restore();

    // Cut guide line (dotted) while drag-hovering
    if (cakeCutLine !== null) {
      // Realistic cut edge on remaining cake
      ctx.save();
      ctx.setLineDash([3,2]);
      ctx.strokeStyle = 'rgba(60,35,77,0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cakeCutLine, CAKE.tiers[2].y);
      ctx.lineTo(cakeCutLine, CAKE.bottomY - CAKE.pedestalH);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
  }

  /* Draw the realistic cut slice */
  function drawSlice() {
    if (!sliceCanvas) return;
    const ctx = sliceCanvas.getContext('2d');
    const W = sliceCanvas.width, H = sliceCanvas.height;
    ctx.clearRect(0, 0, W, H);

    layoutTiers();

    // Slice is ~42px wide — thin realistic piece
    const sliceW = W - 10;
    const scale = sliceW / 42;

    // Pedestal portion
    const pedH = Math.round(CAKE.pedestalH * 0.5);
    ctx.fillStyle = '#dfc5a6';
    roundRect(ctx, 5, H - pedH, sliceW, pedH, 5);
    ctx.fill();
    ctx.strokeStyle = '#3c234d'; ctx.lineWidth = 1.8; ctx.stroke();

    // Tiers from bottom
    let sliceY = H - pedH;
    const tierHeights = CAKE.tiers.map(t => t.h);
    const crossColors = [
      { outer: '#e8c8f5', layers: ['#4a2718','#fdf2f8','#4a2718','#fdf2f8','#4a2718'], cream: '#fdf2f8' },
      { outer: '#dcc8ef', layers: ['#543122','#f3e8ff','#543122','#f3e8ff','#543122'], cream: '#f3e8ff' },
      { outer: '#f3e0ff', layers: ['#3b1e13','#fff0fb','#3b1e13','#fff0fb','#3b1e13'], cream: '#fff0fb' },
    ];

    for (let i = 0; i < 3; i++) {
      const h = Math.round(tierHeights[i] * scale * 0.95);
      sliceY -= h;
      const cc = crossColors[i];

      // Outer slice wall (lavender/purple frosting)
      ctx.fillStyle = cc.outer;
      roundRect(ctx, 5, sliceY, sliceW, h, i === 2 ? 10 : 4);
      ctx.fill();
      ctx.strokeStyle = '#3c234d'; ctx.lineWidth = 2; ctx.stroke();

      // Realistic interior layers (chocolate sponge + cream)
      const lCount = cc.layers.length;
      const lh = (h - 16) / lCount;
      cc.layers.forEach((lc, li) => {
        const ly = sliceY + 8 + li * lh;
        ctx.fillStyle = lc;
        ctx.fillRect(8, ly, sliceW - 6, lh - 1.5);
      });

      // White frosting cap on slice top
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      roundRect(ctx, 5, sliceY, sliceW, 10, i === 2 ? 10 : 4);
      ctx.fill();

      // Purple icing drips on right edge of slice
      for (let d = 0; d < 4; d++) {
        const dy = sliceY + 10 + d * 14;
        ctx.beginPath();
        ctx.ellipse(W - 6, dy, 5, 9, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#a855f7';
        ctx.fill();
      }

      // Rose on each tier of slice
      drawRose(ctx, W / 2, sliceY + h - 2, 7, '#ec4899', '#db2777');
    }

    // Top sprinkle
    ctx.font = '12px serif';
    ctx.fillText('🌸', W / 2 - 6, sliceY - 2);
  }

  /* ══════════════════════════════════════════════════════════
     2. FIREWORKS ENGINE
     ══════════════════════════════════════════════════════════ */
  const FW_COLORS = ['#f43f5e','#a855f7','#38bdf8','#facc15','#34d399','#ec4899','#fb923c','#c084fc'];

  function makeParticles(ctx, x, y, count, speed = 6) {
    const particles = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const spd = (1 + Math.random() * speed);
      particles.push({
        x, y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        alpha: 1,
        decay: 0.014 + Math.random() * 0.018,
        gravity: 0.07,
        size: 2 + Math.random() * 2.5,
        color: FW_COLORS[Math.floor(Math.random() * FW_COLORS.length)],
      });
    }
    return particles;
  }

  // Global + side firework particles
  let globalParticles = [];
  let leftParticles   = [];
  let rightParticles  = [];

  function tickParticles(arr) {
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i];
      p.vx *= 0.98; p.vy *= 0.98;
      p.vy += p.gravity;
      p.x += p.vx; p.y += p.vy;
      p.alpha -= p.decay;
      if (p.alpha <= 0) arr.splice(i, 1);
    }
  }

  function renderParticles(ctx, arr, W, H) {
    ctx.clearRect(0, 0, W, H);
    arr.forEach(p => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.shadowColor = p.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  // Resize canvases
  function resizeFW() {
    if (fwCanvas) { fwCanvas.width = window.innerWidth; fwCanvas.height = window.innerHeight; }
  }
  resizeFW();
  window.addEventListener('resize', resizeFW);

  function launchGlobal(x, y, count = 44) {
    globalParticles.push(...makeParticles(fwCtx, x, y, count));
  }

  function launchLeft(count = 36) {
    if (!leftCtx || !leftFwCanvas) return;
    const x = Math.random() * leftFwCanvas.width;
    const y = 40 + Math.random() * (leftFwCanvas.height * 0.5);
    leftParticles.push(...makeParticles(leftCtx, x, y, count, 4));
  }

  function launchRight(count = 36) {
    if (!rightCtx || !rightFwCanvas) return;
    const x = Math.random() * rightFwCanvas.width;
    const y = 40 + Math.random() * (rightFwCanvas.height * 0.5);
    rightParticles.push(...makeParticles(rightCtx, x, y, count, 4));
  }

  // Main RAF loop
  function animLoop() {
    tickParticles(globalParticles);
    tickParticles(leftParticles);
    tickParticles(rightParticles);

    if (fwCtx)   renderParticles(fwCtx,   globalParticles, fwCanvas.width,    fwCanvas.height);
    if (leftCtx) renderParticles(leftCtx,  leftParticles,  leftFwCanvas.width, leftFwCanvas.height);
    if (rightCtx)renderParticles(rightCtx, rightParticles, rightFwCanvas.width,rightFwCanvas.height);

    requestAnimationFrame(animLoop);
  }
  animLoop();

  function bigFireworksBurst(duration = 3500) {
    const interval = setInterval(() => {
      launchGlobal(0.15 * window.innerWidth + Math.random() * 0.7 * window.innerWidth,
                   0.05 * window.innerHeight + Math.random() * 0.45 * window.innerHeight);
      launchLeft(); launchRight();
    }, 280);
    setTimeout(() => clearInterval(interval), duration);
  }

  function sideFireworkBurst() {
    let count = 0;
    const iv = setInterval(() => {
      launchLeft(42); launchRight(42);
      count++;
      if (count >= 12) clearInterval(iv);
    }, 240);
  }

  /* ══════════════════════════════════════════════════════════
     3. CONFETTI
     ══════════════════════════════════════════════════════════ */
  function confettiBurst(n = 80) {
    if (!confettiLayer) return;
    const colors = ['#a855f7','#ec4899','#f59e0b','#38bdf8','#4ade80','#fb7185','#fde047'];
    for (let i = 0; i < n; i++) {
      const el = document.createElement('span');
      el.className = 'confetti-piece';
      el.style.left = Math.random() * 100 + '%';
      el.style.background = colors[Math.floor(Math.random() * colors.length)];
      el.style.width  = (8 + Math.random() * 10) + 'px';
      el.style.height = (12 + Math.random() * 14) + 'px';
      el.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
      el.style.animationDuration = (2.5 + Math.random() * 2) + 's';
      el.style.transform = `rotate(${Math.random() * 360}deg)`;
      confettiLayer.appendChild(el);
      setTimeout(() => el.remove(), 4500);
    }
  }

  /* ══════════════════════════════════════════════════════════
     4. AUDIO
     ══════════════════════════════════════════════════════════ */
  function playCountdownTick() { playTone(880, 'sine', 0.18, 0.12); }
  function playGoSound()  { [523,659,784,1046].forEach((f,i) => playTone(f,'sine',0.2,0.4,i*0.1)); }
  function playWhoosh()   { playTone(300,'sawtooth',0.18,0.35); }
  function playPopSound() { playTone(420,'triangle',0.22,0.07); setTimeout(()=>playTone(180,'sine',0.15,0.07),60); }

  const HB_NOTES = [
    261.6,261.6,293.7,261.6,349.2,329.6,261.6,261.6,293.7,261.6,392,349.2,
    261.6,261.6,523.2,440,349.2,329.6,293.7,466.2,466.2,440,349.2,392,349.2
  ];
  const HB_DURS = [
    0.35,0.35,0.6,0.6,0.6,1.1,0.35,0.35,0.6,0.6,0.6,1.1,
    0.35,0.35,0.6,0.6,0.6,0.6,1.1,0.35,0.35,0.6,0.6,0.6,1.3
  ];

  let songTs = [];
  function playHappyBirthday() {
    songTs.forEach(clearTimeout); songTs = [];
    let t = 0;
    HB_NOTES.forEach((f, i) => {
      const delay = t;
      songTs.push(setTimeout(() => playTone(f, 'sine', 0.23, HB_DURS[i] * 0.9), delay * 1000));
      t += HB_DURS[i] * 0.78;
    });
  }

  /* ══════════════════════════════════════════════════════════
     5. CANDLE EXTINGUISH
     ══════════════════════════════════════════════════════════ */
  function blowCandles() {
    const delay = [0, 120, 60, 200, 100];
    [0,1,2,3,4].forEach(i => {
      setTimeout(() => {
        const flame = document.getElementById('flame' + i);
        const smoke = document.getElementById('smoke' + i);
        if (flame) flame.classList.add('extinguished');
        if (smoke) { smoke.classList.add('puffing'); setTimeout(()=>smoke.classList.remove('puffing'),2500); }
        playPopSound();
      }, delay[i]);
    });
  }

  /* ══════════════════════════════════════════════════════════
     6. COUNTDOWN → AUTO BLOW → SHOW KNIFE
     ══════════════════════════════════════════════════════════ */
  let countdownStep = 5;
  let cdrInterval = null;

  function startCountdown() {
    if (!overlay || !countNum) return;
    overlay.style.display = 'flex';
    overlay.style.opacity = '1';
    countNum.textContent = countdownStep;

    cdrInterval = setInterval(() => {
      countdownStep--;
      // Pop animation
      countNum.style.transform = 'scale(0.3) rotate(-15deg)';
      countNum.style.opacity = '0';

      setTimeout(() => {
        if (countdownStep > 0) {
          countNum.textContent = countdownStep;
          countNum.style.transform = '';
          countNum.style.opacity = '';
          playCountdownTick();
        } else {
          clearInterval(cdrInterval);
          // Countdown reaches 0 → 🎉 FIRE IMMEDIATELY!
          countNum.textContent = '🎉';
          countNum.style.transform = '';
          countNum.style.opacity = '';
          playGoSound();

          // 🎶 Play Happy Birthday tune RIGHT NOW
          playHappyBirthday();

          // 🎆 Fire crackers IMMEDIATELY (both sides + global bursts)
          sideFireworkBurst();
          setTimeout(() => {
            launchGlobal(window.innerWidth * 0.15, window.innerHeight * 0.25, 60);
            launchGlobal(window.innerWidth * 0.85, window.innerHeight * 0.25, 60);
            launchGlobal(window.innerWidth * 0.50, window.innerHeight * 0.15, 50);
          }, 200);
          setTimeout(() => {
            launchGlobal(window.innerWidth * 0.25, window.innerHeight * 0.30, 55);
            launchGlobal(window.innerWidth * 0.75, window.innerHeight * 0.30, 55);
          }, 600);
          confettiBurst(80);

          // After 1.2s — fade overlay and show BLOW banner
          setTimeout(() => {
            overlay.classList.add('fading');
            setTimeout(() => { overlay.style.display = 'none'; }, 700);
            showBlowBanner();
          }, 1200);
        }
      }, 180);
    }, 1000);

    playCountdownTick();
  }

  function showBlowBanner() {
    blowBanner.classList.add('show');

    // Auto-blow after 1.2s
    setTimeout(() => {
      blowBanner.classList.remove('show');

      // 1. Blow candles
      blowCandles();
      playWhoosh();

      // 2. Update status text
      if (sceneStatus) sceneStatus.textContent = 'Wish Made! ✨ Now cut the cake with the knife!';

      // 3. FIREWORKS BLAST on both sides
      setTimeout(() => {
        sideFireworkBurst();
        launchGlobal(window.innerWidth * 0.2, window.innerHeight * 0.35, 55);
        launchGlobal(window.innerWidth * 0.8, window.innerHeight * 0.35, 55);
        confettiBurst(70);
        showToast('🎂 Wish Made! Grab the knife and cut the cake!');
      }, 600);

      // 4. Show knife tool
      setTimeout(() => {
        if (knifeTool) knifeTool.classList.add('ready');
        if (cakeAmbient) cakeAmbient.classList.add('dim');
      }, 1600);

    }, 1200);
  }

  /* ══════════════════════════════════════════════════════════
     7. KNIFE DRAG & CAKE CUT
     ══════════════════════════════════════════════════════════ */
  let isDragging = false;
  let knifeStartX = 0, knifeStartY = 0;
  let knifeDragX = 0, knifeDragY = 0;
  let hasCut = false;

  function getCanvasRelativePos(e) {
    const rect = cakeCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const scaleX = cakeCanvas.width / rect.width;
    const scaleY = cakeCanvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function onKnifePointerDown(e) {
    if (hasCut) return;
    e.preventDefault();
    isDragging = true;
    knifeTool.classList.add('dragging-knife');
    if (knifeHint) knifeHint.style.display = 'none';

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    knifeStartX = clientX - knifeDragX;
    knifeStartY = clientY - knifeDragY;
  }

  function onPointerMove(e) {
    if (!isDragging || hasCut) return;
    e.preventDefault();

    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    knifeDragX = clientX - knifeStartX;
    knifeDragY = clientY - knifeStartY;

    knifeTool.style.transform = `translate(${knifeDragX}px, ${knifeDragY}px) rotate(5deg) scale(1.08)`;

    // Check if knife tip overlaps the cake canvas
    const knifeRect = knifeTool.getBoundingClientRect();
    const cakeRect  = cakeCanvas.getBoundingClientRect();
    const tipX = knifeRect.left + knifeRect.width * 0.5;
    const tipY = knifeRect.top + 10; // blade tip

    // Show dotted guide line on cake
    if (tipX > cakeRect.left && tipX < cakeRect.right &&
        tipY > cakeRect.top  && tipY < cakeRect.bottom + 60) {
      // Draw guide
      const rel = getCanvasRelativePos({ clientX: tipX, clientY: tipY });
      if (!cakeCutLine) {
        cakeCtx.save();
        drawCake(); // redraw clean
        // Draw guide on top
        cakeCtx.setLineDash([5,4]);
        cakeCtx.strokeStyle = 'rgba(124,58,237,0.55)';
        cakeCtx.lineWidth = 2;
        cakeCtx.beginPath();
        cakeCtx.moveTo(rel.x, CAKE.tiers[2].y);
        cakeCtx.lineTo(rel.x, CAKE.bottomY - CAKE.pedestalH);
        cakeCtx.stroke();
        cakeCtx.setLineDash([]);
        cakeCtx.restore();
      }
    }
  }

  function onPointerUp(e) {
    if (!isDragging || hasCut) return;
    isDragging = false;
    knifeTool.classList.remove('dragging-knife');

    // Check if knife was dropped over the cake
    const knifeRect = knifeTool.getBoundingClientRect();
    const cakeRect  = cakeCanvas.getBoundingClientRect();
    const tipX = knifeRect.left + knifeRect.width * 0.5;
    const tipY = knifeRect.top + 10;

    if (tipX > cakeRect.left + 60 && tipX < cakeRect.right - 60 &&
        tipY > cakeRect.top && tipY < cakeRect.bottom) {

      // CUT!
      hasCut = true;
      const rel = getCanvasRelativePos({ clientX: tipX, clientY: tipY });
      performCut(rel.x);

    } else {
      // Return knife to original pos
      knifeTool.style.transform = 'rotate(15deg) scale(1)';
      knifeDragX = 0; knifeDragY = 0;
    }
  }

  function performCut(cutX) {
    // Clamp to reasonable area
    const minX = CAKE.cx - CAKE.tiers[0].w / 2 + 40;
    const maxX = CAKE.cx + CAKE.tiers[0].w / 2 - 40;
    const clamped = Math.min(Math.max(cutX, minX), maxX);
    cakeCutLine = clamped;

    // Cut animation: knife sweeps down
    knifeTool.style.transition = 'transform 0.6s cubic-bezier(0.25,1,0.5,1)';
    knifeTool.style.transform = `translate(${knifeDragX}px, ${knifeDragY + 180}px) rotate(2deg) scale(1.1)`;

    // Play cut sound
    [350, 280, 200].forEach((f, i) => setTimeout(() => playTone(f,'sawtooth',0.15,0.2), i * 80));

    setTimeout(() => {
      // Redraw cake with cut
      drawCake();

      // Knife fades out
      knifeTool.classList.add('hidden-knife');

      // Slice pulls out
      setTimeout(() => {
        drawSlice();
        cakeCutSlice.classList.add('pulled');
        playTone(784,'sine',0.2,0.4);
      }, 400);

      // Grand celebration!
      setTimeout(() => {
        celebrateGrandFinale();
      }, 900);

    }, 500);
  }

  function celebrateGrandFinale() {
    if (sceneStatus) sceneStatus.textContent = 'Happy Birthday, Chaya! 🎉💜🎂';
    if (celebMsg)   celebMsg.classList.add('revealed');
    if (cakeAmbient){ cakeAmbient.classList.remove('dim'); cakeAmbient.classList.add('bright'); }

    bigFireworksBurst(6000);
    confettiBurst(140);
    playHappyBirthday();

    showToast('🎉 Happy Birthday Chaya! May every dream come true! 💖💜', 5000);

    // Spawn floating hearts
    for (let i = 0; i < 20; i++) {
      setTimeout(() => {
        const h = document.createElement('span');
        h.className = 'floating-heart-burst';
        h.textContent = ['💖','💜','🌸','✨','🎂','🥳'][Math.floor(Math.random()*6)];
        h.style.left = Math.random() * window.innerWidth + 'px';
        h.style.top  = window.innerHeight * 0.5 + 'px';
        h.style.setProperty('--tx', (Math.random()-0.5)*300 + 'px');
        document.body.appendChild(h);
        setTimeout(() => h.remove(), 3000);
      }, i * 200);
    }
  }

  /* Attach knife events */
  if (knifeTool) {
    knifeTool.addEventListener('mousedown',  onKnifePointerDown);
    knifeTool.addEventListener('touchstart', onKnifePointerDown, {passive:false});
  }
  document.addEventListener('mousemove',  onPointerMove);
  document.addEventListener('touchmove',  onPointerMove, {passive:false});
  document.addEventListener('mouseup',    onPointerUp);
  document.addEventListener('touchend',   onPointerUp);

  /* ══════════════════════════════════════════════════════════
     8. TOOLBAR BUTTONS
     ══════════════════════════════════════════════════════════ */
  document.getElementById('btnMoreFireworks')?.addEventListener('click', () => {
    bigFireworksBurst(3000);
    showToast('🎆 Fireworks for Chaya! ✨');
  });

  document.getElementById('btnMoreConfetti')?.addEventListener('click', () => {
    confettiBurst(90);
    showToast('🎊 Confetti rain! 🌈');
  });

  document.getElementById('btnPlaySong')?.addEventListener('click', () => {
    playHappyBirthday();
    confettiBurst(40);
    showToast('🎶 Happy Birthday to you! ♡');
  });

  document.getElementById('btnReplay')?.addEventListener('click', () => {
    location.reload();
  });

  document.getElementById('headerHeartBtn')?.addEventListener('click', (e) => {
    const h = document.createElement('span');
    h.className = 'floating-heart-burst';
    h.textContent = '💜';
    h.style.left = e.clientX + 'px';
    h.style.top  = e.clientY + 'px';
    h.style.setProperty('--tx', '0px');
    document.body.appendChild(h);
    setTimeout(() => h.remove(), 2500);
  });

  /* ══════════════════════════════════════════════════════════
     9. INIT
     ══════════════════════════════════════════════════════════ */
  // Draw cake immediately so it's visible before countdown ends
  layoutTiers();
  drawCake();

  // Small delay then start countdown
  setTimeout(startCountdown, 400);

})();
