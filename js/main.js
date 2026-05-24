/* MISHKAFAIM — main.js
   Cursor, magnetic buttons, page load, bento touch toggle, AOS init. */

(function () {
  'use strict';

  const isTouch = window.matchMedia('(hover: none)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // -------------------------------------------------------
  // PAGE LOAD — split overlay
  // -------------------------------------------------------
  window.addEventListener('load', () => {
    const loader  = document.querySelector('.loader');
    const top     = document.querySelector('.loader__half--top');
    const bottom  = document.querySelector('.loader__half--bottom');
    const logo    = document.querySelector('.loader__logo');
    if (!loader) return;

    if (reduced) {
      loader.style.display = 'none';
      document.body.classList.add('is-loaded');
      return;
    }

    if (window.gsap) {
      const tl = gsap.timeline({
        onComplete: () => {
          loader.style.display = 'none';
          document.body.classList.add('is-loaded');
        }
      });
      tl.to(logo, { opacity: 1, duration: 0.4, ease: 'power2.out' })
        .to(logo, { opacity: 0, duration: 0.3, delay: 0.4, ease: 'power2.in' })
        .to(top,    { yPercent: -100, duration: 1.0, ease: 'power4.inOut' }, '-=0.1')
        .to(bottom, { yPercent:  100, duration: 1.0, ease: 'power4.inOut' }, '<');
    } else {
      // CSS fallback if GSAP didn't load
      loader.style.transition = 'opacity 0.8s ease';
      loader.style.opacity = '0';
      setTimeout(() => { loader.style.display = 'none'; }, 800);
    }
  });

  // -------------------------------------------------------
  // CUSTOM CURSOR (desktop only)
  // -------------------------------------------------------
  if (!isTouch && window.gsap) {
    const cursor = document.querySelector('.cursor:not(.cursor--dot)');
    const dot    = document.querySelector('.cursor--dot');

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      gsap.to(dot,    { x: mouseX, y: mouseY, duration: 0.05, ease: 'power2.out' });
      gsap.to(cursor, { x: mouseX, y: mouseY, duration: 0.45, ease: 'power3.out' });
    });

    // Grow on hover targets
    const hoverables = 'a, button, .hcard, .bento__cell, .glass-card';
    document.querySelectorAll(hoverables).forEach((el) => {
      el.addEventListener('mouseenter', () => cursor.classList.add('is-hover'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('is-hover'));
    });

    // Hide near edges of window leaving
    document.addEventListener('mouseleave', () => {
      gsap.to([cursor, dot], { opacity: 0, duration: 0.2 });
    });
    document.addEventListener('mouseenter', () => {
      gsap.to([cursor, dot], { opacity: 1, duration: 0.2 });
    });
  } else {
    document.querySelectorAll('.cursor').forEach((c) => (c.style.display = 'none'));
  }

  // -------------------------------------------------------
  // MAGNETIC BUTTONS
  // -------------------------------------------------------
  if (!isTouch && window.gsap && !reduced) {
    const magnets = document.querySelectorAll('.magnetic');
    const STRENGTH = 0.35;
    const RANGE = 100;

    magnets.forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        if (dist < RANGE + Math.max(rect.width, rect.height) / 2) {
          gsap.to(btn, { x: dx * STRENGTH, y: dy * STRENGTH, duration: 0.4, ease: 'power3.out' });
        }
      });
      btn.addEventListener('mouseleave', () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: 'elastic.out(1, 0.4)' });
      });
    });
  }

  // -------------------------------------------------------
  // BENTO — touch toggle (tap to flip between product / model)
  // -------------------------------------------------------
  if (isTouch) {
    document.querySelectorAll('.bento__cell').forEach((cell) => {
      cell.addEventListener('click', (e) => {
        if (!cell.classList.contains('is-touched')) {
          e.preventDefault();
          document.querySelectorAll('.bento__cell.is-touched').forEach((c) => {
            if (c !== cell) c.classList.remove('is-touched');
          });
          cell.classList.add('is-touched');
        }
      });
    });
  }

  // -------------------------------------------------------
  // AOS
  // -------------------------------------------------------
  if (window.AOS) {
    AOS.init({
      duration: 600,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80,
      disable: reduced
    });
  }

  // -------------------------------------------------------
  // Philosophy lines — reveal on scroll (no GSAP needed)
  // -------------------------------------------------------
  const phil = document.querySelector('.philosophy__quote');
  if (phil && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.3 });
    io.observe(phil);
  }

  // -------------------------------------------------------
  // Hero image reveal — clip-path wipe on load
  // -------------------------------------------------------
  document.querySelectorAll('.hero__image-wrap').forEach((el) => {
    el.classList.add('reveal-img');
    requestAnimationFrame(() => {
      setTimeout(() => el.classList.add('is-revealed'), 1400);
    });
  });

})();
