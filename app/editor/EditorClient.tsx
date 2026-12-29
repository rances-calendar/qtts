'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { LEVELS, LEVEL_NAMES, moveQuestionToLevel } from '../../lib/editor-board';
import { BrandLogo } from '../../components/BrandLogo';
import { contextForQuestion } from '../../lib/question-context';

type Variant = { prompt: string; hint: string; context?: string; answer: string; accepted?: string[]; options?: string[] };
type Entry = { id: string; baseId?: string; status: 'draft' | 'active'; difficulty: number; mode: 'word' | 'phrase' | 'write' | 'choice'; variants: Variant[] };
type DragStart = { index: number; x: number; y: number };
type DragPreview = { index: number; x: number; y: number; level: number | null };
const modes: Record<Entry['mode'], string> = { word: 'Completar palabra', phrase: 'Completar frase', write: 'Escribir respuesta', choice: 'Selección múltiple' };

export default function Editor() {
  const [items, setItems] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'draft'>('all');
  const [layout, setLayout] = useState<'list' | 'board'>('board');
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [drag, setDrag] = useState<DragPreview | null>(null);
  const dragStart = useRef<DragStart | null>(null);
  const item = selected === null ? null : items[selected];
  const filtered = items.map((entry, index) => ({ entry, index })).filter(({ entry }) =>
    (filter === 'all' || entry.status === filter) && `${entry.id} ${entry.variants.map(v => v.prompt).join(' ')}`.toLocaleLowerCase('es').includes(query.toLocaleLowerCase('es')));

  useEffect(() => { void call('GET'); }, []);

  useEffect(() => {
    if (selected === null) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => { document.body.style.overflow = previous; window.removeEventListener('keydown', closeOnEscape); };
  }, [selected]);

  async function call(method: 'GET' | 'PUT'): Promise<boolean> {
    setMessage('');
    if (method === 'PUT') setSaving(true);
    try {
      const response = await fetch('/api/catalog', { method, headers: { 'Content-Type': 'application/json' }, ...(method === 'PUT' ? { body: JSON.stringify(items) } : {}) });
      const data = await response.json();
      if (!response.ok) { setMessage(data.error || 'No se pudo completar la solicitud'); return false; }
      if (method === 'GET') { setItems(data); setSelected(null); setDirty(false); }
      else { setDirty(false); setMessage(`${data.count} fichas guardadas`); }
      return true;
    } catch { setMessage('No se pudo conectar con el catálogo'); return false; }
    finally { if (method === 'PUT') setSaving(false); }
  }

  function update(change: Partial<Entry>) {
    setItems(previous => previous.map((entry, index) => index === selected ? { ...entry, ...change } : entry));
    setDirty(true);
  }
  function variant(index: number, change: Partial<Variant>) {
    if (item) update({ variants: item.variants.map((value, position) => position === index ? { ...value, ...change } : value) });
  }
  function changeOption(variantIndex: number, optionIndex: number, text: string) {
    if (!item) return;
    const current = item.variants[variantIndex];
    const options = Array.from({ length: 4 }, (_, index) => current.options?.[index] ?? '');
    const wasCorrect = Boolean(current.answer) && options[optionIndex] === current.answer;
    options[optionIndex] = text;
    variant(variantIndex, { options, ...(wasCorrect ? { answer: text } : {}) });
  }
  function add(level = 1) {
    const id = `q${Date.now()}`;
    setItems(previous => [...previous, { id, status: 'draft', difficulty: level, mode: 'write', variants: [{ prompt: '', hint: '', answer: '' }] }]);
    setSelected(items.length);
    setDirty(true);
  }
  function move(index: number, level: number) {
    if (items[index]?.difficulty === level) return;
    setItems(previous => moveQuestionToLevel(previous, index, level));
    setDirty(true);
    setMessage(`Pregunta movida al nivel ${level}. Guardá los cambios para conservarla.`);
  }
  function targetLevel(x: number, y: number): number | null {
    const zone = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop-level]');
    return zone ? Number(zone.dataset.dropLevel) : null;
  }
  function onDragStart(event: PointerEvent<HTMLButtonElement>, index: number) {
    event.stopPropagation();
    dragStart.current = { index, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function onDragMove(event: PointerEvent<HTMLButtonElement>) {
    const start = dragStart.current;
    if (!start) return;
    if (!drag && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 6) return;
    setDrag({ index: start.index, x: event.clientX, y: event.clientY, level: targetLevel(event.clientX, event.clientY) });
  }
  function onDragEnd(event: PointerEvent<HTMLButtonElement>) {
    const start = dragStart.current;
    if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) >= 6) {
      const level = targetLevel(event.clientX, event.clientY);
      if (level !== null) move(start.index, level);
    }
    dragStart.current = null;
    setDrag(null);
  }
  function onDragKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const current = items[index].difficulty;
    const delta = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
    if (delta && current + delta >= 1 && current + delta <= 5) { event.preventDefault(); move(index, current + delta); }
  }
  function card(entry: Entry, index: number) {
    return <article key={index} className={`question-item ${drag?.index === index ? 'is-dragging' : ''}`} onClick={() => setSelected(index)} onKeyDown={event => { if (event.target === event.currentTarget && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); setSelected(index); } }} role="button" tabIndex={0} aria-label={`Abrir ficha ${entry.id}`}>
      <span className="question-item-top"><code>{entry.id}</code><span className={`status-pill ${entry.status}`}>{entry.status === 'active' ? 'Activa' : 'Borrador'}</span></span>
      <strong>{entry.variants[0]?.prompt || 'Sin enunciado'}</strong>
      <span className="question-item-bottom"><span>{modes[entry.mode]} · {entry.variants.length} {entry.variants.length === 1 ? 'variante' : 'variantes'}</span><button type="button" className="drag-handle" aria-label={`Arrastrar ${entry.id} a otro nivel; también podés usar las flechas`} title="Arrastrar a otro nivel" onPointerDown={event => onDragStart(event, index)} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={() => { dragStart.current = null; setDrag(null); }} onKeyDown={event => onDragKey(event, index)} onClick={event => event.stopPropagation()}>⠿</button></span>
    </article>;
  }

  return <main className="editor-page"><header className="editor-header"><div className="editor-header-inner"><BrandLogo linked className="brand-logo-editor" /><div><h1>Mantenimiento de preguntas</h1><p>Los borradores no aparecen en el juego.</p></div><span className="editor-count">{items.length} fichas</span></div></header><div className="editor-container">
    <div className="editor-access"><a className="backoffice-return" href="/backoffice">← Operaciones internas</a><div className="editor-access-actions"><button className="secondary" onClick={() => call('GET')}>Actualizar catálogo</button><button disabled={!items.length || !dirty || saving} onClick={() => call('PUT')}>{saving ? 'Guardando...' : `Guardar cambios${dirty ? ' ●' : ''}`}</button></div></div>
    {message && <p className="editor-message" role="status">{message}</p>}
    {items.length > 0 && <><div className="editor-toolbar"><label className="search-label">Buscar preguntas<input type="search" placeholder="Buscar por ID o enunciado..." value={query} onChange={event => setQuery(event.target.value)} /></label><div className="segmented" aria-label="Estado">{(['all', 'active', 'draft'] as const).map(value => <button key={value} className={filter === value ? 'selected' : ''} onClick={() => setFilter(value)}>{value === 'all' ? 'Todas' : value === 'active' ? 'Activas' : 'Borradores'}</button>)}</div><div className="segmented" aria-label="Vista"><button className={layout === 'list' ? 'selected' : ''} onClick={() => setLayout('list')}>Lista</button><button className={layout === 'board' ? 'selected' : ''} onClick={() => setLayout('board')}>Tablero</button></div><button onClick={() => add()}>+ Nueva ficha</button></div>
      <p className="board-help">Arrastrá las tarjetas entre niveles. Tocá una tarjeta para editarla.</p>
      <div className={`level-groups ${layout}`} aria-label={layout === 'board' ? 'Tablero agrupado por nivel' : 'Lista agrupada por nivel'}>{LEVELS.map(level => {
        const group = filtered.filter(({ entry }) => entry.difficulty === level);
        const total = items.filter(entry => entry.difficulty === level).length;
        const active = items.filter(entry => entry.difficulty === level && entry.status === 'active').length;
        return <section key={level} className={`level-group ${drag?.level === level ? 'drop-active' : ''}`} data-drop-level={level} aria-label={`Nivel ${level}: ${LEVEL_NAMES[level - 1]}`}>
          <div className="level-heading"><div><span className="level-number">{level}</span><h2>Nivel {level}<small>{LEVEL_NAMES[level - 1]}</small></h2><span className="level-count" aria-label={`${total} preguntas en total, ${active} activas`}>{total} total · {active} activas</span></div><button type="button" className="level-add" aria-label={`Agregar pregunta al nivel ${level}`} onClick={() => add(level)}>+</button></div>
          <div className="level-cards">{group.map(({ entry, index }) => card(entry, index))}{group.length === 0 && <p className="level-empty">Arrastrá una pregunta aquí</p>}</div>
        </section>;
      })}</div>
    </>}
    {drag && <div className="drag-ghost" style={{ left: drag.x + 12, top: drag.y + 12 }}>{items[drag.index]?.variants[0]?.prompt || items[drag.index]?.id}<small>{drag.level ? `Nivel ${drag.level}` : 'Soltá sobre un nivel'}</small></div>}
    {item && <div className="editor-dialog-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setSelected(null); }}><section className="editor-detail" role="dialog" aria-modal="true" aria-label={`Editar pregunta ${item.id}`}><div className="detail-heading"><div><span className="eyebrow">Ficha seleccionada</span><h2>{item.id}</h2></div><div className="detail-heading-actions"><span className={`status-pill ${item.status}`}>{item.status === 'active' ? 'Activa' : 'Borrador'}</span><button className="dialog-close" aria-label="Cerrar ficha" onClick={() => setSelected(null)}>×</button></div></div><div className="editor-fields"><label>ID<input value={item.id} onChange={event => update({ id: event.target.value })} /></label><label>Estado<select value={item.status} onChange={event => update({ status: event.target.value as Entry['status'] })}><option value="draft">Borrador</option><option value="active">Activa</option></select></label><label>Dificultad<select value={item.difficulty} onChange={event => update({ difficulty: Number(event.target.value) })}>{LEVELS.map(number => <option key={number} value={number}>Nivel {number}</option>)}</select></label><label>Modo<select value={item.mode} onChange={event => update({ mode: event.target.value as Entry['mode'] })}>{Object.entries(modes).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
      <label>Pregunta base (para evitar repetición)<input value={item.baseId || ''} onChange={event => update({ baseId: event.target.value.trim() || undefined })} placeholder="Opcional: mismo valor en fichas equivalentes" /></label>
      {item.variants.map((value, index) => <fieldset key={index}>
        <legend>Variante {index + 1}</legend>
        <label>Enunciado<input value={value.prompt} onChange={event => variant(index, { prompt: event.target.value })} /></label>
        <label>Contexto breve (visible sin gastar puntos)<input maxLength={140} value={value.context || ''} placeholder={contextForQuestion(item, value)} onChange={event => variant(index, { context: event.target.value })} /></label>
        <label>Pista<input value={value.hint} onChange={event => variant(index, { hint: event.target.value })} /></label>
        {item.mode === 'choice' ? <div className="editor-options" role="group" aria-label={`Opciones de la variante ${index + 1}`}>
          <span>Opciones · marcá la respuesta correcta</span>
          {Array.from({ length: 4 }, (_, optionIndex) => {
            const option = value.options?.[optionIndex] ?? '';
            return <div className="editor-option" key={optionIndex}>
              <label className="editor-option-choice"><input type="radio" name={`correct-option-${index}`} checked={Boolean(option) && optionIndex === value.options?.findIndex(candidate => candidate === value.answer)} disabled={!option} onChange={() => variant(index, { answer: option })} aria-label={`Opción ${optionIndex + 1} correcta`} /></label>
              <label>Opción {optionIndex + 1}<input value={option} onChange={event => changeOption(index, optionIndex, event.target.value)} /></label>
            </div>;
          })}
        </div> : <label>Respuesta correcta<input value={value.answer} onChange={event => variant(index, { answer: event.target.value })} /></label>}
        <label>Alternativas aceptadas, separadas por |<input value={(value.accepted || []).join(' | ')} onChange={event => variant(index, { accepted: event.target.value.split('|').map(part => part.trim()).filter(Boolean) })} /></label>
        <button className="secondary" disabled={item.variants.length === 1} onClick={() => update({ variants: item.variants.filter((_, position) => position !== index) })}>Quitar variante</button>
      </fieldset>)}
      <button className="secondary add-variant" onClick={() => update({ variants: [...item.variants, { prompt: '', hint: '', answer: '', ...(item.mode === 'choice' ? { options: ['', '', '', ''] } : {}) }] })}>+ Agregar variante</button><div className="preview"><span className="eyebrow">Vista previa móvil</span><div className="preview-card"><span>Nivel {item.difficulty} · {modes[item.mode]}</span><h3>{item.variants[0]?.prompt || 'Enunciado pendiente'}</h3><p>Contexto: {item.variants[0] ? contextForQuestion(item, item.variants[0]) : 'Pendiente'}</p><p>Pista: {item.variants[0]?.hint || 'Pendiente'}</p></div></div><div className="editor-detail-footer">{message && <span role="status">{message}</span>}<button type="button" disabled={!dirty || saving} onClick={async () => { if (await call('PUT')) setSelected(null); }}>{saving ? 'Guardando...' : 'Guardar ficha'}</button></div></section></div>}
  </div></main>;
}
