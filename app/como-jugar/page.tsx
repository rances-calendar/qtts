import { BrandLogo } from '../../components/BrandLogo';
import { Yiguirro } from '../../components/Yiguirro';
import { accessories } from '../../lib/mascot';
import { RARITIES } from '../../lib/profile-card';
import './como-jugar.css';

export const metadata = { title: '¿Cómo jugar? | QTTs' };

export default function HowToPlayPage() {
  return <main className="how-page">
    <header><BrandLogo linked className="brand-logo-editor" /><a href="/">Volver a QTTs</a></header>
    <section className="how-hero"><div><span className="eyebrow">Guía de Quco</span><h1>¿Cómo jugar?</h1><p>Una racha de preguntas sobre palabras, dichos y cultura tica. Jugá a tu ritmo; una respuesta incorrecta termina la racha.</p></div><Yiguirro event={{ state: 'espera', sequence: 0 }} /></section>
    <div className="how-grid">
      <section><span className="how-number">01</span><h2>Respondé y avanzá</h2><p>Empezás en el nivel 1. Cada acierto te lleva a la siguiente pregunta. Si fallás, ves la respuesta correcta y podés empezar otra racha. Si respondés las 100, completás la partida.</p></section>
      <section><span className="how-number">02</span><h2>Sumá puntos</h2><p>Un acierto sin pista vale <strong>3 puntos</strong>. Si usás la pista, ese acierto vale <strong>1 punto</strong>. Una respuesta incorrecta vale <strong>0 puntos</strong>. El contexto breve de cada pregunta es gratis y siempre está visible.</p></section>
      <section><span className="how-number">03</span><h2>Usá la pista cuando querás</h2><p>Podés pedir una pista en cada pregunta. Te da una ayuda más directa que el contexto, pero reduce los puntos de ese acierto. No se acumulan pistas para otras preguntas.</p></section>
      <section><span className="how-number">04</span><h2>Invitado o con cuenta</h2><p>Como invitado podés jugar, publicar tu racha en el ranking con un apodo único y tu provincia, y descargar la carta de esa racha; Quco lleva temporalmente el accesorio que alcanzaste. Con una cuenta, tus nuevas rachas quedan en el historial y podés elegir cualquiera de los accesorios que hayas desbloqueado para Quco.</p></section>
    </div>
    <section className="how-detail">
      <span className="how-number">05 · Dificultad</span><h2>Cinco bloques de 20 preguntas</h2>
      <p>La dificultad sube cada 20 preguntas. Dentro de cada bloque, el orden de las preguntas puede cambiar en cada racha. La dificultad no multiplica los puntos.</p>
      <ol className="how-levels">
        <li><strong>1–20</strong><span>Muy fáciles</span></li><li><strong>21–40</strong><span>Fáciles</span></li><li><strong>41–60</strong><span>Medias</span></li><li><strong>61–80</strong><span>Difíciles</span></li><li><strong>81–100</strong><span>Muy difíciles</span></li>
      </ol>
    </section>
    <section className="how-detail">
      <span className="how-number">06 · Quco</span><h2>Accesorios que desbloqueás</h2>
      <p>El hito cuenta solo los niveles que respondiste correctamente en una misma racha. Si fallás en el 50, completaste 49 y conservás los accesorios alcanzados hasta el 40. Con cuenta, podés equipar cualquiera que ya esté desbloqueado.</p>
      <ul className="how-unlocks">{accessories.map(item => <li key={item.id}><strong>{item.level} correctas</strong><span>{item.name}</span></li>)}</ul>
    </section>
    <section className="how-detail">
      <span className="how-number">07 · Colección</span><h2>Tu carta de Quco</h2>
      <p>Al terminar una racha podés descargar una carta en PNG o compartirla desde tu dispositivo. Su rareza depende de los <strong>niveles completados</strong>, no del puntaje ni del nivel donde fallaste. La carta del invitado es temporal; con cuenta, tu mejor racha queda disponible en el perfil con el accesorio que elegiste.</p>
      <div className="how-rarities">{RARITIES.map((name, index) => <div key={name}><strong>{index === 10 ? '100' : `${index * 10}–${index * 10 + 9}`}</strong><span>{name}</span></div>)}</div>
      <p className="how-note">El movimiento y el brillo al inclinar la carta son visuales; el PNG conserva su acabado. Podés copiar el enlace al juego. Instagram se comparte desde el menú del dispositivo, cuando esté disponible, o subiendo el PNG manualmente.</p>
    </section>
    <a className="how-cta" href="/">Volver a QTTs</a>
  </main>;
}
