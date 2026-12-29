'use client';

import { createClient } from '@aws-amplifygen3/backend-client-js';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import PlayerProfile from './PlayerProfile';
import './profile.css';

type SessionUser = { id: string; name?: string | null; email?: string | null; emailVerified?: boolean };

export default function AccountPage() {
  const backend = useRef<ReturnType<typeof createClient> | null>(null);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [backofficeAccess, setBackofficeAccess] = useState(false);
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [resetToken, setResetToken] = useState('');

  useEffect(() => {
    let cancelled = false;
    fetch('/api/visit', { method: 'POST' }).catch(() => {});
    async function initialize() {
      try {
        const response = await fetch('/api/auth-config', { cache: 'no-store' });
        if (!response.ok) throw new Error('Las cuentas todavía no están disponibles aquí.');
        const config = await response.json();
        if (cancelled) return;
        backend.current = createClient(config.url, config.publishableKey, { auth: { sessionStore: 'cookie', locale: 'es' } });
        const token = new URLSearchParams(window.location.search).get('token');
        if (token) { setResetToken(token); setMode('reset'); }
        const result = await backend.current.auth.getSession();
        if (!cancelled && result.data?.session?.user) setUser(result.data.session.user);
      } catch (error) {
        if (!cancelled) setMessage((error as Error).message);
      } finally {
        if (!cancelled) setReady(true);
      }
    }
    initialize();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!user) return;
    fetch('/api/backoffice-access', { cache: 'no-store' }).then(response => response.json()).then(data => setBackofficeAccess(data.allowed === true)).catch(() => setBackofficeAccess(false));
  }, [user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!backend.current || busy) return;
    setBusy(true); setMessage('');
    try {
      if (mode === 'signup') {
        if (!acceptedTerms) throw new Error('Leé y aceptá los términos para crear tu cuenta.');
        const termsResponse = await fetch('/api/terms-choice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ accepted: true }) });
        if (!termsResponse.ok) throw new Error('No se pudo registrar la aceptación de términos.');
        const result = await backend.current.auth.signUp.email({ email, password, name });
        if (result.error) throw new Error(result.error.message || 'No se pudo crear la cuenta');
        setMessage('Revisá tu correo y confirmá la dirección. Después volvé a iniciar sesión aquí.');
        setMode('signin');
      } else if (mode === 'reset') {
        if (resetToken) {
          const result = await backend.current.auth.resetPassword({ token: resetToken, newPassword: password });
          if (result.error) throw new Error(result.error.message || 'No se pudo cambiar la contraseña');
          window.history.replaceState({}, '', '/account');
          setResetToken('');
          setMessage('Contraseña actualizada. Ya podés iniciar sesión.');
          setMode('signin');
        } else {
          const result = await backend.current.auth.requestPasswordReset({ email, redirectTo: `${window.location.origin}/account` });
          if (result.error) throw new Error(result.error.message || 'No se pudo solicitar el enlace');
          setMessage('Si la dirección tiene una cuenta, recibirás un enlace para cambiar la contraseña.');
        }
      } else {
        const result = await backend.current.auth.signIn.email({ email, password });
        if (result.error) throw new Error(result.error.message || 'No se pudo iniciar sesión');
        const session = await backend.current.auth.getSession();
        setUser(session.data?.session?.user || null);
        setPassword('');
        setMessage('Sesión iniciada. Tus próximas rachas quedarán en tu historial.');
      }
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!backend.current) return;
    setBusy(true);
    const result = await backend.current.auth.signOut();
    if (result.error) setMessage(result.error.message || 'No se pudo cerrar sesión');
    else { setUser(null); setBackofficeAccess(false); setMessage('Sesión cerrada'); }
    setBusy(false);
  }

  async function changeName(value: string) {
    if (!backend.current) return;
    const result = await backend.current.auth.updateUser({ name: value });
    if (result.error) throw new Error(result.error.message);
    setUser(current => current ? { ...current, name: value } : current);
  }

  async function changeEmail(value: string) {
    if (!backend.current) return;
    const result = await backend.current.auth.changeEmail({ newEmail: value });
    if (result.error) throw new Error(result.error.message);
  }

  return <main className="account-page">
    <header className="account-header"><BrandLogo linked className="brand-logo-account" /><a className="how-to-link" href="/como-jugar">¿Cómo jugar?</a></header>
    <section className={`account-panel ${user ? 'account-panel-player' : ''}`}>
      {!ready ? <p>Cargando...</p> : user ? <PlayerProfile name={user.name || 'tico'} email={user.email || ''} emailVerified={!!user.emailVerified} onNameChange={changeName} onEmailChange={changeEmail} backofficeAccess={backofficeAccess} signOut={signOut} busy={busy} /> : <>
        <span className="eyebrow">Tu espacio en QTTs</span>
        <h1>{mode === 'signup' ? 'Crear cuenta' : mode === 'reset' ? 'Recuperar contraseña' : 'Iniciar sesión'}</h1>
        <p>{mode === 'signup' ? 'Guardá tus próximas rachas con tu correo. Podés seguir jugando como invitado cuando querás.' : mode === 'reset' ? 'Te ayudamos a volver a entrar.' : 'Entrá para guardar el historial de tus próximas rachas.'}</p>
        <form onSubmit={submit}>
          {mode === 'signup' && <label>Nombre<input required maxLength={60} autoComplete="name" value={name} onChange={event => setName(event.target.value)} /></label>}
          {!(mode === 'reset' && resetToken) && <label>Correo<input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} /></label>}
          {(mode !== 'reset' || resetToken) && <label>Contraseña<input required type="password" minLength={mode === 'signin' ? 1 : 12} autoComplete={mode === 'signin' ? 'current-password' : 'new-password'} value={password} onChange={event => setPassword(event.target.value)} /><small>{mode !== 'signin' ? 'Mínimo 12 caracteres.' : ''}</small></label>}
          {mode === 'signup' && <label className="account-terms"><input type="checkbox" required checked={acceptedTerms} onChange={event => setAcceptedTerms(event.target.checked)} /><span>Leí y acepto los <a href="/legal/terminos" target="_blank" rel="noopener noreferrer">Términos de QTTs</a>. Esto no autoriza las métricas opcionales.</span></label>}
          <button disabled={busy || !backend.current}>{busy ? 'Un momento...' : mode === 'signup' ? 'Crear cuenta' : mode === 'reset' ? resetToken ? 'Cambiar contraseña' : 'Enviar enlace' : 'Iniciar sesión'}</button>
        </form>
        <div className="account-switch">
          {mode !== 'signin' && <button className="secondary" onClick={() => { setMode('signin'); setMessage(''); }}>Ya tengo cuenta</button>}
          {mode !== 'signup' && <button className="secondary" onClick={() => { setMode('signup'); setMessage(''); }}>Crear cuenta</button>}
          {mode === 'signin' && <button className="secondary" onClick={() => { setMode('reset'); setMessage(''); }}>Olvidé mi contraseña</button>}
        </div>
      </>}
      {message && <p className="account-message" role="status">{message}</p>}
      {!user && <a className="account-back" href="/">← Volver al juego</a>}
    </section>
  </main>;
}
