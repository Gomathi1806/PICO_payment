'use server';

import { db } from '@/db';
import { users, USER_ROLES, type UserRole } from '@/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import { isAddress } from 'viem';
import { currentUserId } from '@/lib/session';

export async function registerUser(data: {
  email: string;
  password: string;
  handle: string;
  role?: UserRole;
}) {
  try {
    const email = data.email.toLowerCase().trim();
    const handle = data.handle.toLowerCase().trim().replace(/[^a-z0-9_]/g, '');

    if (!email || !data.password || !handle) {
      return { success: false, error: 'All fields are required.' };
    }

    if (data.password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }

    // Check if email already exists
    const existingEmail = await db.query.users.findFirst({
      where: eq(users.email, email),
    });
    if (existingEmail) {
      return { success: false, error: 'An account with this email already exists.' };
    }

    // Check if handle already exists
    const existingHandle = await db.query.users.findFirst({
      where: eq(users.handle, handle),
    });
    if (existingHandle) {
      return { success: false, error: 'This handle is already taken.' };
    }

    // Whitelist the role — never trust client input. Admin role is
    // not self-assignable here (would also fail the ADMIN_EMAILS
    // allowlist check) but we filter it out at the registration
    // boundary too for belt-and-braces.
    const requestedRole = data.role && USER_ROLES.includes(data.role) && data.role !== 'admin'
      ? data.role
      : 'creator';

    const passwordHash = await bcrypt.hash(data.password, 12);

    await db.insert(users).values({
      email,
      passwordHash,
      handle,
      role: requestedRole,
    });

    return { success: true, role: requestedRole };
  } catch (error) {
    console.error('Failed to register user:', error);
    return { success: false, error: 'Registration failed. Please try again.' };
  }
}

/**
 * Resolves which dashboard a user should land on, based on their role
 * and (for admin) the deploy-time ADMIN_EMAILS allowlist. Called from
 * the post-login redirect on /login.
 */
export async function getHomeRouteForUser(userId: string): Promise<string> {
  try {
    const row = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: { role: true, email: true },
    });
    if (!row) return '/dashboard';

    if (row.role === 'admin') {
      const allowlist = (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
      if (!allowlist.includes(row.email.toLowerCase())) {
        // DB says admin but env doesn't — fall back to publisher view.
        return '/publisher';
      }
      return '/admin';
    }

    if (row.role === 'publisher') return '/publisher';
    if (row.role === 'agent') return '/agents';
    return '/dashboard';
  } catch (error) {
    console.error('[auth] getHomeRouteForUser failed:', error);
    return '/dashboard';
  }
}

export async function updateWalletAddress(walletAddress: string) {
  try {
    const userId = await currentUserId();
    if (!userId) return { success: false, error: 'Please log in again.' };
    if (!isAddress(walletAddress)) return { success: false, error: 'That is not a valid wallet address.' };

    await db
      .update(users)
      .set({ walletAddress })
      .where(eq(users.id, userId));

    return { success: true };
  } catch (error) {
    console.error('Failed to update wallet address:', error);
    return { success: false, error: 'Failed to save wallet address.' };
  }
}

/** The signed-in user's own profile. Never returns the password hash. */
export async function getCurrentUser() {
  try {
    const userId = await currentUserId();
    if (!userId) return { success: false, user: null };

    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
      columns: { id: true, handle: true, walletAddress: true, role: true },
    });
    return { success: true, user: user ?? null };
  } catch (error) {
    console.error('Failed to fetch user:', error);
    return { success: false, user: null };
  }
}
