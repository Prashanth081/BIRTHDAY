document.addEventListener('DOMContentLoaded', () => {
  const bloom = document.querySelector('.heart-bloom');
  const falling = document.querySelector('.falling-hearts');
  if (!bloom || !falling) return;

  const random = (seed) => {
    const value = Math.sin(seed * 12.9898) * 43758.5453;
    return value - Math.floor(value);
  };

  const heartOutline = [];
  for (let step = 0; step <= 180; step++) {
    const angle = (step / 180) * Math.PI * 2;
    const sine = Math.sin(angle);
    const x = 16 * sine ** 3;
    const y = 13 * Math.cos(angle) - 5 * Math.cos(angle * 2) - 2 * Math.cos(angle * 3) - Math.cos(angle * 4);
    heartOutline.push({ x, y });
  }

  const isInsideHeart = (x, y) => {
    let inside = false;
    for (let index = 0, previous = heartOutline.length - 1; index < heartOutline.length; previous = index++) {
      const currentPoint = heartOutline[index];
      const previousPoint = heartOutline[previous];
      const crossesEdge = (currentPoint.y > y) !== (previousPoint.y > y);
      const edgeX = ((previousPoint.x - currentPoint.x) * (y - currentPoint.y)) /
        (previousPoint.y - currentPoint.y) + currentPoint.x;
      if (crossesEdge && x < edgeX) inside = !inside;
    }
    return inside;
  };

  let index = 0;
  let candidate = 0;
  while (index < 1000 && candidate < 10000) {
    candidate++;
    const heart = document.createElement('span');
    const heartX = random(candidate + 1) * 32 - 16;
    const heartY = random(candidate + 21) * 29 - 17;
    if (!isInsideHeart(heartX, heartY)) continue;

    const x = 50 + heartX * 2.95;
    const y = 34 - heartY * 2.35;
    heart.textContent = '♥';
    heart.style.setProperty('--x', `${x}%`);
    heart.style.setProperty('--y', `${y}%`);
    heart.style.setProperty('--size', `${1.1 + random(candidate + 41) * 1.4}rem`);
    heart.style.setProperty('--delay', `${2.4 + random(candidate + 61) * 5}s`);
    heart.style.color = ['#ed5278', '#f36b8a', '#d9426c', '#f695a8', '#e84c74'][Math.floor(random(candidate + 81) * 5)];
    bloom.appendChild(heart);
    index++;
  }

  for (let index = 0; index < 70; index++) {
    const heart = document.createElement('span');
    heart.textContent = '♥';
    heart.style.setProperty('--fall-x', `${8 + random(index + 101) * 84}%`);
    heart.style.setProperty('--fall-y', `${10 + random(index + 111) * 45}%`);
    heart.style.setProperty('--fall-delay', `${random(index + 121) * 7}s`);
    heart.style.setProperty('--fall-duration', `${4 + random(index + 141) * 4}s`);
    heart.style.setProperty('--size', `${1.2 + random(index + 161) * 1.3}rem`);
    falling.appendChild(heart);
  }

  function buildMorphoButterflyHTML(uid) {
    return `
      <div class="butterfly-body-3d">
        <div class="butterfly-wing-wrap wing-left-wrap">
          <svg class="morpho-wing-svg" viewBox="0 0 65 85" fill="none" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="morphoBlue_${uid}" x1="100%" y1="50%" x2="0%" y2="0%">
                <stop offset="0%" stop-color="#00f7ff" />
                <stop offset="28%" stop-color="#0099ff" />
                <stop offset="65%" stop-color="#0044cc" />
                <stop offset="92%" stop-color="#0b1740" />
                <stop offset="100%" stop-color="#050a1d" />
              </linearGradient>
              <linearGradient id="morphoShine_${uid}" x1="10%" y1="0%" x2="90%" y2="100%">
                <stop offset="0%" stop-color="#ffffff" stop-opacity="0.85" />
                <stop offset="35%" stop-color="#6bebff" stop-opacity="0.45" />
                <stop offset="70%" stop-color="#0094ff" stop-opacity="0.12" />
                <stop offset="100%" stop-color="#000000" stop-opacity="0" />
              </linearGradient>
              <radialGradient id="wingGlow_${uid}" cx="80%" cy="40%" r="60%">
                <stop offset="0%" stop-color="#80f3ff" stop-opacity="0.65" />
                <stop offset="60%" stop-color="#0080ff" stop-opacity="0.25" />
                <stop offset="100%" stop-color="#000000" stop-opacity="0" />
              </radialGradient>
            </defs>
            <path d="M63 46 C56 26 47 8 30 2 C16 -3 4 4 1 17 C-2 30 5 44 20 54 C35 64 52 58 63 46 Z" fill="url(#morphoBlue_${uid})" stroke="#060c22" stroke-width="1.4" stroke-linejoin="round" />
            <path d="M61 44 C54 28 45 12 30 5 C19 0 8 7 5 19 C3 29 9 41 22 49 C35 57 49 53 61 44 Z" fill="url(#morphoShine_${uid})" />
            <path d="M58 42 C50 30 42 18 30 10 C22 5 13 11 11 20 C9 28 14 38 24 45 C34 52 47 48 58 42 Z" fill="url(#wingGlow_${uid})" />
            <path d="M62 46 C45 34 25 24 10 19 M62 46 C42 38 27 38 14 32 M62 46 C48 46 34 52 20 54 M62 46 C52 22 36 12 24 7" stroke="rgba(255,255,255,0.48)" stroke-width="0.9" stroke-linecap="round" />
            <circle cx="4" cy="11" r="1.3" fill="#ffffff" opacity="0.95" />
            <circle cx="10" cy="5" r="1.4" fill="#ffffff" opacity="0.95" />
            <circle cx="19" cy="2.5" r="1.5" fill="#ffffff" opacity="0.95" />
            <circle cx="30" cy="3.5" r="1.4" fill="#ffffff" opacity="0.9" />
            <circle cx="2" cy="22" r="1.2" fill="#ffffff" opacity="0.95" />
            <circle cx="4" cy="33" r="1.2" fill="#ffffff" opacity="0.85" />
            <path d="M61 44 C49 55 33 65 20 74 C11 81 18 90 30 87 C44 83 55 69 63 50 Z" fill="url(#morphoBlue_${uid})" stroke="#060c22" stroke-width="1.2" stroke-linejoin="round" />
            <path d="M58 45 C48 54 35 63 24 70 C17 76 21 83 31 80 C41 77 50 66 59 49 Z" fill="url(#wingGlow_${uid})" />
            <path d="M61 44 C47 57 34 68 23 76 M61 44 C52 64 41 76 31 82" stroke="rgba(255,255,255,0.4)" stroke-width="0.8" stroke-linecap="round" />
            <circle cx="17" cy="78" r="1.2" fill="#ffffff" opacity="0.95" />
            <circle cx="24" cy="84" r="1.3" fill="#ffffff" opacity="0.95" />
            <circle cx="34" cy="85" r="1.2" fill="#ffffff" opacity="0.9" />
          </svg>
        </div>
        <div class="butterfly-center-body">
          <div class="butterfly-antennae">
            <span class="antenna-left"></span>
            <span class="antenna-right"></span>
          </div>
          <div class="butterfly-head"></div>
          <div class="butterfly-thorax"></div>
          <div class="butterfly-abdomen"></div>
        </div>
        <div class="butterfly-wing-wrap wing-right-wrap">
          <svg class="morpho-wing-svg" viewBox="0 0 65 85" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M63 46 C56 26 47 8 30 2 C16 -3 4 4 1 17 C-2 30 5 44 20 54 C35 64 52 58 63 46 Z" fill="url(#morphoBlue_${uid})" stroke="#060c22" stroke-width="1.4" stroke-linejoin="round" />
            <path d="M61 44 C54 28 45 12 30 5 C19 0 8 7 5 19 C3 29 9 41 22 49 C35 57 49 53 61 44 Z" fill="url(#morphoShine_${uid})" />
            <path d="M58 42 C50 30 42 18 30 10 C22 5 13 11 11 20 C9 28 14 38 24 45 C34 52 47 48 58 42 Z" fill="url(#wingGlow_${uid})" />
            <path d="M62 46 C45 34 25 24 10 19 M62 46 C42 38 27 38 14 32 M62 46 C48 46 34 52 20 54 M62 46 C52 22 36 12 24 7" stroke="rgba(255,255,255,0.48)" stroke-width="0.9" stroke-linecap="round" />
            <circle cx="4" cy="11" r="1.3" fill="#ffffff" opacity="0.95" />
            <circle cx="10" cy="5" r="1.4" fill="#ffffff" opacity="0.95" />
            <circle cx="19" cy="2.5" r="1.5" fill="#ffffff" opacity="0.95" />
            <circle cx="30" cy="3.5" r="1.4" fill="#ffffff" opacity="0.9" />
            <circle cx="2" cy="22" r="1.2" fill="#ffffff" opacity="0.95" />
            <circle cx="4" cy="33" r="1.2" fill="#ffffff" opacity="0.85" />
            <path d="M61 44 C49 55 33 65 20 74 C11 81 18 90 30 87 C44 83 55 69 63 50 Z" fill="url(#morphoBlue_${uid})" stroke="#060c22" stroke-width="1.2" stroke-linejoin="round" />
            <path d="M58 45 C48 54 35 63 24 70 C17 76 21 83 31 80 C41 77 50 66 59 49 Z" fill="url(#wingGlow_${uid})" />
            <path d="M61 44 C47 57 34 68 23 76 M61 44 C52 64 41 76 31 82" stroke="rgba(255,255,255,0.4)" stroke-width="0.8" stroke-linecap="round" />
            <circle cx="17" cy="78" r="1.2" fill="#ffffff" opacity="0.95" />
            <circle cx="24" cy="84" r="1.3" fill="#ffffff" opacity="0.95" />
            <circle cx="34" cy="85" r="1.2" fill="#ffffff" opacity="0.9" />
          </svg>
        </div>
      </div>
    `;
  }

  // 1. Special Butterfly that flies in and perches right above the cap
  const birthdayMessage = document.querySelector('.birthday-message');
  if (birthdayMessage) {
    const capButterflyWrap = document.createElement('div');
    capButterflyWrap.className = 'cap-butterfly-wrapper';

    const perchedButterfly = document.createElement('div');
    perchedButterfly.className = 'realistic-butterfly cap-perching-butterfly';
    perchedButterfly.innerHTML = buildMorphoButterflyHTML('cap');

    capButterflyWrap.appendChild(perchedButterfly);
    birthdayMessage.appendChild(capButterflyWrap);
  }

  // 1b. Butterfly that lands on last Tamil letter
  const lastTamilLetter = document.querySelector('.tamil-2');
  if (lastTamilLetter) {
    const tamilButterflyWrap = document.createElement('div');
    tamilButterflyWrap.className = 'tamil-letter-butterfly-wrapper';

    const tamilButterfly = document.createElement('div');
    tamilButterfly.className = 'realistic-butterfly tamil-letter-butterfly';
    tamilButterfly.innerHTML = buildMorphoButterflyHTML('tamil');

    tamilButterflyWrap.appendChild(tamilButterfly);
    lastTamilLetter.appendChild(tamilButterflyWrap);
  }

  // 2. Three butterflies that generate from tree and fly all over the page
  const roamingConfigs = [
    { className: 'roam-path-1', scale: 0.72, duration: '16s', delay: '0.4s', flapSpeed: '0.18s' },
    { className: 'roam-path-2', scale: 0.76, duration: '19s', delay: '3.2s', flapSpeed: '0.16s' },
    { className: 'roam-path-3', scale: 0.64, duration: '17s', delay: '6.5s', flapSpeed: '0.20s' }
  ];

  roamingConfigs.forEach((config, idx) => {
    const butterfly = document.createElement('div');
    butterfly.className = `realistic-butterfly roaming-butterfly ${config.className}`;
    butterfly.style.setProperty('--scale', config.scale);
    butterfly.style.setProperty('--fly-duration', config.duration);
    butterfly.style.setProperty('--fly-delay', config.delay);
    butterfly.style.setProperty('--flap-speed', config.flapSpeed);
    butterfly.innerHTML = buildMorphoButterflyHTML(`roam_${idx}`);
    falling.appendChild(butterfly);
  });

  // 3. Interactive Unique Party Hat Click & Sparkle
  const partyHat = document.querySelector('.birthday-cap');
  if (partyHat) {
    partyHat.addEventListener('click', (e) => {
      partyHat.style.transform = 'rotate(32deg) scale(1.25)';
      setTimeout(() => { partyHat.style.transform = ''; }, 350);

      // Play soft celebratory chime
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        [659.25, 783.99, 1046.50].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const now = ctx.currentTime + idx * 0.08;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.2, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.45);
        });
      } catch (err) { }

      // Spawn sparkle burst around hat
      const rect = partyHat.getBoundingClientRect();
      const originX = rect.left + rect.width / 2;
      const originY = rect.top + rect.height / 2;

      const symbols = ['✨', '✦', '💖', '⭐', '🌸'];
      for (let i = 0; i < 10; i++) {
        const star = document.createElement('span');
        star.className = 'floating-heart-burst';
        star.textContent = symbols[i % symbols.length];
        star.style.left = `${originX}px`;
        star.style.top = `${originY}px`;
        star.style.setProperty('--tx', `${(Math.random() - 0.5) * 180}px`);
        star.style.fontSize = `${14 + Math.random() * 10}px`;
        document.body.appendChild(star);
        setTimeout(() => star.remove(), 2500);
      }
    });
  }

  // 4. "Let's Celebrate the Birthday" Button Click Handler
  const btnCelebrate = document.getElementById('btnCelebrateBirthday');
  if (btnCelebrate) {
    btnCelebrate.addEventListener('click', (e) => {
      e.preventDefault();

      btnCelebrate.style.transform = 'scale(1.15)';
      btnCelebrate.classList.add('clicked');

      // Play rich celebration fanfare
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const chord = [523.25, 659.25, 783.99, 1046.50, 1318.51];
        chord.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const now = ctx.currentTime + idx * 0.07;
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.28, now + 0.03);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.75);
        });
      } catch (err) { }

      // Spawn huge celebratory confetti & hearts explosion
      const rect = btnCelebrate.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const colors = ['#e84c74', '#a855f7', '#f59e0b', '#38bdf8', '#4ade80', '#fb7185'];
      for (let i = 0; i < 80; i++) {
        const confetti = document.createElement('span');
        confetti.className = 'confetti-piece';
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDuration = `${2.5 + Math.random() * 2}s`;
        confetti.style.width = `${8 + Math.random() * 10}px`;
        confetti.style.height = `${10 + Math.random() * 14}px`;
        confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '3px';
        document.body.appendChild(confetti);
        setTimeout(() => confetti.remove(), 4500);
      }

      for (let i = 0; i < 20; i++) {
        const heart = document.createElement('span');
        heart.className = 'floating-heart-burst';
        heart.textContent = ['🎉', '🎂', '💖', '✨', '🥳', '🌸'][Math.floor(Math.random() * 6)];
        heart.style.left = `${cx}px`;
        heart.style.top = `${cy}px`;
        heart.style.setProperty('--tx', `${(Math.random() - 0.5) * 320}px`);
        document.body.appendChild(heart);
        setTimeout(() => heart.remove(), 3000);
      }

      // Smooth page transition overlay
      let transitionOverlay = document.querySelector('.page-transition-overlay');
      if (!transitionOverlay) {
        transitionOverlay = document.createElement('div');
        transitionOverlay.className = 'page-transition-overlay';
        transitionOverlay.innerHTML = `
          <div class="transition-sparkle-center">🎂</div>
          <p class="transition-text">Let's Celebrate the Birthday! ✨</p>
        `;
        document.body.appendChild(transitionOverlay);
      }

      setTimeout(() => transitionOverlay.classList.add('active'), 300);
      setTimeout(() => { window.location.href = 'celebrate.html'; }, 1100);
    });
  }
});