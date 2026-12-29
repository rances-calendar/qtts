'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { type CardData, GAME_URL, RARITIES, cardRarity, downloadProfileCard, renderCard } from '../lib/profile-card';
import './quco-card.css';

export function QucoCard({ data }: { data: CardData }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  useEffect(() => {
    let live = true;
    setBlob(null);
    if (!canvas.current) return;
    renderCard(canvas.current, data).then(() => canvas.current?.toBlob(value => {
      if (live && value) setBlob(value);
    }, 'image/png')).catch(cause => { if (live) setError((cause as Error).message); });
    return () => { live = false; };
  }, [data.name, data.province, data.score, data.level, data.completed, data.accessory, data.record]);

  function move(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setTilt({ x: (event.clientX - rect.left) / rect.width - .5, y: (event.clientY - rect.top) / rect.height - .5 });
  }
  async function share() {
    if (!blob) return;
    const file = new File([blob], 'qtts-carta-quco.png', { type: 'image/png' });
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: 'Mi carta de Quco en QTTs', text: 'Jugá en QTTs: ' + GAME_URL });
      else { downloadProfileCard(blob); setNotice('Descargamos tu PNG. Podés subirlo manualmente a Instagram o compartirlo desde tu dispositivo.'); }
    } catch (cause) { if ((cause as Error).name !== 'AbortError') setError((cause as Error).message); }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(GAME_URL); setNotice('Enlace al juego copiado.'); }
    catch { setNotice('Copiá este enlace: ' + GAME_URL); }
  }
  const socialText = encodeURIComponent('Jugá QTTs, ¿Qué tan tico sos? ' + GAME_URL);
  return <section className="quco-card-section" aria-label="Carta coleccionable de Quco">
    <div className="quco-card-tilt" onPointerMove={move} onPointerLeave={() => setTilt({ x: 0, y: 0 })} style={{ '--tilt-x': `${tilt.y * -9}deg`, '--tilt-y': `${tilt.x * 9}deg`, '--shine-x': `${(tilt.x + .5) * 100}%` } as React.CSSProperties}>
      <canvas ref={canvas} width={1080} height={1350} role="img" aria-label={`Carta ${RARITIES[cardRarity(data.completed)]} de Quco para ${data.name || 'jugador invitado'}, ${data.completed} niveles completados y ${data.score} puntos`} />
    </div>
    <p className="quco-card-rarity">{RARITIES[cardRarity(data.completed)]} · {data.completed} niveles completados</p>
    <div className="quco-card-actions">
      <button disabled={!blob} onClick={() => blob && downloadProfileCard(blob)}>↓ Descargar PNG</button>
      <button className="secondary" disabled={!blob} onClick={share}>↗ Compartir carta</button>
      <button className="secondary" onClick={copy}>Copiar enlace al juego</button>
    </div>
    <p className="quco-card-social">Instagram: compartí el PNG desde tu dispositivo. Facebook y X: <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(GAME_URL)}`} target="_blank" rel="noopener noreferrer">Facebook</a> · <a href={`https://twitter.com/intent/tweet?text=${socialText}`} target="_blank" rel="noopener noreferrer">X</a> comparten el enlace al juego.</p>
    {notice && <p role="status">{notice}</p>}
    {error && <p role="alert">{error}</p>}
  </section>;
}
