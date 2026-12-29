import { redirect } from 'next/navigation';
import { currentUser } from '../lib/server-user';
import GameClient from './GameClient';
import { rankingMode } from '../lib/ranking-mode';

export const dynamic = 'force-dynamic';

export default async function Page({ searchParams }: { searchParams: Promise<{ play?: string }> }) {
  const user = await currentUser();
  const { play } = await searchParams;
  if (user && play !== '1') redirect('/account');
  return <GameClient signedIn={Boolean(user)} playerName={user?.name || ''} autoStart={play === '1'} rankingMode={rankingMode()} />;
}
