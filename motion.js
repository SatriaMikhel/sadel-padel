/* Optional art direction: no content is hidden while waiting for JavaScript. */
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  const frame = document.querySelector('.hero-photo .media-frame');
  const animations = new Set();
  let observer, raf = 0, position = null;
  const resetPan = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    position = null;
    frame?.style.removeProperty('--pan-x');
    frame?.style.removeProperty('--pan-y');
    frame?.style.removeProperty('--pan-scale');
  };
  function enter(el) {
    if (reduce.matches || typeof el.animate !== 'function') return;
    const animation = el.animate([
      {transform:'translateY(10px)', opacity:.92},
      {transform:'translateY(0)', opacity:1}
    ], {duration:420, easing:'cubic-bezier(.2,.75,.25,1)'});
    animations.add(animation);
    animation.addEventListener('finish', () => animations.delete(animation), {once:true});
    animation.addEventListener('cancel', () => animations.delete(animation), {once:true});
  }
  if (!reduce.matches && 'IntersectionObserver' in window) {
    observer = new IntersectionObserver(entries => {
      entries.forEach(({target,isIntersecting}) => {
        if (!isIntersecting) return;
        observer.unobserve(target);
        enter(target);
      });
    }, {threshold:.15});
    document.querySelectorAll('.hero-copy,.hero-photo,.intro>div,.section-head,.service,.gallery figure,.info>div,.facts,.booking-copy,.faq>div:first-child').forEach(el => observer.observe(el));
  }
  frame?.addEventListener('pointermove', event => {
    if (reduce.matches || !fine.matches || event.pointerType !== 'mouse') return;
    position = {x:event.clientX,y:event.clientY};
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      if (!position || reduce.matches || !fine.matches) return;
      const box = frame.getBoundingClientRect();
      if (!box.width || !box.height) return;
      const bound = n => Math.max(-1,Math.min(1,n));
      frame.style.setProperty('--pan-x', `${bound((position.x-box.left)/box.width*2-1)*4}px`);
      frame.style.setProperty('--pan-y', `${bound((position.y-box.top)/box.height*2-1)*4}px`);
      frame.style.setProperty('--pan-scale','1.04');
    });
  });
  frame?.addEventListener('pointerleave', resetPan);
  frame?.addEventListener('pointercancel', resetPan);
  fine.addEventListener('change', resetPan);
  reduce.addEventListener('change', () => {
    resetPan();
    if (!reduce.matches) return;
    observer?.disconnect();
    animations.forEach(animation => animation.cancel());
    animations.clear();
  });
  window.addEventListener('resize', resetPan);
  document.addEventListener('visibilitychange', () => {if (document.hidden) resetPan();});
})();
