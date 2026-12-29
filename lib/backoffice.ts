import { currentUser } from './server-user';

const allowedEmail = 'herrerarances182@gmail.com';
// ID de la cuenta confirmada en el backend de QTTs preview.
const allowedUserId = '2Wqtw1EvGHnFBx5uEDyCyV6j1eHN7kae';

export function isBackofficeIdentity(user: { id?: string; email?: string | null; emailVerified?: boolean } | null) {
  if (!user?.emailVerified) return false;
  const email = user.email?.trim().toLowerCase();
  if (process.env.QTTS_BACKOFFICE_EMAIL) return email === process.env.QTTS_BACKOFFICE_EMAIL.trim().toLowerCase();
  return Boolean(user.id === allowedUserId && email === allowedEmail);
}

export async function isBackofficeUser() {
  const user = await currentUser();
  return isBackofficeIdentity(user);
}
