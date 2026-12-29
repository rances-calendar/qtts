'use client';

import { useEffect, useState } from 'react';
import { Yiguirro } from '../../components/Yiguirro';
import { profileAccessories } from '../../lib/player-profile';
import { QucoCard } from '../../components/QucoCard';
import type { AccessoryId } from '../../lib/mascot';
import { SocialLinks } from '../../components/SocialLinks';

type Run = { id: string; position: number; score: number; correct_count: number; finished: boolean; last_result?: { level: number } | null; created_at: string };
type Profile = { recent: Run[]; best: Run | null; maxCompleted: number; selectedAccessory: AccessoryId; nickname: string; province: string; nationalPosition: number | null; provincialPosition: number | null };
const provinces = ['San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón'];

export default function PlayerProfile({ name, email, emailVerified, onNameChange, onEmailChange, backofficeAccess, signOut, busy }: { name: string; email: string; emailVerified: boolean; onNameChange: (name: string) => Promise<void>; onEmailChange: (email: string) => Promise<void>; backofficeAccess: boolean; signOut: () => void; busy: boolean }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [nickname, setNickname] = useState('');
  const [province, setProvince] = useState('');
  const [displayName, setDisplayName] = useState(name);
  const [newEmail, setNewEmail] = useState(email);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    let live = true;
    fetch('/api/profile', { cache: 'no-store' }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo cargar tu perfil');
      if (live) { setProfile(data); setNickname(data.nickname); setProvince(data.province); }
    }).catch(cause => { if (live) setError((cause as Error).message); });
    return () => { live = false; };
  }, []);

  async function saveDetails(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch('/api/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind: 'details', nickname, province }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar');
      if (displayName.trim() !== name) await onNameChange(displayName.trim());
      if (newEmail.trim() !== email) await onEmailChange(newEmail.trim());
      const refreshed = await fetch('/api/profile', { cache: 'no-store' });
      if (refreshed.ok) setProfile(await refreshed.json());
      setNotice(newEmail.trim() !== email ? 'Datos guardados. Revisá el correo nuevo para confirmar el cambio.' : 'Datos guardados.');
    } catch (cause) { setError((cause as Error).message); } finally { setSaving(false); }
  }

  async function choose(accessory: AccessoryId) {
    if (!profile || saving || accessory === profile.selectedAccessory) return;
    setSaving(true); setError('');
    try {
      const response = await fetch('/api/profile', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accessory }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo guardar el accesorio');
      setProfile({ ...profile, selectedAccessory: data.selectedAccessory });
    } catch (cause) { setError((cause as Error).message); }
    finally { setSaving(false); }
  }

  const best = profile?.best;
  return <div className="player-profile">
    <section className="player-hero"><div><span className="eyebrow">Tu espacio en QTTs</span><h1>¡Pura vida, {name}!</h1><p>Quco te acompaña en cada racha. Elegí cómo querés verlo y compartí tu mejor marca.</p><div className="player-hero-actions"><a className="account-link-button" href="/?play=1">▶ Jugar otra racha</a><a className="player-ranking-button" href="/ranking"><span aria-hidden="true">🏆</span> Ver ranking <span aria-hidden="true">→</span></a></div></div><div className="player-mascot"><Yiguirro event={{ state: 'espera', sequence: 0 }} accessory={profile?.selectedAccessory || 'none'} /><span>Tu Quco</span></div></section>
    <nav className="player-menu" aria-label="Menú de jugador"><a href="#mis-datos"><strong>✎ Mis datos</strong><small>Apodo y provincia</small></a><a href="#mi-ranking"><strong>★ Mi ranking</strong><small>Dos posiciones</small></a><a href="#accesorios"><strong>✦ Accesorios</strong><small>Personalizá a Quco</small></a><a href="#mejor-racha"><strong>★ Mejor racha</strong><small>Descargá tu tarjeta</small></a><a href="#historial"><strong>↻ Historial</strong><small>Repasá tus partidas</small></a>{backofficeAccess && <a href="/backoffice"><strong>▥ Operaciones</strong><small>Herramientas internas</small></a>}</nav>
    {error && <p className="account-message" role="alert">{error}</p>}
    {notice && <p className="account-message" role="status">{notice}</p>}
    {!profile ? !error && <p>Cargando tu progreso…</p> : <>
      <section className="player-section" id="mis-datos"><div className="player-section-title"><div><span className="eyebrow">Tu cuenta</span><h2>Mis datos</h2></div></div><form className="player-details" onSubmit={saveDetails}><label>Apodo público<input required minLength={3} maxLength={30} value={nickname} onChange={event => setNickname(event.target.value)} /></label><label>Provincia<select required value={province} onChange={event => setProvince(event.target.value)}><option value="">Elegí tu provincia</option>{provinces.map(item => <option key={item} value={item}>{item}</option>)}</select></label><label>Nombre de la cuenta<input required maxLength={60} value={displayName} onChange={event => setDisplayName(event.target.value)} /></label><label>Correo privado<input required type="email" value={newEmail} onChange={event => setNewEmail(event.target.value)} /></label><p>Tu correo {emailVerified ? 'está verificado' : 'aún no está verificado'} y nunca aparece en el ranking. Si lo cambiás, tendrás que confirmar la dirección nueva.</p><button disabled={saving}>{saving ? 'Guardando…' : 'Guardar datos'}</button></form></section>
      <section className="player-section" id="mi-ranking"><div className="player-section-title"><div><span className="eyebrow">Tu mejor marca</span><h2>Mis posiciones</h2></div><a href="/ranking">Ver rankings →</a></div><div className="player-ranks"><div><span>Nacional</span><strong>{profile.nationalPosition ? `#${profile.nationalPosition}` : 'Sin posición'}</strong></div><div><span>{profile.province || 'Provincia'}</span><strong>{profile.provincialPosition ? `#${profile.provincialPosition}` : 'Sin posición'}</strong></div></div>{!profile.nickname && <p>Guardá tu apodo y provincia para aparecer en los rankings.</p>}</section>
      <section className="player-section" id="accesorios"><div className="player-section-title"><div><span className="eyebrow">Armario de Quco</span><h2>Elegí un accesorio</h2></div><small>Tu mejor avance: {profile.maxCompleted} correctas</small></div><p>Se desbloquean al completar 20, 40, 60, 80 y 100 niveles en una racha.</p><div className="player-accessories"><button className={profile.selectedAccessory === 'none' ? 'selected' : ''} aria-pressed={profile.selectedAccessory === 'none'} disabled={saving} onClick={() => choose('none')}>Quco natural <small>Disponible</small></button>{profileAccessories.map(item => { const unlocked = profile.maxCompleted >= item.level; return <button key={item.id} className={profile.selectedAccessory === item.id ? 'selected' : ''} aria-pressed={profile.selectedAccessory === item.id} disabled={!unlocked || saving} onClick={() => choose(item.id)}>{item.name}<small>{unlocked ? profile.selectedAccessory === item.id ? 'Elegido' : 'Disponible' : `Nivel ${item.level}`}</small></button>; })}</div></section>
      <section className="player-section player-best" id="mejor-racha"><div className="player-section-title"><div><span className="eyebrow">Tu marca para compartir</span><h2>Mi mejor racha</h2></div></div>{best ? <><div className="player-best-score"><strong>{best.score} <small>puntos</small></strong><span>Nivel {best.last_result?.level || best.position} · {best.correct_count} correctas</span></div><p>La carta lleva a Quco con el accesorio que elegiste.</p><QucoCard data={{ name: profile.nickname || name, province: profile.province, score: best.score, level: best.last_result?.level || best.position, completed: best.correct_count, accessory: profile.selectedAccessory, record: true }} /></> : <p>Tu mejor racha aparecerá aquí cuando terminés una partida con tu cuenta.</p>}</section>
      <section className="player-section" id="historial"><div className="player-section-title"><div><span className="eyebrow">Tus partidas</span><h2>Historial reciente</h2></div></div>{profile.recent.length ? <ul className="account-history">{profile.recent.map(run => <li key={run.id}><strong>{run.score} puntos</strong><span>Nivel {run.last_result?.level || run.position} · {run.correct_count} correctas</span><small>{new Date(run.created_at).toLocaleDateString('es-CR')}</small></li>)}</ul> : <p>Aún no hay rachas en esta cuenta. ¡Empezá una con Quco!</p>}</section>
    </>}
    <div className="player-footer"><button className="secondary" disabled={busy} onClick={signOut}>Cerrar sesión</button><a href="/?play=1">Jugar otra racha →</a></div>
    <SocialLinks />
  </div>;
}
