'use client';

import { useEffect } from 'react';

const controlSelector = 'button, a[href], [role="button"]';
const hoverSelector = `${controlSelector}, .im-language`;

export default function SitePressMotion() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const playing = new WeakMap<HTMLElement, Animation>();
    let lifted: HTMLElement | null = null;
    let frame = 0;

    function clearLift() {
      if (!lifted) return;
      lifted.style.removeProperty('--control-lift');
      lifted.style.removeProperty('--control-tilt');
      lifted = null;
    }

    function liftNearby(x: number, y: number) {
      const reach = 34;
      let nearest: { control: HTMLElement; bounds: DOMRect; distance: number } | undefined;
      for (const control of document.querySelectorAll<HTMLElement>(hoverSelector)) {
        if (control.closest('[inert]') || control.matches(':disabled, [aria-disabled="true"]') ||
          control.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false) continue;
        const bounds = control.getBoundingClientRect();
        if (!bounds.width || !bounds.height) continue;
        const dx = Math.max(bounds.left - x, x - bounds.right, 0);
        const dy = Math.max(bounds.top - y, y - bounds.bottom, 0);
        const distance = Math.hypot(dx, dy);
        if (distance < (nearest?.distance ?? reach)) nearest = { control, bounds, distance };
      }

      if (nearest?.control !== lifted) clearLift();
      if (!nearest) return;
      const { control, bounds, distance } = nearest;
      const strength = 1 - distance / reach;
      const tiltX = Math.max(-1, Math.min(1, 1 - 2 * (y - bounds.top) / bounds.height));
      const tiltY = Math.max(-1, Math.min(1, 2 * (x - bounds.left) / bounds.width - 1));
      const angle = Math.hypot(tiltX, tiltY) * strength * 9;
      control.style.setProperty('--control-lift', `${-5 * strength}px`);
      control.style.setProperty('--control-tilt', `${tiltX} ${tiltY} 0 ${angle}deg`);
      lifted = control;
    }

    function stopHover() {
      cancelAnimationFrame(frame);
      clearLift();
    }

    function trackPointer(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || event.buttons || reduceMotion.matches) {
        stopHover();
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => liftNearby(event.clientX, event.clientY));
    }

    function floatControl(event: MouseEvent) {
      if (reduceMotion.matches || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>(controlSelector);
      if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;

      playing.get(control)?.cancel();
      const resting = control.style.getPropertyValue('--control-lift') || '0px';
      playing.set(control, control.animate([
        { translate: `0 ${resting}`, easing: 'cubic-bezier(.18,.72,.25,1)' },
        { translate: `0 calc(${resting} - 4px)`, offset: .38, easing: 'ease-in-out' },
        { translate: `0 ${resting}` },
      ], { duration: 360 }));
    }

    document.addEventListener('click', floatControl, true);
    window.addEventListener('pointermove', trackPointer, { passive: true });
    document.documentElement.addEventListener('pointerleave', stopHover);
    window.addEventListener('blur', stopHover);
    window.addEventListener('scroll', stopHover, true);
    reduceMotion.addEventListener('change', stopHover);
    return () => {
      stopHover();
      document.removeEventListener('click', floatControl, true);
      window.removeEventListener('pointermove', trackPointer);
      document.documentElement.removeEventListener('pointerleave', stopHover);
      window.removeEventListener('blur', stopHover);
      window.removeEventListener('scroll', stopHover, true);
      reduceMotion.removeEventListener('change', stopHover);
    };
  }, []);

  return null;
}
