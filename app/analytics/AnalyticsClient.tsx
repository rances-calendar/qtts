'use client';

import { Fragment, useEffect, useRef, useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';

type Day = { date: string; visitors: number; members: number; runs: number; finished: number };
type Cohort = { eligible: number; returned: number };
type Dashboard = { daily: Day[]; totalVisitors: number; totalRuns: number; d1: Cohort; d7: Cohort };
type Visitor = { browserId: string | null; ownerId: string | null; user: { name: string; email: string | null } | null; runs: number; finished: number };
type Detail = { total: number; unattributedRuns: number; rows: Visitor[] };
const format = (value: number) => new Intl.NumberFormat('es-CR').format(value);
const rate = ({ eligible, returned }: Cohort) => eligible ? `${Math.round(returned / eligible * 100)}%` : '—';

export default function AnalyticsClient() {
  const [data, setData] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [detailError, setDetailError] = useState('');
  const [detailBusy, setDetailBusy] = useState(false);
  const requestNumber = useRef(0);

  async function load() {
    setBusy(true); setError(''); setSelectedDate(null); setDetail(null); ++requestNumber.current;
    try {
      const response = await fetch('/api/analytics', { cache: 'no-store' });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'No se pudieron leer las métricas');
      setData(body);
    } catch (cause) { setError((cause as Error).message); setData(null); }
    finally { setBusy(false); }
  }
  useEffect(() => { void load(); }, []);

  async function openDay(date: string, more = false) {
    if (!more && selectedDate === date) {
      ++requestNumber.current; setSelectedDate(null); setDetail(null); setDetailBusy(false);
      return;
    }
    const current = ++requestNumber.current;
    const offset = more ? detail?.rows.length || 0 : 0;
    setSelectedDate(date); setDetailBusy(true); setDetailError('');
    if (!more) setDetail(null);
    try {
      const response = await fetch(`/api/analytics/day?date=${encodeURIComponent(date)}&offset=${offset}`, { cache: 'no-store' });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || 'No se pudo cargar el detalle');
      if (current === requestNumber.current) setDetail(more && detail ? { ...body, rows: [...detail.rows, ...body.rows] } : body);
    } catch (cause) { if (current === requestNumber.current) setDetailError((cause as Error).message); }
    finally { if (current === requestNumber.current) setDetailBusy(false); }
  }

  const recent = data?.daily.slice(-7) || [];
  const sum = (field: keyof Day) => recent.reduce((total, day) => total + Number(day[field] || 0), 0);
  const max = Math.max(1, ...(data?.daily.map(day => Math.max(day.visitors, day.runs)) || []));
  const activeDays = [...(data?.daily || [])].filter(day => day.visitors > 0 || day.runs > 0).reverse();

  return <main className="analytics-page">
    <header className="analytics-header"><BrandLogo linked className="brand-logo-editor" /><a href="/backoffice">← Operaciones internas</a></header>
    <section className="analytics-intro"><span className="eyebrow">Panel de QTTs</span><h1>¿Cómo vamos, mae?</h1><p>Uso y retención desde que activaste las métricas. Los días se calculan con hora de Costa Rica.</p></section>
    <div className="analytics-access"><button disabled={busy} onClick={load}>{busy ? 'Cargando…' : 'Actualizar métricas'}</button></div>
    {error && <p role="alert" className="analytics-error">{error}</p>}
    {data && <>
      <div className="analytics-cards">
        <article><small>Personas reconocidas</small><strong>{format(data.totalVisitors)}</strong><span>Navegadores con visita registrada</span></article>
        <article><small>Rachas iniciadas</small><strong>{format(data.totalRuns)}</strong><span>Desde que se guardan rachas</span></article>
        <article><small>Personas · últimos 7 días</small><strong>{format(sum('visitors'))}</strong><span>Suma de personas por día</span></article>
        <article><small>Rachas · últimos 7 días</small><strong>{format(sum('runs'))}</strong><span>{format(sum('finished'))} finalizadas</span></article>
      </div>
      <div className="analytics-retention">
        <article><small>Regresaron al día siguiente</small><strong>{rate(data.d1)}</strong><span>{format(data.d1.returned)} de {format(data.d1.eligible)} personas elegibles</span></article>
        <article><small>Regresaron a los 7 días</small><strong>{rate(data.d7)}</strong><span>{format(data.d7.returned)} de {format(data.d7.eligible)} personas elegibles</span></article>
      </div>
      <section className="analytics-chart">
        <h2>Últimos 30 días</h2><div className="analytics-legend"><span>● Personas</span><span>● Rachas</span></div>
        <div className="analytics-bars">{data.daily.map(day => <div className="analytics-day" key={day.date}>
          <div className="analytics-pair">
            <i tabIndex={0} role="img" aria-label={`${day.date}: ${format(day.visitors)} personas`} data-tooltip={`${day.date} · ${format(day.visitors)} personas`} style={{ height: `${day.visitors / max * 100}%` }} />
            <i tabIndex={0} role="img" aria-label={`${day.date}: ${format(day.runs)} rachas`} data-tooltip={`${day.date} · ${format(day.runs)} rachas`} style={{ height: `${day.runs / max * 100}%` }} />
          </div><small>{day.date.slice(8)}</small>
        </div>)}</div>
      </section>
      <section className="analytics-table">
        <h2>Detalle diario</h2><p>Solo aparecen días con visitas o rachas. Tocá una fecha para ver quién estuvo.</p>
        <div className="analytics-scroll"><table><thead><tr><th>Fecha</th><th>Personas</th><th>Con cuenta</th><th>Rachas</th><th>Finalizadas</th></tr></thead>
          <tbody>{activeDays.map(day => <Fragment key={day.date}>
            <tr className={selectedDate === day.date ? 'analytics-row-selected' : ''}>
              <td><button className="analytics-date-button" aria-expanded={selectedDate === day.date} onClick={() => openDay(day.date)}>{selectedDate === day.date ? '▾' : '▸'} {day.date}</button></td>
              <td>{format(day.visitors)}</td><td>{format(day.members)}</td><td>{format(day.runs)}</td><td>{format(day.finished)}</td>
            </tr>
            {selectedDate === day.date && <tr><td colSpan={5} className="analytics-detail-cell"><div className="analytics-detail">
              <h3>Actividad del {day.date}</h3>
              {detailError && <p role="alert">{detailError}</p>}
              {detailBusy && !detail && <p>Cargando personas…</p>}
              {detail && <>
                <p>{format(detail.total)} registros identificados{detail.unattributedRuns > 0 ? ` · ${format(detail.unattributedRuns)} rachas antiguas sin jugador ni navegador asociado` : ''}</p>
                {detail.rows.length ? <div className="analytics-scroll"><table><thead><tr><th>Jugador</th><th>Navegador</th><th>Rachas</th><th>Finalizadas</th></tr></thead>
                  <tbody>{detail.rows.map(row => <tr key={row.browserId || `account-${row.ownerId}`}>
                    <td>{row.ownerId ? <><strong>{row.user?.name || `Cuenta #${row.ownerId.slice(0, 8)}`}</strong>{row.user?.email && <small>{row.user.email}</small>}</> : <strong>Invitado #{row.browserId?.slice(0, 8) || 'Sin dato'}</strong>}</td>
                    <td>{row.browserId?.slice(0, 8) || 'Sin dato'}</td><td>{format(row.runs)}</td><td>{format(row.finished)}</td>
                  </tr>)}</tbody>
                </table></div> : <p>No hay jugadores identificados en esta fecha.</p>}
                {detail.rows.length < detail.total && <button className="secondary analytics-more" disabled={detailBusy} onClick={() => openDay(day.date, true)}>{detailBusy ? 'Cargando…' : 'Ver más personas'}</button>}
              </>}
            </div></td></tr>}
          </Fragment>)}</tbody>
        </table>{activeDays.length === 0 && <p>Aún no hay días con actividad registrada.</p>}</div>
      </section>
      <p className="analytics-note">Con consentimiento, cada navegador recibe un identificador seudónimo. Borrar cookies o cambiar de dispositivo se cuenta como otra persona; las cuentas se identifican al iniciar sesión. Una racha finalizada puede ser una derrota o haber llegado al final.</p>
    </>}
  </main>;
}
