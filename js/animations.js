/* MISHKAFAIM — animations.js
   GSAP + ScrollTrigger choreography:
     1. Hero word-by-word entrance
     2. Hero image gentle float (overrides CSS fallback)
     3. Sticky horizontal scroll (pinned, ~5 cards wide)
     4. Per-card product → model crossfade tied to scroll progress
     5. Expanding story: image grows + product→model crossfade + letter reveal
*/

(function () {
  'use strict';

  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

  // 1. HERO — words fade up after the loader finishes
  // ------------------------------------------------------
  const heroWords = document.querySelectorAll('.hero__title .word');
  if (heroWords.length) {
    if (reduced) {
      gsap.set(heroWords, { opacity: 1, y: 0 });
    } else {
      gsap.to(heroWords, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        ease: 'power3.out',
        stagger: 0.15,
        delay: 1.4 // wait for loader split
      });
    }
  }

  // 2. HERO — image float (GSAP yoyo overrides CSS @keyframes)
  // ------------------------------------------------------
  const heroImg = document.querySelector('.hero__image-wrap');
  if (heroImg && !reduced) {
    heroImg.style.animation = 'none'; // disable CSS fallback
    gsap.fromTo(heroImg,
      { y: -20 },
      { y: 20, duration: 4, ease: 'sine.inOut', yoyo: true, repeat: -1 }
    );
  }

  // 3 & 4. HORIZONTAL SCROLL with per-card crossfade
  // ------------------------------------------------------
  const horizontal = document.querySelector('.horizontal');
  const track      = document.querySelector('.horizontal__track');
  const cards      = gsap.utils.toArray('.hcard');
  const counterEl  = document.querySelector('.js-counter-current');

  if (horizontal && track && cards.length && !isMobile) {
    // total horizontal travel = full track width - one viewport
    const getDistance = () => track.scrollWidth - window.innerWidth;

    // Make sure every model image starts hidden (no flash before JS runs)
    cards.forEach((card) => {
      const model = card.querySelector('.hcard__img--model');
      if (model) model.style.opacity = 0;
    });

    const horizTween = gsap.to(track, {
      x: () => -getDistance(),
      ease: 'none',
      scrollTrigger: {
        trigger: horizontal,
        start: 'top top',
        end: () => '+=' + getDistance(),
        scrub: 1,
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onToggle: (self) => horizontal.classList.toggle('is-pinned', self.isActive),
        onUpdate: (self) => {
          // Per-card progress: each card owns 1/N of the total scroll.
          // Within its window, the model image fades in over the first 70%.
          const p = self.progress;
          const n = cards.length;
          cards.forEach((card, i) => {
            const model = card.querySelector('.hcard__img--model');
            if (!model) return;
            const start = i / n;
            const end   = (i + 0.7) / n;
            const local = Math.max(0, Math.min(1, (p - start) / (end - start)));
            model.style.opacity = local;
          });

          // Counter — whichever card's window we're inside
          if (counterEl) {
            const idx = Math.min(n - 1, Math.floor(p * n));
            const active = cards[idx];
            counterEl.textContent = active.dataset.index || String(idx + 1).padStart(3, '0');
          }
        }
      }
    });
  }

  // 5. EXPANDING STORY — image grows full-screen + crossfade + letters reveal
  // ------------------------------------------------------
  const story        = document.querySelector('.story');
  const storyImage   = document.querySelector('.story__image');
  const storyModelA  = document.querySelector('.story__img--model-a');
  const storyModelB  = document.querySelector('.story__img--model-b');
  const storyLetters = document.querySelectorAll('.story__title span:not(.story__sp)');
  const storyCards   = document.querySelector('.story__cards');

  if (story && storyImage && !isMobile) {
    // Pin the story stage and run the expansion over ~2.5x viewport
    // (more room because we have three image stages now)
    ScrollTrigger.create({
      trigger: story,
      start: 'top top',
      end:   '+=250%',
      pin: '.story__stage',
      scrub: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        const p = self.progress;
        // Image width grows 300px → 100vw (capped). The 2examples.jpg is
        // portrait, so keep the same 9/16 aspect for the wrapper.
        const startW = 300;
        const endW   = window.innerWidth;
        const startH = startW * (16 / 9);
        const endH   = window.innerHeight;
        const w = startW + (endW - startW) * p;
        const h = startH + (endH - startH) * p;
        storyImage.style.width  = w + 'px';
        storyImage.style.height = h + 'px';

        // Three-stage crossfade:
        //   0.00 – 0.30  : only the product (two pairs of glasses)
        //   0.30 – 0.55  : fade in modelA (amber pair on model)
        //   0.55 – 0.80  : fade in modelB (blue pair on model)
        //   0.80 – 1.00  : modelB stays full, glass cards appear
        const fadeA = Math.max(0, Math.min(1, (p - 0.30) / 0.25));
        const fadeB = Math.max(0, Math.min(1, (p - 0.55) / 0.25));
        if (storyModelA) storyModelA.style.opacity = fadeA;
        if (storyModelB) storyModelB.style.opacity = fadeB;

        // Letters reveal across the first 70% of scroll
        const totalLetters = storyLetters.length;
        const revealCount = Math.floor(Math.min(1, p / 0.7) * totalLetters);
        storyLetters.forEach((letter, i) => {
          const on = i < revealCount;
          letter.style.opacity = on ? '1' : '0';
          letter.style.transform = on ? 'translateY(0)' : 'translateY(20px)';
          letter.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        });

        // Show glass cards once fully expanded
        if (storyCards) storyCards.classList.toggle('is-visible', p > 0.85);
      }
    });
  } else if (storyLetters.length) {
    // Mobile fallback: just reveal letters all at once + show final image
    storyLetters.forEach((l) => { l.style.opacity = '1'; l.style.transform = 'none'; });
    if (storyModelA) storyModelA.style.opacity = '1';
    if (storyModelB) storyModelB.style.opacity = '1';
  }

  // Refresh ScrollTrigger after images load (so sizes are correct)
  window.addEventListener('load', () => ScrollTrigger.refresh());
  window.addEventListener('resize', () => ScrollTrigger.refresh());

})();
