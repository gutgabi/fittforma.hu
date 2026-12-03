// Központi beállítások. Minden külső szolgáltatás környezeti változóból jön,
// így a kód nem változik, ha az ügyfél másik fizetési vagy számlázó rendszert választ.

export const site = {
  name: 'Gut Gabi',
  tagline: 'Neked, Rólad, Érted szól.',
  mission:
    'Segítek újrakapcsolódni önmagadhoz a mozgáson, az önismereten és a támogató közösségen keresztül.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:4001',
  email: 'veledegyutt@gutgabi.hu',
  phone: '+36 70 942 4443',
  phoneHref: 'tel:+36709424443',
  // TODO(ügyfél): a valódi közösségi oldalak címei
  social: {
    facebook: '',
    instagram: '',
    youtube: ''
  }
};

export const pillars = {
  sport: {
    key: 'sport' as const,
    name: 'FittForma by Gut Gabi',
    short: 'FittForma – Sport',
    label: 'Sport és közösség',
    lead: 'Csoportos edzések, online és LIVE tornák, Videótár, rendezvények és sportegyesület.',
    href: '/csoportos-edzesek'
  },
  coaching: {
    key: 'coaching' as const,
    name: 'Gut Gabi Coaching',
    short: 'Gut Gabi Coaching',
    label: 'Önismeret és fejlődés',
    lead: 'Egyéni coaching, workshopok, tréningek, Reziliencia Akadémia, mentorprogramok és képzések.',
    href: '/'
  }
};

export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  paymentProvider: (process.env.PAYMENT_PROVIDER || 'stripe') as 'stripe' | 'simplepay' | 'barion' | 'manual',
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  invoiceProvider: (process.env.INVOICE_PROVIDER || 'none') as 'none' | 'szamlazzhu' | 'billingo',
  resendApiKey: process.env.RESEND_API_KEY || '',
  emailFrom: process.env.EMAIL_FROM || 'FittForma by Gut Gabi <info@gutgabi.hu>',
  adminNotifyEmail: process.env.ADMIN_NOTIFY_EMAIL || 'info@gutgabi.hu',
  // Bunny Stream: az API-kulcs csak a szerveren olvasható (nincs NEXT_PUBLIC_ előtag), a böngészőbe nem kerül ki.
  bunnyApiKey: process.env.BUNNY_API_KEY || '',
  // A videótár azonosítója és CDN-címe nem titkos adat, ezért van alapértéke
  bunnyLibraryId: process.env.BUNNY_LIBRARY_ID || '826224',
  bunnyCdnHostname: process.env.BUNNY_CDN_HOSTNAME || 'vz-718588a4-ba0.b-cdn.net',
  bunnyTokenKey: process.env.BUNNY_TOKEN_KEY || '',
  cronSecret: process.env.CRON_SECRET || ''
};

/** Supabase nélkül az oldal bemutató módban fut: a tartalom a lib/seed.ts-ből jön. */
export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
