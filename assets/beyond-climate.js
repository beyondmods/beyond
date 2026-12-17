/* Beyond Climate · D261 — только локальный прототип.
   JS отвечает только за снег и параллакс; без него страница и навигация остаются рабочими. */
(() => {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Снег — CSS-частицы, а не изображения и не часть HUD. Позиции фиксированы seed,
  // чтобы при каждой загрузке композиция оставалась спокойной и воспроизводимой.
  const snow = document.getElementById('snow');
  if (snow && !reducedMotion.matches) {
    let seed = 0xB30D;
    const rand = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 26; i += 1) {
      const flake = document.createElement('span');
      const size = 2 + rand() * 3.2;
      flake.className = 'snowflake';
      flake.style.setProperty('--x', (rand() * 100).toFixed(2) + '%');
      flake.style.setProperty('--s', size.toFixed(1) + 'px');
      flake.style.setProperty('--o', (0.16 + rand() * 0.48).toFixed(2));
      flake.style.setProperty('--d', (15 + rand() * 17).toFixed(1) + 's');
      flake.style.setProperty('--delay', (-rand() * 32).toFixed(1) + 's');
      flake.style.setProperty('--dx', ((rand() - 0.35) * 130).toFixed(0) + 'px');
      frag.appendChild(flake);
    }
    snow.appendChild(frag);
  }

  // Лёгкий параллакс только для точного указателя и достаточно широкого экрана.
  // На узких экранах и при reduced-motion обложка статична.
  const hero = document.querySelector('.hero');
  const art = hero && hero.querySelector('.hero__art');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let frame = 0;
  let nextX = 0;
  let nextY = 0;
  const applyParallax = () => {
    frame = 0;
    if (!art) return;
    art.style.transform = 'translate3d(' + nextX.toFixed(2) + 'px,' + nextY.toFixed(2) + 'px,0) scale(1.05)';
  };
  if (hero && art) {
    hero.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse' || reducedMotion.matches || !finePointer.matches || window.innerWidth <= 1320) return;
      const rect = hero.getBoundingClientRect();
      nextX = ((event.clientX - rect.left) / rect.width - 0.5) * -16;
      nextY = ((event.clientY - rect.top) / rect.height - 0.5) * -8;
      if (!frame) frame = requestAnimationFrame(applyParallax);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      art.style.transform = '';
    });
  }
})();
