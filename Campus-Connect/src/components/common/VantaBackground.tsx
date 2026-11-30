'use client';

import { useEffect, useRef } from 'react';
import StudentAtmosphere from './StudentAtmosphere';

export default function VantaBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let effect: { destroy: () => void } | undefined;
    let cancelled = false;

    async function initializeBackground() {
      const [{ default: NET }, THREE] = await Promise.all([
        import('vanta/dist/vanta.net.min'),
        import('three'),
      ]);

      if (cancelled || !containerRef.current) return;

      effect = NET({
        el: containerRef.current,
        THREE,
        color: 0xef1c30,
        backgroundColor: 0x0b1019,
        points: 10,
        maxDistance: 22,
        spacing: 18,
        showDots: true,
        mouseControls: true,
        touchControls: true,
        gyroControls: false,
        minHeight: 200,
        minWidth: 200,
        scale: 1,
        scaleMobile: 1,
      });
    }

    initializeBackground();

    return () => {
      cancelled = true;
      effect?.destroy();
    };
  }, []);

  return (
    <div className="site-background pointer-events-none" aria-hidden="true">
      <div ref={containerRef} className="site-background-network" />
      <StudentAtmosphere />
    </div>
  );
}
