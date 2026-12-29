import { redirect } from 'next/navigation';
import AnalyticsClient from './AnalyticsClient';
import { isBackofficeUser } from '../../lib/backoffice';
import './analytics.css';
export const dynamic = 'force-dynamic';
export default async function AnalyticsPage() {
  if (!await isBackofficeUser()) redirect('/account');
  return <AnalyticsClient />;
}
