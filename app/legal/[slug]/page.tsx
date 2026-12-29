import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { notFound } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { BrandLogo } from '../../../components/BrandLogo';
import '../legal.css';

const documents = {
  terminos: { file: 'TERMINOS.md', title: 'Términos y condiciones' },
  privacidad: { file: 'PRIVACIDAD.md', title: 'Privacidad' },
  almacenamiento: { file: 'ALMACENAMIENTO.md', title: 'Cookies y almacenamiento' },
} as const;
export function generateStaticParams() { return Object.keys(documents).map(slug => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: `${documents[slug as keyof typeof documents]?.title || 'Documento'} | QTTs` };
}
export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!(slug in documents)) notFound();
  const document = documents[slug as keyof typeof documents];
  const markdown = await readFile(path.join(process.cwd(), 'docs', 'legal', 'public', document.file), 'utf8');
  return <main className="legal-page"><header><BrandLogo linked className="brand-logo-editor" /><a href="/">Volver a QTTs</a></header><article><ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown></article><nav aria-label="Otros documentos legales"><a href="/legal/terminos">Términos</a><a href="/legal/privacidad">Privacidad</a><a href="/legal/almacenamiento">Almacenamiento</a></nav></main>;
}
