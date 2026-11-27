/* =========================================================
   "FOR MY BESTIE" BIRTHDAY WEBSITE - INTERACTIVE SCRIPTS
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {
  // Elements
  const btnYes = document.getElementById('btnYes');
  const btnNo = document.getElementById('btnNo');
  const homeGiftBox = document.getElementById('homeGiftBox');
  const homeCard = document.querySelector('.card-home-excited');
  
  const celebrateNowBtn = document.getElementById('celebrateNowBtn');
  const openSurpriseHeroBtn = document.getElementById('openSurpriseHeroBtn');
  const btnLoveYouToo = document.getElementById('btnLoveYouToo');
  const headerHeartBtn = document.getElementById('headerHeartBtn');
  const heroNavHeart = document.getElementById('heroNavHeart');
  const openMoreMemoriesBtn = document.getElementById('openMoreMemoriesBtn');
  
  const interactiveEnvelope = document.getElementById('interactiveEnvelope');
  const surpriseGiftBox = document.getElementById('surpriseGiftBox');
  const toastMessage = document.getElementById('toastMessage');
  const confettiLayer = document.getElementById('confetti-layer');
  const ambientLayer = document.getElementById('ambient-layer');
  
  // Lightbox elements
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  
  // Audio Player Elements
  const btnPlayPause = document.getElementById('btnPlayPause');
  const playIcon = document.getElementById('playIcon');
  const pauseIcon = document.getElementById('pauseIcon');
  const vinylDisc = document.getElementById('vinylDisc');
  const tonearm = document.getElementById('tonearm');
  const progressBar = document.getElementById('progressBar');
  const progressFill = document.getElementById('progressFill');
  const scrubberKnob = document.getElementById('scrubberKnob');
  const audioCurrentTime = document.getElementById('audioCurrentTime');
  const audioDuration = document.getElementById('audioDuration');
  const btnShuffle = document.getElementById('btnShuffle');
  const btnRepeat = document.getElementById('btnRepeat');
  const btnPrev = document.getElementById('btnPrev');
  const btnNext = document.getElementById('btnNext');

  // ================= 1. AMBIENT FLOATING PARTICLES =================
  function initAmbientParticles() {
    if (!ambientLayer) return;
    const symbols = ['✦', '✨', '🌸', '♡', '💜', '🍃', '⭐'];
    const count = 16;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'ambient-particle';
      p.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      p.style.left = `${Math.random() * 100}%`;
      p.style.animationDuration = `${12 + Math.random() * 14}s`;
      p.style.animationDelay = `${Math.random() * 10}s`;
      p.style.fontSize = `${12 + Math.random() * 14}px`;
      ambientLayer.appendChild(p);
    }
  }
  initAmbientParticles();

  // ================= 2. PLAYFUL RUNAWAY "YES" BUTTON (HOME PAGE) =================
  if (btnYes) {
    const funnyYesPhrases = [
      'Yes! 💖',
      'Catch me! 🏃‍♀️',
      'Almost! 💨',
      "So close! 😋",
      'Try again! 😂',
      'You can do it! 💕',
      'Keep chasing! 🤭',
      'Nearly! 🌸',
      'One more try! ✨',
      'Got me? 💖'
    ];
    let yesPhraseIndex = 0;
    let yesCatchCount = 0;

    function moveYesButton(e) {
      if (e) e.preventDefault();

      const margin = 50;
      const btnWidth = btnYes.offsetWidth || 140;
      const btnHeight = btnYes.offsetHeight || 54;

      const maxX = Math.max(margin, window.innerWidth - btnWidth - margin);
      const maxY = Math.max(margin, window.innerHeight - btnHeight - margin);

      const randX = Math.floor(Math.random() * maxX);
      const randY = Math.floor(Math.random() * maxY);

      btnYes.style.position = 'fixed';
      btnYes.style.left = `${Math.max(margin, randX)}px`;
      btnYes.style.top = `${Math.max(margin, randY)}px`;
      btnYes.style.zIndex = '9999';
      btnYes.style.transition = 'left 0.18s cubic-bezier(0.25,0.8,0.25,1), top 0.18s cubic-bezier(0.25,0.8,0.25,1)';
      btnYes.style.transform = `rotate(${(Math.random() - 0.5) * 18}deg) scale(${0.95 + Math.random() * 0.12})`;

      yesPhraseIndex = (yesPhraseIndex + 1) % funnyYesPhrases.length;
      btnYes.innerHTML = `<span>${funnyYesPhrases[yesPhraseIndex]}</span>`;

      yesCatchCount++;
      if (e && e.clientX) {
        spawnHeartBurst(e.clientX, e.clientY);
      }

      // After 3+ chases, slow it down so user can catch it (reward!)
      if (yesCatchCount >= 3) {
        btnYes.style.transition = 'left 0.5s ease, top 0.5s ease';
        btnYes.innerHTML = `<span>Catch me! 💖</span>`;
      }
    }

    // Dodge on mouse approach
    btnYes.addEventListener('mouseenter', moveYesButton);
    btnYes.addEventListener('touchstart', moveYesButton, { passive: false });

    // When finally caught/clicked — celebrate and navigate!
    btnYes.addEventListener('click', (e) => {
      // Reset to prevent another dodge
      btnYes.removeEventListener('mouseenter', moveYesButton);
      btnYes.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
      btnYes.style.transform = 'scale(1.25)';
      btnYes.innerHTML = `<span>Yay! 🎉</span>`;
      btnYes.classList.add('clicked');

      // Explosion of confetti and hearts
      createConfettiBurst(150);
      spawnHeartBurst(e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);

      // Open the gift box
      const giftBox3D = homeGiftBox?.querySelector('.gift-box-3d');
      if (giftBox3D) {
        giftBox3D.classList.add('opened', 'gift-pop');
      }

      // Play chime effect
      playChimeEffect();

      showToast('💖 You caught it! Get ready for your surprise... ✨');

      // Card blur/fade exit
      if (homeCard) {
        setTimeout(() => homeCard.classList.add('leaving'), 300);
      }

      // Full-screen portal overlay
      let transitionOverlay = document.querySelector('.page-transition-overlay');
      if (!transitionOverlay) {
        transitionOverlay = document.createElement('div');
        transitionOverlay.className = 'page-transition-overlay';
        transitionOverlay.innerHTML = `
          <div class="transition-sparkle-center">💖</div>
          <p class="transition-text">Opening your surprise... ✨</p>
        `;
        document.body.appendChild(transitionOverlay);
      }

      setTimeout(() => transitionOverlay.classList.add('active'), 450);
      setTimeout(() => { window.location.href = 'special.html'; }, 1400);
    });
  }

  // ================= 3. "NO" BUTTON — OPENS BIRTHDAY PAGE =================
  if (btnNo) {
    btnNo.addEventListener('click', (e) => {
      e.preventDefault();
      createConfettiBurst(80);
      spawnHeartBurst(e.clientX, e.clientY);
      showToast('😜 Oh no? Here comes a birthday surprise! 🎉');

      if (homeCard) {
        setTimeout(() => homeCard.classList.add('leaving'), 200);
      }

      let transitionOverlay = document.querySelector('.page-transition-overlay');
      if (!transitionOverlay) {
        transitionOverlay = document.createElement('div');
        transitionOverlay.className = 'page-transition-overlay';
        transitionOverlay.innerHTML = `
          <div class="transition-sparkle-center">🎉</div>
          <p class="transition-text">Bringing a birthday surprise... ✨</p>
        `;
        document.body.appendChild(transitionOverlay);
      }

      setTimeout(() => transitionOverlay.classList.add('active'), 350);
      setTimeout(() => { window.location.href = 'birthday.html'; }, 1200);
    });
  }

  // Melodic Chime Sound Effect for Yes Button
  function playChimeEffect() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const now = ctx.currentTime + i * 0.12;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.25, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.65);
      });
    } catch (err) {
      // AudioContext fallback ignored if blocked
    }
  }

  // ================= 4. INTERACTIVE WEB AUDIO MUSIC SYNTHESIZER =================
  let isPlaying = false;
  let audioCtx = null;
  let melodyInterval = null;
  let playbackSeconds = 105; // 1:45
  const totalDuration = 263; // 4:23

  // "Perfect" by Ed Sheeran Melody Notes (Hz)
  const melodyNotes = [
    { f: 440.00, d: 0.4 }, // A4
    { f: 493.88, d: 0.4 }, // B4
    { f: 554.37, d: 0.6 }, // C#5
    { f: 554.37, d: 0.4 }, // C#5
    { f: 493.88, d: 0.4 }, // B4
    { f: 440.00, d: 0.8 }, // A4
    { f: 369.99, d: 0.4 }, // F#4
    { f: 440.00, d: 0.6 }, // A4
    { f: 440.00, d: 0.4 }, // A4
    { f: 493.88, d: 0.4 }, // B4
    { f: 554.37, d: 0.6 }, // C#5
    { f: 659.25, d: 0.8 }, // E5
    { f: 554.37, d: 0.6 }, // C#5
    { f: 493.88, d: 0.6 }, // B4
    { f: 440.00, d: 1.0 }  // A4
  ];
  let noteIndex = 0;

  function formatTime(secs) {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
  }

  function playSynthNote(freq, dur) {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }

    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    // Soft warm attack & gentle decay
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc.stop(now + dur);
  }

  function startMusicPlayback() {
    isPlaying = true;
    if (playIcon) playIcon.classList.add('hidden');
    if (pauseIcon) pauseIcon.classList.remove('hidden');
    if (vinylDisc) vinylDisc.classList.add('spinning');
    if (tonearm) tonearm.classList.add('playing');

    melodyInterval = setInterval(() => {
      const note = melodyNotes[noteIndex];
      playSynthNote(note.f, note.d);
      noteIndex = (noteIndex + 1) % melodyNotes.length;

      playbackSeconds = (playbackSeconds + 1) % totalDuration;
      updatePlaybackUI();
    }, 650);

    showToast('🎵 Playing "Perfect" for Bestie ♡');
  }

  function stopMusicPlayback() {
    isPlaying = false;
    if (playIcon) playIcon.classList.remove('hidden');
    if (pauseIcon) pauseIcon.classList.add('hidden');
    if (vinylDisc) vinylDisc.classList.remove('spinning');
    if (tonearm) tonearm.classList.remove('playing');

    if (melodyInterval) {
      clearInterval(melodyInterval);
      melodyInterval = null;
    }
  }

  function updatePlaybackUI() {
    if (!progressFill || !scrubberKnob || !audioCurrentTime) return;
    const pct = (playbackSeconds / totalDuration) * 100;
    progressFill.style.width = `${pct}%`;
    scrubberKnob.style.left = `${pct}%`;
    audioCurrentTime.textContent = formatTime(playbackSeconds);
  }

  if (btnPlayPause) {
    btnPlayPause.addEventListener('click', () => {
      if (isPlaying) {
        stopMusicPlayback();
      } else {
        startMusicPlayback();
      }
    });
  }

  if (progressBar) {
    progressBar.addEventListener('click', (e) => {
      const rect = progressBar.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const pct = Math.max(0, Math.min(1, clickX / rect.width));
      playbackSeconds = Math.floor(pct * totalDuration);
      updatePlaybackUI();
    });
  }

  [btnShuffle, btnRepeat, btnPrev, btnNext].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        btn.style.transform = 'scale(0.88)';
        setTimeout(() => { btn.style.transform = ''; }, 150);
        showToast('✨ Track updated with love!');
      });
    }
  });

  // ================= 5. POLAROID LIGHTBOX PREVIEW =================
  const polaroids = document.querySelectorAll('.hanging-polaroid, .scrapbook-polaroid, .hero-polaroid');
  polaroids.forEach(card => {
    card.addEventListener('click', () => {
      const img = card.querySelector('img');
      const caption = card.getAttribute('data-title') || card.querySelector('.polaroid-caption')?.textContent || 'Our favorite memory ♡';
      
      if (img && lightboxModal && lightboxImg && lightboxCaption) {
        lightboxImg.src = img.src;
        lightboxCaption.textContent = caption;
        lightboxModal.classList.add('active');
      }
    });
  });

  function closeLightbox() {
    if (lightboxModal) lightboxModal.classList.remove('active');
  }

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // ================= 6. CELEBRATION EFFECTS (CONFETTI & HEARTS) =================
  function createConfettiBurst(count = 70) {
    if (!confettiLayer) return;
    const colors = ['#a082ba', '#d4af37', '#ff94b8', '#99e2b4', '#b8c0ff', '#ffe3a8', '#f3c4fb'];

    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDuration = `${3 + Math.random() * 2.5}s`;
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      piece.style.width = `${8 + Math.random() * 8}px`;
      piece.style.height = `${12 + Math.random() * 10}px`;
      piece.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      confettiLayer.appendChild(piece);

      setTimeout(() => piece.remove(), 6000);
    }
  }

  function spawnHeartBurst(originX, originY) {
    const symbols = ['💖', '💜', '🌸', '✨', '💐', '♡', '🎉', '😂'];
    for (let i = 0; i < 16; i++) {
      const heart = document.createElement('span');
      heart.className = 'floating-heart-burst';
      heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      heart.style.left = `${originX || window.innerWidth / 2}px`;
      heart.style.top = `${originY || window.innerHeight / 2}px`;
      heart.style.setProperty('--tx', `${(Math.random() - 0.5) * 260}px`);
      heart.style.animationDelay = `${Math.random() * 0.3}s`;
      document.body.appendChild(heart);

      setTimeout(() => heart.remove(), 3000);
    }
  }

  function showToast(msg) {
    if (!toastMessage) return;
    toastMessage.textContent = msg;
    toastMessage.classList.add('show');
    setTimeout(() => {
      toastMessage.classList.remove('show');
    }, 2800);
  }

  // ================= 7. INTERACTIVE ACTIONS =================
  if (interactiveEnvelope) {
    interactiveEnvelope.addEventListener('click', (e) => {
      interactiveEnvelope.style.transform = 'scale(1.08) rotate(1deg)';
      setTimeout(() => { interactiveEnvelope.style.transform = ''; }, 300);
      spawnHeartBurst(e.clientX, e.clientY);
      showToast('💌 "You are truly my favorite person forever!" ♡');
    });
  }

  if (surpriseGiftBox) {
    surpriseGiftBox.addEventListener('click', (e) => {
      surpriseGiftBox.classList.toggle('opened');
      createConfettiBurst(80);
      spawnHeartBurst(e.clientX, e.clientY);
      showToast('🎁 Happy Birthday! Endless love and joy for you! ✨');
    });
  }

  if (celebrateNowBtn) {
    celebrateNowBtn.addEventListener('click', (e) => {
      createConfettiBurst(100);
      spawnHeartBurst(e.clientX, e.clientY);
      showToast('🎉 Time to celebrate the best human in the world! 🥳');
    });
  }

  if (btnLoveYouToo) {
    btnLoveYouToo.addEventListener('click', (e) => {
      createConfettiBurst(120);
      spawnHeartBurst(e.clientX, e.clientY);
      showToast('💖 I Love You Too, Bestie! Forever & Always! ♡');
      surpriseGiftBox?.classList.add('opened');
    });
  }

  if (openSurpriseHeroBtn) {
    openSurpriseHeroBtn.addEventListener('click', (e) => {
      createConfettiBurst(60);
      spawnHeartBurst(e.clientX, e.clientY);
    });
  }

  if (openMoreMemoriesBtn) {
    openMoreMemoriesBtn.addEventListener('click', () => {
      showToast('📷 Opening scrapbook of our thousand adventures! ♡');
      createConfettiBurst(40);
    });
  }

  [headerHeartBtn, heroNavHeart].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', (e) => {
        btn.style.transform = 'scale(1.3)';
        setTimeout(() => { btn.style.transform = ''; }, 200);
        spawnHeartBurst(e.clientX, e.clientY);
        showToast('💜 Sending endless bestie love! 🌸');
      });
    }
  });

  // Interactive Sticky Note effects
  const stickyNote = document.querySelector('.sticky-note');
  if (stickyNote) {
    stickyNote.addEventListener('click', (e) => {
      createConfettiBurst(60);
      spawnHeartBurst(e.clientX, e.clientY);
      showToast('💌 You found the secret note! Iniye Porandhnaal Vazhthukal! ❤️');
    });
  }

  // Mouse movement magical sparkle trail
  const specialCard = document.querySelector('.card-special');
  if (specialCard) {
    specialCard.addEventListener('mousemove', (e) => {
      if (Math.random() > 0.12) return; 
      
      const sparkle = document.createElement('span');
      sparkle.className = 'mouse-sparkle';
      sparkle.textContent = ['✦', '✨', '⭐', '♡', '🌸', '🎈'][Math.floor(Math.random() * 6)];
      
      sparkle.style.left = `${e.pageX}px`;
      sparkle.style.top = `${e.pageY}px`;
      
      const size = 12 + Math.random() * 16;
      sparkle.style.fontSize = `${size}px`;
      sparkle.style.color = ['#ffccd5', '#ffb3c1', '#c5aedb', '#e2cfea', '#ffe3a8', '#d4af37'][Math.floor(Math.random() * 6)];
      
      document.body.appendChild(sparkle);
      
      setTimeout(() => {
        sparkle.style.opacity = '0';
        sparkle.style.transform = 'translateY(-20px) scale(0.4) rotate(90deg)';
      }, 50);
      
      setTimeout(() => sparkle.remove(), 800);
    });
  }
});
