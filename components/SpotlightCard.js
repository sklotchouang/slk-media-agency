'use client';

/*
 * SpotlightCard, trimmed for the home page "Where the time goes now" cards (2026-12-17).
 * Adapted from React Bits SpotlightCard, JS + CSS version:
 * https://github.com/DavidHDev/react-bits (src/content/Components/SpotlightCard)
 * Copyright (c) 2026 David Haz. MIT + Commons Clause License Condition v1.0:
 * use in a website is allowed; selling or redistributing the component itself is not.
 *
 * Kept: a soft light that follows the pointer. Dropped: themes, grain, edge light, the
 * animation loop. The light is a CSS radial gradient (.hp-spot::before in premium.css)
 * placed by two CSS variables set on pointermove. Listeners attach only on a device with
 * a fine pointer and hover, and never under prefers-reduced-motion, so phones and
 * reduced-motion visitors get the plain card. The server HTML is the same plain card.
 */
import { useEffect, useRef } from 'react';

export default function SpotlightCard({ className = '', children }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia) return undefined;
    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!canHover.matches || reduce.matches) return undefined;

    const move = (event) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--spot-x', `${event.clientX - r.left}px`);
      el.style.setProperty('--spot-y', `${event.clientY - r.top}px`);
      el.classList.add('is-lit');
    };
    const leave = () => el.classList.remove('is-lit');
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, []);

  return (
    <div ref={ref} className={`${className} hp-spot`.trim()}>
      {children}
    </div>
  );
}
