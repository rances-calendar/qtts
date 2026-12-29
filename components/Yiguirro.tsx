'use client';

import { useEffect, useRef } from 'react';
import { yiguirroArt } from './yiguirro-art';
import type { AccessoryId, MascotState } from '../lib/mascot';

export type MascotEvent = { state: MascotState; sequence: number };

const labels: Record<MascotState, string> = {
  espera: 'Quco, el yigüirro, en espera',
  acierto: 'Quco celebrando un acierto',
  fallo: 'Quco molesto por un fallo',
  record: 'Quco celebrando un nuevo récord',
};

export function Yiguirro({ event, accessory = 'none', className = '' }: {
  event: MascotEvent;
  accessory?: AccessoryId;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const resetRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (resetRef.current) clearTimeout(resetRef.current);
    svg.classList.remove('look', 'scratch', 'checktime', 'blink');
    svg.dataset.state = 'espera';
    void svg.getBoundingClientRect();
    svg.dataset.state = event.state;
    svg.setAttribute('aria-label', labels[event.state]);
    if (event.state !== 'espera') {
      resetRef.current = setTimeout(() => {
        svg.dataset.state = 'espera';
        svg.setAttribute('aria-label', labels.espera);
      }, event.state === 'record' ? 1200 : 950);
    }
    return () => { if (resetRef.current) clearTimeout(resetRef.current); };
  }, [event.state, event.sequence]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    let idleTimer: ReturnType<typeof setTimeout>;
    let blinkTimer: ReturnType<typeof setTimeout>;
    let actionTimer: ReturnType<typeof setTimeout>;
    let eyelidTimer: ReturnType<typeof setTimeout>;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const actions = ['look', 'scratch', 'checktime'];
    function idle() {
      if (svg && svg.dataset.state === 'espera' && !reduced.matches) {
        svg.classList.remove(...actions);
        void svg.getBoundingClientRect();
        svg.classList.add(actions[Math.floor(Math.random() * actions.length)]);
        actionTimer = setTimeout(() => svg.classList.remove(...actions), 1100);
      }
      idleTimer = setTimeout(idle, 3500 + Math.random() * 3000);
    }
    function blink() {
      if (svg && svg.dataset.state === 'espera' && !reduced.matches) {
        svg.classList.add('blink');
        eyelidTimer = setTimeout(() => svg.classList.remove('blink'), 130);
      }
      blinkTimer = setTimeout(blink, 2700 + Math.random() * 2400);
    }
    idle();
    blink();
    return () => {
      clearTimeout(idleTimer); clearTimeout(blinkTimer);
      clearTimeout(actionTimer); clearTimeout(eyelidTimer);
    };
  }, []);

  return <svg
    ref={svgRef}
    className={`yiguirro ${className}`.trim()}
    data-state="espera"
    data-accessory={accessory}
    viewBox="0 0 400 450"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label={labels.espera}
    dangerouslySetInnerHTML={{ __html: yiguirroArt }}
  />;
}
