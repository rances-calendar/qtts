'use client';

import { useState, type FormEvent } from 'react';
import { provinces, type PublicIdentity } from '../lib/ranking';
import './guest-ranking.css';

export function GuestRanking({ runId, localOnly = false, onPublished, onBusyChange }: {
  runId: string;
  localOnly?: boolean;
  onPublished: (identity: PublicIdentity) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const [nickname, setNickname] = useState('');
  const [province, setProvince] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [published, setPublished] = useState<PublicIdentity | null>(null);

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || published) return;
    setBusy(true); onBusyChange(true); setError('');
    try {
      const response = await fetch('/api/ranking/guest', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ runId, nickname, province }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo publicar tu marca.');
      setPublished(data); onPublished(data);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'No se pudo publicar tu marca. Intentá de nuevo.');
    } finally {
      setBusy(false); onBusyChange(false);
    }
  }

  return <section className="guest-ranking" aria-labelledby="guest-ranking-title">
    <span className="eyebrow">Tu marca cuenta</span>
    <h2 id="guest-ranking-title">Dejá tu huella en el ranking</h2>
    {localOnly && <p className="guest-ranking-local">Ranking de prueba de este equipo. Estas marcas no se publican en el sitio real.</p>}
    {published ? <div className="guest-ranking-published" role="status">
      <p>¡Listo, {published.nickname}! Tu marca quedó {localOnly ? 'guardada en el ranking de prueba' : 'publicada en el ranking nacional'} y en {published.province}.</p>
      <a href="/ranking">Ver mi marca en el ranking →</a>
    </div> : <form onSubmit={publish}>
      <p id="guest-ranking-help">{localOnly ? 'Guardá esta racha de prueba con tu apodo y provincia.' : 'Publicá esta racha sin crear cuenta. Tu apodo, provincia y puntos serán públicos.'} Solo podés publicarla una vez.</p>
      <div className="guest-ranking-fields">
        <div className="guest-ranking-field"><label htmlFor="guest-ranking-nickname">Apodo público</label><input id="guest-ranking-nickname" required minLength={3} maxLength={30} autoComplete="off" value={nickname} onChange={event => setNickname(event.target.value)} disabled={busy} aria-describedby="guest-ranking-help" /></div>
        <div className="guest-ranking-field"><label htmlFor="guest-ranking-province">Provincia</label><select id="guest-ranking-province" required value={province} onChange={event => setProvince(event.target.value)} disabled={busy}>
          <option value="">Elegí tu provincia</option>
          {provinces.map(item => <option key={item} value={item}>{item}</option>)}
        </select></div>
      </div>
      {error && <p className="guest-ranking-error" role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Publicando…' : 'Guardar racha en el ranking'}</button>
    </form>}
  </section>;
}
