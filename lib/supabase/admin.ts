import 'server-only';
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { env } from '@/lib/config';

/**
 * Service role kliens: megkerüli az RLS-t. Csak szerveren, csak ellenőrzött műveletekhez
 * (webhookok, admin műveletek a jogosultság ellenőrzése után, e-mail küldés előtti lekérdezések).
 */
export function createAdminClient() {
  if (!env.supabaseUrl || !env.supabaseServiceKey) {
    throw new Error('Hiányzik a SUPABASE_SERVICE_ROLE_KEY vagy a NEXT_PUBLIC_SUPABASE_URL.');
  }
  return createSupabaseClient(env.supabaseUrl, env.supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
}
