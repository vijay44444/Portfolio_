/* =========================================================
   main.js — UI interactions
   1. Custom glow cursor (disabled on touch devices)
   2. CSS 3D tilt handler for .tilt-card elements
   3. Sticky navbar background on scroll + mobile toggle
   4. Scroll-triggered reveal animations via IntersectionObserver
   ========================================================= */

document.addEventListener('DOMContentLoaded', () => {

  /* ---------------------------------------------------------
     1. Custom cursor
     Skips entirely on touch devices so it doesn't ghost-follow
     the last tap position.
  --------------------------------------------------------- */
  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const cursorDot = document.getElementById('cursor-dot');

  if (isTouch) {
    document.body.classList.add('touch-device');
  } else {
    window.addEventListener('mousemove', (e) => {
      cursorDot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%, -50%)`;
    });
  }

  /* ---------------------------------------------------------
     2. CSS 3D Tilt effect
     For each .tilt-card:
       - on mousemove, find the cursor position relative to the
         card's center (normalized -1..1 on each axis)
       - map that offset to a rotation angle (maxAngle caps it)
       - rotateX uses the Y offset (inverted) and rotateY uses
         the X offset, producing a "leaning toward the cursor" feel
       - translateZ lifts the card slightly toward the viewer
       - on mouseleave, animate back to a flat resting state
  --------------------------------------------------------- */
  const maxAngle = 10; // degrees, caps how far a card can tilt

  document.querySelectorAll('.tilt-card').forEach((card) => {
    const inner = card.querySelector('.tilt-inner') || card;

    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

      const rotateY = dx * maxAngle;
      const rotateX = -dy * maxAngle;

      inner.style.transform =
        `rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(10px)`;
    });

    card.addEventListener('mouseleave', () => {
      inner.style.transform = 'rotateX(0deg) rotateY(0deg) translateZ(0px)';
    });
  });

  /* ---------------------------------------------------------
     3. Navbar: add solid background once the page scrolls past
     the hero, and handle the mobile hamburger toggle.
  --------------------------------------------------------- */
  const navbar = document.getElementById('navbar');
  const navLinks = document.getElementById('nav-links');
  const navToggle = document.getElementById('nav-toggle');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  });

  navToggle.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Close mobile menu after tapping a link
  navLinks.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => navLinks.classList.remove('open'));
  });

  /* ---------------------------------------------------------
     4. Scroll reveal — fade/slide elements in as they enter
     the viewport. Unobserve after reveal to keep it cheap.
  --------------------------------------------------------- */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  document.querySelectorAll('.reveal').forEach((el) => revealObserver.observe(el));

});