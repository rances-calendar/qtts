'use client';

import { useEffect, useState } from 'react';
import './privacy-notice.css';

type Choice = 'accepted' | 'rejected' | null;
export function PrivacyNotice() {
  const [choice, setChoice] = useState<Choice | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    fetch('/api/privacy-choice', { cache: 'no-store' }).then(response => response.json()).then(data => {
      setChoice(data.analytics === 'accepted' || data.analytics === 'rejected' ? data.analytics : null);
    }).catch(() => setChoice(null));
  }, []);
  async function decide(next: Exclude<Choice, null>) {
    setBusy(true);
    setError('');
    try {
      const response = await fetch('/api/privacy-choice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ analytics: next }) });
      if (!response.ok) throw new Error('No se pudo guardar tu elección');
      setChoice(next); setOpen(false);
      if (next === 'accepted') void fetch('/api/visit', { method: 'POST' }).catch(() => {});
    } catch { setError('No se pudo guardar tu elección. Intentá de nuevo.'); }
    finally { setBusy(false); }
  }
  return <>
    <footer className="site-legal-footer"><a href="/legal/terminos">Términos</a><a href="/legal/privacidad">Privacidad</a><a href="/legal/almacenamiento">Cookies y almacenamiento</a><button onClick={() => setOpen(true)}>Preferencias de privacidad</button></footer>
    {(choice === null || open) && <div className="privacy-notice" role="dialog" aria-modal="false" aria-labelledby="privacy-title">
      <h2 id="privacy-title">Tu privacidad en QTTs</h2>
      <p>Usamos datos necesarios para que funcione la partida. Si aceptás las métricas, guardamos un identificador de navegador para medir visitas y retornos. Las rachas también se cuentan de forma agregada a partir de los resultados del juego. Podés rechazar la medición por navegador y seguir jugando. Cambiá tu decisión cuando querás.</p>
      <p><a href="/legal/privacidad">Privacidad</a> · <a href="/legal/almacenamiento">Almacenamiento</a> · <a href="/legal/terminos">Términos</a></p>
      <div className="privacy-actions"><button disabled={busy} onClick={() => void decide('rejected')}>Rechazar métricas</button><button disabled={busy} onClick={() => void decide('accepted')}>Aceptar métricas</button>{open && choice !== null && <button className="secondary" onClick={() => setOpen(false)}>Cerrar</button>}</div>
      {error && <p role="alert">{error}</p>}
    </div>}
  </>;
}
