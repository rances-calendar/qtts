import { redirect } from 'next/navigation';
import EditorClient from './EditorClient';
import { isBackofficeUser } from '../../lib/backoffice';

export const dynamic = 'force-dynamic';

export default async function EditorPage() {
  if (!await isBackofficeUser()) redirect('/account');
  return <EditorClient />;
}
