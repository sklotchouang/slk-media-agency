'use client';

import { useState } from 'react';
import Link from 'next/link';

/**
 * Home page "how many clips are in your old episodes" calculator. Sits next to
 * ClipCostCalculator. Uses 5 clips per episode, the number every plan makes
 * (docs/pricing-promotion-spec.md), and the spec's rule that a month with no
 * new episode is cut from the back catalogue. No other claim is made.
 */
const CLIPS_PER_EPISODE = 5;

export default function ArchiveClipCalculator() {
  const [episodes, setEpisodes] = useState('40');
  const [perWeek, setPerWeek] = useState('5');
  const e = Math.min(5000, Math.max(0, Math.round(parseFloat(episodes) || 0)));
  const w = Math.min(50, Math.max(1, Math.round(parseFloat(perWeek) || 0)));
  const clips = e * CLIPS_PER_EPISODE;
  const weeks = clips > 0 ? Math.max(1, Math.ceil(clips / w)) : 0;

  return (
    <div className="hp-calc">
      <h3>How many clips are in your old episodes?</h3>
      <div className="hp-calc-fields">
        <label htmlFor="hp-arch-episodes">
          Episodes published so far
          <input id="hp-arch-episodes" type="number" min="0" max="5000" step="1" inputMode="numeric" value={episodes} onChange={(ev) => setEpisodes(ev.target.value)} onBlur={() => setEpisodes(String(e))} />
        </label>
        <label htmlFor="hp-arch-week">
          Clips you&apos;d post a week
          <input id="hp-arch-week" type="number" min="1" max="50" step="1" inputMode="numeric" value={perWeek} onChange={(ev) => setPerWeek(ev.target.value)} onBlur={() => setPerWeek(String(w))} />
        </label>
      </div>
      <p className="hp-calc-out" aria-live="polite">
        About <strong>{clips.toLocaleString('en-US')}</strong> clips, or {weeks.toLocaleString('en-US')} {weeks === 1 ? 'week' : 'weeks'} of posting.
      </p>
      <p className="hp-note">5 clips per episode, the same number every plan makes. On a plan, in a month with no new episode, we cut clips from these.</p>
      <div className="hp-cta-row"><Link href="/pricing" className="secondary-cta hp-calc-cta">See plans from $597</Link></div>
    </div>
  );
}
