'use client';
import { BrandLogo } from '../../components/BrandLogo';

import { useState } from 'react';
import { Yiguirro, type MascotEvent } from '../../components/Yiguirro';
import { accessories, accessoryForCompletedLevels, type AccessoryId, type MascotState } from '../../lib/mascot';
import { QucoCard } from '../../components/QucoCard';
import { RARITIES, cardRarity } from '../../lib/profile-card';

const states: { id: MascotState; name: string }[] = [
  { id: 'espera', name: 'Espera' }, { id: 'acierto', name: 'Acierto' },
  { id: 'fallo', name: 'Fallo' }, { id: 'record', name: 'Nuevo récord' },
];

export default function Lab() {
  const [event, setEvent] = useState<MascotEvent>({ state: 'espera', sequence: 0 });
  const [completed, setCompleted] = useState(0);
  const [selectedAccessory, setSelectedAccessory] = useState<AccessoryId | 'auto'>('auto');
  const [cardName, setCardName] = useState('Rancio');
  const [cardScore, setCardScore] = useState(0);
  const [cardProvince, setCardProvince] = useState('');
  const shownAccessory = selectedAccessory === 'auto' ? accessoryForCompletedLevels(completed) : selectedAccessory;
  return <main className="shell mascot-lab">
    <header><BrandLogo linked className="brand-logo-lab" /><span>Prueba local de Quco</span></header>
    <div className="mascot-stage"><Yiguirro event={event} accessory={shownAccessory} /></div>
    <h1>Estados</h1>
    <div className="lab-buttons">{states.map(state => <button key={state.id} onClick={() => setEvent(previous => ({ state: state.id, sequence: previous.sequence + 1 }))}>{state.name}</button>)}</div>
    <h1>Accesorios de Quco</h1>
    <p>Elegí un accesorio sin cambiar la rareza. En este laboratorio podés probar cualquiera; en tu cuenta solo podés equipar los que desbloqueaste.</p>
    <div className="lab-buttons" aria-label="Elegir accesorio de prueba"><button aria-pressed={selectedAccessory === 'auto'} onClick={() => setSelectedAccessory('auto')}>Automático según racha</button><button aria-pressed={selectedAccessory === 'none'} onClick={() => setSelectedAccessory('none')}>Sin accesorio</button>{accessories.map(item => <button key={item.id} aria-pressed={selectedAccessory === item.id} onClick={() => setSelectedAccessory(item.id)}>{item.level} · {item.name}</button>)}</div>
    <p>Accesorio visible: {shownAccessory}. Los botones pueden pulsarse repetidamente.</p>
    <section className="lab-card-panel">
      <h2>Cartas de Quco</h2>
      <p>Probá cualquier combinación de rareza y accesorio con datos ficticios. Solo los niveles completados cambian la rareza; el nivel alcanzado es {Math.min(100, completed + 1)}.</p>
      <div className="lab-card-fields">
        <label>Niveles completados <input type="number" min="0" max="100" value={completed} onChange={event => setCompleted(Math.max(0, Math.min(100, Number(event.target.value) || 0)))} /></label>
        <label>Apodo de prueba <input maxLength={28} value={cardName} onChange={event => setCardName(event.target.value)} /></label>
        <label>Puntos de prueba <input type="number" min="0" max="300" value={cardScore} onChange={event => setCardScore(Math.max(0, Math.min(300, Number(event.target.value) || 0)))} /></label>
        <label>Provincia voluntaria <select value={cardProvince} onChange={event => setCardProvince(event.target.value)}><option value="">Sin provincia</option>{['San José','Alajuela','Cartago','Heredia','Guanacaste','Puntarenas','Limón'].map(name => <option key={name}>{name}</option>)}</select></label>
      </div>
      <div className="lab-buttons" aria-label="Fronteras de rareza">{[0, 9, 10, 19, 20, 29, 30, 39, 40, 49, 50, 59, 60, 69, 70, 79, 80, 89, 90, 99, 100].map(value => <button key={value} className="secondary" onClick={() => setCompleted(value)}>{value}</button>)}</div>
      <p>Rareza: <strong>{RARITIES[cardRarity(completed)]}</strong>. Accesorio: <strong>{shownAccessory}</strong>.</p>
      <QucoCard data={{ name: cardName, province: cardProvince, score: cardScore, level: Math.min(100, completed + 1), completed, accessory: shownAccessory, record: true }} />
    </section>
  </main>;
}
