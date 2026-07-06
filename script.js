/* =========================================================
   НІКА & АРТЕМ — script.js
   Book flip mechanics, ambient effects, cursor, final reveal
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     0. Shortcuts
  --------------------------------------------------------- */
  const $  = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const isTouch = window.matchMedia('(hover: none), (pointer: coarse)').matches;

  /* ---------------------------------------------------------
     1. Loading screen
  --------------------------------------------------------- */
  const loader   = $('#loader');
  const scene    = $('#scene');

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('is-hidden');
      scene.classList.add('is-visible');
    }, 2200);
  });
  // Fallback in case 'load' already fired
  setTimeout(() => {
    if (!loader.classList.contains('is-hidden')) {
      loader.classList.add('is-hidden');
      scene.classList.add('is-visible');
    }
  }, 3200);

  /* ---------------------------------------------------------
     2. Custom cursor (desktop only)
  --------------------------------------------------------- */
  const cursorDot  = $('#cursorDot');
  const cursorRing = $('#cursorRing');

  if (!isTouch && window.gsap) {
    const dotX  = gsap.quickTo(cursorDot,  'x', { duration: .08, ease: 'power2.out' });
    const dotY  = gsap.quickTo(cursorDot,  'y', { duration: .08, ease: 'power2.out' });
    const ringX = gsap.quickTo(cursorRing, 'x', { duration: .28, ease: 'power3.out' });
    const ringY = gsap.quickTo(cursorRing, 'y', { duration: .28, ease: 'power3.out' });

    window.addEventListener('mousemove', (e) => {
      dotX(e.clientX);  dotY(e.clientY);
      ringX(e.clientX); ringY(e.clientY);
    });

    $$('button, a, .page-face--front img, .book').forEach(el => {
      el.addEventListener('mouseenter', () => cursorRing.classList.add('is-active'));
      el.addEventListener('mouseleave', () => cursorRing.classList.remove('is-active'));
    });
  } else {
    cursorDot?.remove();
    cursorRing?.remove();
  }

  /* ---------------------------------------------------------
     3. Click ripple
  --------------------------------------------------------- */
  document.addEventListener('pointerdown', (e) => {
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top  = e.clientY + 'px';
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 750);
  });

  /* ---------------------------------------------------------
     4. Mouse parallax tilt on the book
  --------------------------------------------------------- */
  const book = $('#book');
  if (!isTouch && window.gsap) {
    const tiltX = gsap.quickTo(book, 'rotationX', { duration: .6, ease: 'power3.out' });
    const tiltY = gsap.quickTo(book, 'rotationY', { duration: .6, ease: 'power3.out' });

    window.addEventListener('mousemove', (e) => {
      const nx = (e.clientX / window.innerWidth  - 0.5) * 2; // -1..1
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      tiltX(-ny * 6);
      tiltY(nx * 8);
    });
  }

  /* ---------------------------------------------------------
     5. Book page-turn logic
  --------------------------------------------------------- */
  const pages     = $$('.page', book);
  const total     = pages.length;
  const maxFlips  = total - 1; // the last page is revealed, never flipped away itself
  const prevBtn   = $('#prevBtn');
  const nextBtn   = $('#nextBtn');
  const navDotsEl = $('#navDots');
  const introHeader = $('#introHeader');
  let current = 0; // number of pages currently flipped (0 = closed book)

  // build nav dots
  pages.forEach((_, i) => {
    const d = document.createElement('span');
    d.className = 'dot';
    navDotsEl.appendChild(d);
  });
  const dots = $$('.dot', navDotsEl);

  function setZIndex() {
    pages.forEach((p, i) => {
      p.style.zIndex = p.classList.contains('is-flipped')
        ? 20 + i          // flipped pages: later flips sit on top
        : 20 + (total - i); // unflipped: earlier pages sit on top
    });
  }

  function updateUI() {
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === maxFlips;
    dots.forEach((d, i) => d.classList.toggle('is-active', i === Math.min(current, total - 1)));
    introHeader.classList.toggle('is-faded', current > 0);
  }

  function goNext() {
    if (current >= maxFlips) return;
    pages[current].classList.add('is-flipped');
    current++;
    setZIndex();
    updateUI();
    if (current === maxFlips) triggerFinalScene();
  }

  function goPrev() {
    if (current <= 0) return;
    current--;
    pages[current].classList.remove('is-flipped');
    setZIndex();
    updateUI();
    resetFinalScene();
  }

  nextBtn.addEventListener('click', goNext);
  prevBtn.addEventListener('click', goPrev);

  // click on the book itself also turns pages (right side = next, left side = prev)
  book.addEventListener('click', (e) => {
    const rect = book.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX > 0.5) goNext(); else goPrev();
  });

  // swipe support
  let touchStartX = 0;
  book.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  book.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) < 30) return; // treat as tap, handled by click
    if (dx < 0) goNext(); else goPrev();
  }, { passive: true });

  // keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goNext();
    if (e.key === 'ArrowLeft')  goPrev();
  });

  setZIndex();
  updateUI();

  /* ---------------------------------------------------------
     6. Final scene reveal
  --------------------------------------------------------- */
  let finalPlayed = false;
  function triggerFinalScene() {
    if (finalPlayed) return;
    finalPlayed = true;
    const text  = $('#finalText');
    const heart = $('#finalHeart');
    if (window.gsap) {
      gsap.to(text,  { opacity: 1, duration: 1.8, delay: .6, ease: 'power2.out' });
      gsap.to(heart, { opacity: 1, scale: 1, duration: 1.4, delay: 2.2, ease: 'back.out(1.4)' });
    } else {
      text.style.opacity = 1;
      heart.style.opacity = 1;
      heart.style.transform = 'scale(1)';
    }
  }
  function resetFinalScene() {
    if (!finalPlayed) return;
    finalPlayed = false;
    const text  = $('#finalText');
    const heart = $('#finalHeart');
    text.style.opacity = 0;
    heart.style.opacity = 0;
    heart.style.transform = 'scale(.6)';
  }

  // starfield for final page
  const starsWrap = $('#finalStars');
  for (let i = 0; i < 40; i++) {
    const s = document.createElement('span');
    s.style.left = Math.random() * 100 + '%';
    s.style.top  = Math.random() * 100 + '%';
    s.style.animationDelay = (Math.random() * 3) + 's';
    starsWrap.appendChild(s);
  }

  /* ---------------------------------------------------------
     7. Ambient falling hearts + sparkles
  --------------------------------------------------------- */
  const heartSVG = `<svg viewBox="0 0 32 28" width="100%" height="100%"><path d="M16 27 C6 19, 1 12, 1 6.5 C1 2, 5 -.5 9 1 C12 2, 15 5, 16 7 C17 5, 20 2, 23 1 C27 -.5, 31 2, 31 6.5 C31 12, 26 19, 16 27 Z"/></svg>`;

  function spawnHeart() {
    const el = document.createElement('div');
    el.className = 'floating-heart';
    el.innerHTML = heartSVG;
    const size = 10 + Math.random() * 16;
    el.style.left = Math.random() * 100 + 'vw';
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    document.body.appendChild(el);

    const duration = 8 + Math.random() * 6;
    const drift = (Math.random() - 0.5) * 120;

    if (window.gsap) {
      gsap.to(el, {
        y: window.innerHeight + 80,
        x: drift,
        rotation: (Math.random() - 0.5) * 90,
        opacity: 0,
        duration,
        ease: 'none',
        onComplete: () => el.remove()
      });
    } else {
      el.remove();
    }
  }
  setInterval(spawnHeart, 1400);

  function spawnSparkle() {
    const el = document.createElement('div');
    el.className = 'sparkle';
    const size = 2 + Math.random() * 3;
    el.style.width = size + 'px';
    el.style.height = size + 'px';
    el.style.left = Math.random() * 100 + 'vw';
    el.style.top = Math.random() * 100 + 'vh';
    document.body.appendChild(el);

    if (window.gsap) {
      gsap.to(el, {
        opacity: 0,
        scale: 0,
        duration: 1.6 + Math.random(),
        ease: 'power1.out',
        onComplete: () => el.remove()
      });
      gsap.fromTo(el, { opacity: 0, scale: 0 }, { opacity: 1, scale: 1.6, duration: .4 });
    } else {
      el.remove();
    }
  }
  setInterval(spawnSparkle, 500);

});
