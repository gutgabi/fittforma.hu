import { isSupabaseConfigured } from '@/lib/config';

/** Bemutató módban (Supabase nélkül) jelzi, hogy a művelet nem mentődik. */
export function DemoNotice({ children }: { children?: React.ReactNode }) {
  if (isSupabaseConfigured) return null;
  return (
    <div className="notice notice--warn">
      {children || 'Bemutató mód: az adatbázis még nincs bekötve, ezért a belépés, a jelentkezés és a fizetés még nem működik élesben.'}
    </div>
  );
}
