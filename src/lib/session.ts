import { auth } from '@/auth';

/**
 * The signed-in user's id, or null. Server actions are public POST
 * endpoints: always take identity from here, never from an argument.
 */
export async function currentUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}
