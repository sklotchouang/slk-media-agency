'use client';

import { useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import Lightbox from './Lightbox';

// The 16 real sample pages live in /public/podcast-toolkits/samples as image-1..16.png.
const sampleNumbers = Array.from({ length: 16 }, (_, index) => index + 1);

/**
 * Horizontal carousel of strategy-report sample slides with arrow navigation and a
 * click-to-open lightbox. Only the slides in view load eagerly; the rest lazy-load as
 * the user scrolls. Keyboard in the lightbox: Escape closes, Left/Right move slides.
 * The lightbox is Base UI Dialog (components/Lightbox.js): focus trap, scroll lock,
 * focus back to the clicked slide on close.
 */
export default function StrategySampleGallery() {
  const [openIndex, setOpenIndex] = useState(null);
  const isOpen = openIndex !== null;
  const trackRef = useRef(null);

  const close = useCallback(() => setOpenIndex(null), []);
  const show = useCallback(
    (next) => setOpenIndex((current) => (current + next + sampleNumbers.length) % sampleNumbers.length),
    []
  );

  const scrollByPage = (dir) => {
    const el = trackRef.current;
    if (el) el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.85), behavior: 'smooth' });
  };

  return (
    <>
      <div className="pt-carousel">
        <button type="button" className="pt-carousel-arrow pt-carousel-prev" onClick={() => scrollByPage(-1)} aria-label="Previous samples">
          <i className="fas fa-chevron-left"></i>
        </button>
        <div className="pt-carousel-track" ref={trackRef}>
          {sampleNumbers.map((number, index) => (
            <button
              type="button"
              className="pt-slide"
              key={number}
              onClick={() => setOpenIndex(index)}
              aria-label={`Open strategy report sample ${number}`}
            >
              <Image
                src={`/podcast-toolkits/samples/image-${number}.png`}
                alt={`Strategy report sample page ${number}`}
                fill
                sizes="(max-width: 768px) 80vw, 320px"
                style={{ objectFit: 'cover' }}
              />
              <span className="pt-thumb-zoom" aria-hidden="true"><i className="fas fa-search-plus"></i></span>
            </button>
          ))}
        </div>
        <button type="button" className="pt-carousel-arrow pt-carousel-next" onClick={() => scrollByPage(1)} aria-label="Next samples">
          <i className="fas fa-chevron-right"></i>
        </button>
      </div>

      <Lightbox open={isOpen} onClose={close} onArrow={show} className="pt-lightbox" label="Strategy report sample viewer">
        {isOpen && (
          <>
          <Lightbox.Close className="pt-lb-close" aria-label="Close">
            <i className="fas fa-times"></i>
          </Lightbox.Close>
          <button
            type="button"
            className="pt-lb-nav pt-lb-prev"
            onClick={(event) => {
              event.stopPropagation();
              show(-1);
            }}
            aria-label="Previous sample"
          >
            <i className="fas fa-chevron-left"></i>
          </button>
          <img
            className="pt-lb-image"
            src={`/podcast-toolkits/samples/image-${sampleNumbers[openIndex]}.png`}
            alt={`Strategy report sample page ${sampleNumbers[openIndex]}`}
            onClick={(event) => event.stopPropagation()}
          />
          <button
            type="button"
            className="pt-lb-nav pt-lb-next"
            onClick={(event) => {
              event.stopPropagation();
              show(1);
            }}
            aria-label="Next sample"
          >
            <i className="fas fa-chevron-right"></i>
          </button>
          <p className="pt-lb-count">{openIndex + 1} / {sampleNumbers.length}</p>
          </>
        )}
      </Lightbox>
    </>
  );
}
