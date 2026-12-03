import 'server-only';
import { getProfile, getSessionUser, hasActiveSubscription } from '@/lib/auth';
import { isSupabaseConfigured } from '@/lib/config';
import { getSessionSubject } from '@/lib/demoAuth';
import { getMember, hasVideoAccess, type Member } from '@/lib/members';

export type VideoAccess = 'ok' | 'login' | 'subscription';

/** A belépett felhasználó (vagy null, ha nincs belépve). */
export async function getCurrentMember(): Promise<Member | null> {
  if (isSupabaseConfigured) return null;
  const subject = await getSessionSubject();
  return subject ? getMember(subject) : null;
}

/**
 * Ki nézheti a Videótárat.
 * - nincs belépve, letiltott vagy törölt fiók → 'login'
 * - regisztrált, de az admin még nem adott hozzáférést (vagy lejárt) → 'subscription' (a Videótár zárolva, egy videó sem látszik)
 * - az admin felületen hozzáférést kapott → 'ok' (teljes Videótár)
 */
export async function getVideoAccess(): Promise<VideoAccess> {
  if (!isSupabaseConfigured) {
    const member = await getCurrentMember();
    if (!member || member.blocked) return 'login';
    return hasVideoAccess(member) ? 'ok' : 'subscription';
  }
  const user = await getSessionUser();
  if (!user) return 'login';
  const [profile, active] = await Promise.all([getProfile(), hasActiveSubscription()]);
  if (active || profile?.role === 'admin') return 'ok';
  return 'subscription';
}
