'use client';

import { useState, useCallback } from 'react';

type Phase = 'idle' | 'exit' | 'enter';
type Direction = 'left' | 'right';

export function useCarousel(totalCards: number) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('idle');
  const [dir, setDir] = useState<Direction>('left');

  const navigate = useCallback(
    (direction: Direction) => {
      if (phase !== 'idle') return;
      const next =
        direction === 'right'
          ? (index + 1) % totalCards
          : (index - 1 + totalCards) % totalCards;
      setDir(direction);
      setPhase('exit');
      setTimeout(() => {
        setIndex(next);
        setPhase('enter');
        setTimeout(() => setPhase('idle'), 320);
      }, 260);
    },
    [phase, index, totalCards],
  );

  const slideClass =
    phase === 'exit'
      ? dir === 'right'
        ? 'slide-out-left'
        : 'slide-out-right'
      : phase === 'enter'
        ? dir === 'right'
          ? 'slide-in-from-right'
          : 'slide-in-from-left'
        : '';

  return { index, setIndex, phase, dir, navigate, slideClass };
}

export function useCarouselToggle() {
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [dir, setDir] = useState<Direction>('left');

  const navigate = useCallback(
    (direction: Direction) => {
      if (phase !== 'idle') return;
      setDir(direction);
      setPhase('exit');
      setTimeout(() => {
        setActive((v) => !v);
        setPhase('enter');
        setTimeout(() => setPhase('idle'), 320);
      }, 260);
    },
    [phase],
  );

  const slideClass =
    phase === 'exit'
      ? dir === 'right'
        ? 'slide-out-left'
        : 'slide-out-right'
      : phase === 'enter'
        ? dir === 'right'
          ? 'slide-in-from-right'
          : 'slide-in-from-left'
        : '';

  return { active, setActive, phase, dir, navigate, slideClass };
}
