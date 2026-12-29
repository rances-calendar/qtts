import { createServerAuth } from '@aws-amplifygen3/auth-js/server';
import { cookies } from 'next/headers';

export async function currentUser() {
  const url = process.env.AMPLIFY_BACKEND_URL;
  const key = process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY;
  if (!url || !key) return null;
  const auth = createServerAuth({
    baseUrl: `${url}/auth`,
    publishableKey: key,
    cookies: await cookies(),
  });
  const { data, error } = await auth.getUser();
  if (error) return null;
  return data.user;
}
