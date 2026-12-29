import { redirect } from 'next/navigation';
import { BrandLogo } from '../../components/BrandLogo';
import { isBackofficeUser } from '../../lib/backoffice';
import './backoffice.css';

export const dynamic = 'force-dynamic';

export default async function BackofficePage() {
  if (!await isBackofficeUser()) redirect('/account');
  return <main className="backoffice-page">
    <header><BrandLogo linked className="brand-logo-editor" /><a href="/account">Mi cuenta</a></header>
    <section className="backoffice-heading"><span className="eyebrow">QTTs · Operaciones internas</span><h1>Tu espacio de trabajo</h1><p>Elegí qué querés revisar o actualizar.</p></section>
    <nav className="backoffice-grid" aria-label="Operaciones internas">
      <a href="/editor"><span aria-hidden="true">✎</span><h2>Preguntas</h2><p>Revisá, ordená y editá las fichas del juego.</p><strong>Entrar al editor →</strong></a>
      <a href="/analytics"><span aria-hidden="true">▥</span><h2>Analítica</h2><p>Consultá uso, rachas y retención de público.</p><strong>Ver métricas →</strong></a>
    </nav>
  </main>;
}
