'use client';

import { useEffect, useState } from 'react';
import { BrandLogo } from '../../components/BrandLogo';
import { SocialLinks } from '../../components/SocialLinks';
import '../account/profile.css';

type Row = { nickname: string; province: string | null; score: number; position: number };
const provinces = ['San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón'];

export default function RankingPage() {
  const [province, setProvince] = useState('');
  const [rows, setRows] = useState<Row[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [localOnly, setLocalOnly] = useState(false);
  useEffect(() => {
    let live = true;
    setLoading(true);
    fetch(`/api/ranking${province ? `?province=${encodeURIComponent(province)}` : ''}`, { cache: 'no-store' }).then(async response => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'No se pudo cargar');
      if (live) { setRows(data); setLocalOnly(response.headers.get('X-QTTS-Ranking-Mode') === 'local'); setError(''); }
    }).catch(cause => { if (live) setError((cause as Error).message); }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [province]);
  return <main className="account-page"><header className="account-header"><BrandLogo linked className="brand-logo-account" /><a href="/account">Mi perfil</a></header><section className="account-panel account-panel-player player-profile"><div className="player-section"><span className="eyebrow">Las mejores marcas de QTTs</span><h1>Ranking {province || 'nacional'}</h1>{localOnly && <p role="status">Ranking de prueba de este equipo. Estas marcas no se publican en el sitio real.</p>}<label className="ranking-filter">Ver ranking<select value={province} onChange={event => setProvince(event.target.value)}><option value="">Nacional</option>{provinces.map(item => <option key={item} value={item}>{item}</option>)}</select></label>{error && <p role="alert">{error}</p>}{loading ? <p>Cargando posiciones…</p> : rows.length ? <ol className="ranking-list">{rows.map((row, index) => <li key={`${row.nickname}-${index}`}><strong>#{row.position}</strong><span>{row.nickname}<small>{row.province || 'Costa Rica'}</small></span><b>{row.score} pts</b></li>)}</ol> : !error && <p>Aún no hay marcas publicadas aquí.</p>}</div><SocialLinks /></section></main>;
}
