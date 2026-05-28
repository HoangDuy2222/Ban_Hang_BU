'use client';

import { useEffect, useState } from 'react';

function getRemaining(endIso: string) {
  const diff = Math.max(0, new Date(endIso).getTime() - Date.now());
  const h = Math.floor(diff / 3_600_000);
  const m = Math.floor((diff % 3_600_000) / 60_000);
  const s = Math.floor((diff % 60_000) / 1000);
  return { h, m, s, done: diff <= 0 };
}

export function useCountdown(endIso: string | null) {
  const [parts, setParts] = useState(() => (endIso ? getRemaining(endIso) : { h: 0, m: 0, s: 0, done: true }));

  useEffect(() => {
    if (!endIso) return;
    const tick = () => setParts(getRemaining(endIso));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [endIso]);

  return parts;
}
