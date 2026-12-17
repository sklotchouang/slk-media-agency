'use client';

import { useEffect } from 'react';
import { Dialog } from '@base-ui/react/dialog';

/**
 * Shared full-screen picture viewer on Base UI Dialog (added 2026-12-17).
 * Base UI gives the focus trap, Escape to close, the page scroll lock, and focus back
 * to the button that opened it. This wrapper adds three things the site needs:
 * - Lenis is paused while open, so the page behind cannot glide under the viewer.
 * - Left and Right arrow keys call onArrow(-1 | 1).
 * - The popup itself is the full-screen dark layer (class from the caller), so a click
 *   on the dark area closes it. Inner parts stop that click with stopPropagation.
 * Render a <Lightbox.Close> inside, as Base UI asks, so touch screen readers can leave.
 */
export default function Lightbox({ open, onClose, onArrow, label, className, initialFocus, children, ...rest }) {
  useEffect(() => {
    if (!open) return undefined;
    const lenis = window.__lenis;
    if (lenis) lenis.stop();
    return () => {
      if (lenis) lenis.start();
    };
  }, [open]);

  const onKeyDown = (event) => {
    if (!onArrow) return;
    if (event.key === 'ArrowRight') onArrow(1);
    else if (event.key === 'ArrowLeft') onArrow(-1);
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Popup
          className={className}
          aria-label={label}
          initialFocus={initialFocus}
          onClick={onClose}
          onKeyDown={onKeyDown}
          {...rest}
        >
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

Lightbox.Close = Dialog.Close;
