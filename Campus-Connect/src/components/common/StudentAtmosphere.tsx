'use client';

import { useEffect, useRef } from 'react';

export default function StudentAtmosphere() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let frame = 0;
    const handlePointerMove = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const x = (event.clientX / window.innerWidth - 0.5) * 2;
        const y = (event.clientY / window.innerHeight - 0.5) * 2;
        scene.style.setProperty('--student-shift-x', `${x * 10}px`);
        scene.style.setProperty('--student-shift-y', `${y * 8}px`);
      });
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', handlePointerMove);
    };
  }, []);

  return (
    <div ref={sceneRef} className="student-atmosphere" aria-hidden="true">
      <div className="student-atmosphere-glow" />
      <div className="student-atmosphere-scene" />
      <div className="student-atmosphere-depth" />
      <div className="student-atmosphere-vignette" />
    </div>
  );
}
