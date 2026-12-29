'use client';

import { useEffect, useRef, useState } from 'react';
import { Yiguirro, type MascotEvent } from '../components/Yiguirro';
import { accessoryForCompletedLevels, type MascotState } from '../lib/mascot';
import { completedResponse, completionParts } from '../lib/completion';
import { playSound } from '../lib/sound';
import { BrandLogo } from '../components/BrandLogo';
import { QucoCard } from '../components/QucoCard';
import { SocialLinks } from '../components/SocialLinks';
import { GuestRanking } from '../components/GuestRanking';
import type { PublicIdentity } from '../lib/ranking';
import type { RankingMode } from '../lib/ranking-mode';

type RunView = {
  id: string; level: number; total: number; score: number; correct: number; finished: boolean;
  last?: { correct: boolean; answer: string; points: number; level: number };
  question: null | { mode: string; prompt: string; context: string; options?: string[]; hint: string | null; canHint: boolean };
};

async function post(path: string, data: object = {}): Promise<RunView> {
  const response = await fetch('/api/' + path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data),
  });
  if (!response.ok) {
    const problem = await response.json().catch(() => ({}));
    throw new Error(typeof problem.error === 'string' ? problem.error : 'No se pudo completar la solicitud');
  }
  return response.json();
}

export default function GameClient({ signedIn, playerName, autoStart, rankingMode }: { signedIn: boolean; playerName: string; autoStart: boolean; rankingMode: RankingMode }) {
  const [run, setRun] = useState<RunView | null>(null);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState<{ points: number; answer: string } | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const [guestIdentity, setGuestIdentity] = useState<PublicIdentity | null>(null);
  const [publishing, setPublishing] = useState(false);
  const [mascotEvent, setMascotEvent] = useState<MascotEvent>({ state: 'espera', sequence: 0 });
  const bestScore = useRef(0);
  const recordTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const advanceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAutomatically = useRef(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
    fetch('/api/visit', { method: 'POST' }).catch(() => {});
    return () => { if (recordTimer.current) clearTimeout(recordTimer.current); if (advanceTimer.current) clearTimeout(advanceTimer.current); };
  }, []);

  useEffect(() => {
    if (autoStart && !startedAutomatically.current) { startedAutomatically.current = true; void start(); }
  }, [autoStart]);

  function animate(state: MascotState) {
    setMascotEvent(previous => ({ state, sequence: previous.sequence + 1 }));
  }

  async function start() {
    if (busy || publishing) return;
    setBusy(true); setError('');
    if (recordTimer.current) clearTimeout(recordTimer.current);
    if (advanceTimer.current) clearTimeout(advanceTimer.current);
    setSuccess(null);
    try { setRun(await post('start')); setGuestIdentity(null); setValue(''); animate('espera'); }
    catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  }

  async function leaveRun() {
    if (!run || busy) return;
    setBusy(true); setError('');
    try {
      const response = await fetch('/api/abandon', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ runId: run.id }) });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'No se pudo salir de la racha');
      }
      if (advanceTimer.current) clearTimeout(advanceTimer.current);
      if (recordTimer.current) clearTimeout(recordTimer.current);
      window.location.assign(signedIn ? '/account' : '/');
    } catch (cause) { setError((cause as Error).message); setBusy(false); setConfirmExit(false); }
  }

  async function hint() {
    if (!run || busy) return;
    setBusy(true); setError('');
    try { setRun(await post('hint', { runId: run.id })); }
    catch (cause) { setError((cause as Error).message); }
    finally { setBusy(false); }
  }

  async function answer() {
    if (!run || busy || !value.trim()) return;
    setBusy(true); setError('');
    try {
      const next = await post('answer', {
        runId: run.id, response: completedResponse(run.question!.mode, run.question!.prompt, value), requestId: crypto.randomUUID(), level: run.level,
      });
      if (next.last?.correct && next.last.level === run.level) {
        setSuccess({ points: next.last.points, answer: next.last.answer });
        playSound('correct');
        advanceTimer.current = setTimeout(() => { advanceTimer.current = null; setRun(next); setValue(''); setSuccess(null); setBusy(false); }, 950);
      } else { setRun(next); setValue(''); }
      if (next.last?.level === run.level) {
        const newRecord = next.finished && next.score > bestScore.current;
        if (next.finished) bestScore.current = Math.max(bestScore.current, next.score);
        if (!next.last.correct) {
          playSound('wrong');
          animate('fallo');
          if (newRecord) recordTimer.current = setTimeout(() => animate('record'), 1000);
        } else animate(newRecord ? 'record' : 'acierto');
      }
    } catch (cause) { setError((cause as Error).message); }
    finally { if (!advanceTimer.current) setBusy(false); }
  }

  return <main className={`shell ${run && !run.finished ? 'playing' : ''} ${!run ? 'home-screen' : run.finished ? 'result-screen' : 'game-screen'}`} onClickCapture={event => { if ((event.target as HTMLElement).closest('button')) playSound('click'); }} onKeyDownCapture={event => { if (event.key.length === 1 && (event.target as HTMLElement).tagName === 'INPUT') playSound('type'); }}>
    <header>{run ? <BrandLogo className="brand-logo-header" /> : <span />}<nav className="game-top-links">{run && !run.finished ? <button type="button" className="game-back" disabled={busy} onClick={() => setConfirmExit(true)}>← Atrás</button> : <><a href="/ranking">Ranking</a><a href="/como-jugar" target="_blank" rel="noopener noreferrer">¿Cómo jugar?</a>{run?.finished && <a href="/account">{signedIn ? 'Mi perfil' : 'Crear cuenta / Iniciar sesión'}</a>}</>}</nav></header>
    <div className={`mascot-stage ${run && !run.finished ? 'during-game' : ''}`}>
      <Yiguirro event={mascotEvent} accessory={accessoryForCompletedLevels(run?.correct ?? 0)} />
      {run && !run.finished && <p className="mascot-bubble">Quco te acompaña. ¡Vos podés!</p>}
    </div>
    {!run ? autoStart ? <section className="panel hero"><BrandLogo className="brand-logo-hero" /><h1>{busy ? 'Preparando tu racha…' : 'Volvé a intentarlo'}</h1>{!busy && <button onClick={start}>Iniciar racha</button>}</section> : <section className="panel hero">
      <BrandLogo className="brand-logo-hero" />
      <span className="hero-badge">✦ 100 niveles de pura vida</span>
      <h1>Quco te reta</h1><p>Jugá una racha de preguntas. Un fallo termina la partida.</p>
      <div className="hero-features"><span>✦<small>Dichos y jerga local</small></span><span>⚡<small>Modo racha</small></span><span>💡<small>Pistas rápidas</small></span></div>
      <button disabled={busy} onClick={start}>▶ Jugar como invitado</button>
      <a className="home-account-button" href="/account">Crear cuenta o iniciar sesión</a>
      <SocialLinks className="home-social-links" />
      <a className="creator-credit" href="https://www.instagram.com/rancio.standup/" target="_blank" rel="noopener noreferrer">Creado por Rancio Standup</a>
    </section> : run.finished ? <section className="panel result">
      <h1>{run.last?.correct ? '¡Racha completa!' : 'Terminó tu racha'}</h1>
      <p>Llegaste al nivel {run.last?.level} · {run.correct} correctas</p>
      <div className="result-card"><span>Puntaje final</span><p className="score">{run.score} puntos</p><span>Respuesta correcta</span><strong>{run.last?.answer}</strong></div>
      {!signedIn && (rankingMode !== 'unavailable' ? <GuestRanking key={run.id} runId={run.id} localOnly={rankingMode === 'local'} onPublished={setGuestIdentity} onBusyChange={setPublishing} /> : <p>El ranking no está disponible en este momento.</p>)}
      <QucoCard data={{ name: signedIn ? playerName || 'Jugador de QTTs' : guestIdentity?.nickname || 'Jugador invitado', province: guestIdentity?.province, score: run.score, level: run.last?.level ?? run.total, completed: run.correct, accessory: accessoryForCompletedLevels(run.correct) }} />
      <div className="actions"><button disabled={busy || publishing} onClick={start}>↻ Otra racha</button></div>
    </section> : <section className="panel game">
      <div className="stats"><span>Nivel {run.level}/{run.total}</span><span>{run.score} puntos</span></div>
      <div className="progress"><span style={{ width: `${(run.level - 1) / run.total * 100}%` }} /></div>
      {run.last && <div className="feedback"><strong>Respuesta anterior</strong><span>{run.last.correct ? '✓ ¡Correcto!' : '✕ Incorrecto'} · +{run.last.points} puntos · {run.last.answer}</span></div>}
      <div className="question-card">
      <div className="question-meta"><p className="mode">{{ word: 'Completá la palabra', phrase: 'Completá la frase', write: 'Escribí la respuesta', choice: 'Elegí una opción' }[run.question!.mode]}</p><span>#{run.level}</span></div>
      {(run.question!.mode === 'word' || run.question!.mode === 'phrase') && completionParts(run.question!.prompt) ? <h1 className="completion-prompt"><span>{completionParts(run.question!.prompt)!.before}</span><input aria-label="Letras que faltan" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={completionParts(run.question!.prompt)!.length} style={{ '--slots': completionParts(run.question!.prompt)!.length } as React.CSSProperties} value={value} onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') answer(); }} /><span>{completionParts(run.question!.prompt)!.after}</span></h1> : <><h1>{run.question!.prompt}</h1>{run.question!.options ? <div className="options">{run.question!.options.map(option => <button className={value === option ? 'selected' : ''} key={option} onClick={() => setValue(option)}>{option}</button>)}</div> : <input aria-label="Tu respuesta" value={value} onChange={e => setValue(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') answer(); }} placeholder="Tu respuesta" />}</>}
      <p className="question-context"><strong>Contexto</strong> {run.question!.context}</p>
      {run.question!.hint && <p className="hint">Pista: {run.question!.hint}</p>}
      </div>
      <div className="actions"><button className="secondary" disabled={busy || !run.question!.canHint} onClick={hint}>Pedir pista</button><button disabled={busy || !value.trim()} onClick={answer}>Responder</button></div>
    </section>}
    {error && <p role="alert">{error}</p>}
    {success && <div className="success-overlay" role="status" aria-live="assertive"><div className="success-message"><Yiguirro event={mascotEvent} accessory={accessoryForCompletedLevels(run?.correct ?? 0)} /><strong>¡Correcto!</strong><span>+{success.points} {success.points === 1 ? 'punto' : 'puntos'}</span></div></div>}
    {confirmExit && <div className="game-exit-backdrop"><div className="game-exit-dialog" role="dialog" aria-modal="true" aria-labelledby="game-exit-title" aria-describedby="game-exit-description" onKeyDown={event => { if (event.key === 'Escape' && !busy) setConfirmExit(false); }}><span className="eyebrow">Tu racha actual</span><h2 id="game-exit-title">¿Querés salir?</h2><p id="game-exit-description">Esta racha terminará sin guardar sus puntos ni aparecer en tu historial o en el ranking.</p><div className="game-exit-actions"><button type="button" className="secondary" autoFocus disabled={busy} onClick={() => setConfirmExit(false)}>Seguir jugando</button><button type="button" disabled={busy} onClick={leaveRun}>{busy ? 'Saliendo…' : 'Salir sin guardar'}</button></div></div></div>}
  </main>;
}

