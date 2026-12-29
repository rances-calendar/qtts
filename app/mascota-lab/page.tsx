import { notFound } from 'next/navigation';
import Lab from './Lab';
import './lab-card.css';

export default function Page() {
  if (process.env.NODE_ENV !== 'development') notFound();
  return <Lab />;
}
