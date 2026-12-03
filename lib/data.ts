// Adatelérés: Supabase-ből, ha be van állítva; különben a bemutató tartalomból.
import { createClient } from '@/lib/supabase/server';
import {
  seedCategories,
  seedCoachingServices,
  seedPlans,
  seedPrograms,
  seedSessions,
  seedTestimonials,
  seedVideos,
  demoVideos
} from '@/lib/seed';
import type {
  CoachingService,
  CoachingSlot,
  Pillar,
  Plan,
  Program,
  ProgramType,
  Session,
  Testimonial,
  Video,
  VideoCategory
} from '@/lib/types';

export async function getPrograms(filter: { pillar?: Pillar; types?: ProgramType[] } = {}): Promise<Program[]> {
  const supabase = await createClient();
  if (!supabase) {
    return seedPrograms
      .filter((p) => (!filter.pillar || p.pillar === filter.pillar) && (!filter.types || filter.types.includes(p.type)))
      .sort((a, b) => a.sort - b.sort);
  }
  let q = supabase.from('programs').select('*').eq('is_published', true).order('sort');
  if (filter.pillar) q = q.eq('pillar', filter.pillar);
  if (filter.types) q = q.in('type', filter.types);
  const { data } = await q;
  return (data as Program[]) || [];
}

export async function getProgramBySlug(slug: string): Promise<Program | null> {
  const supabase = await createClient();
  if (!supabase) return seedPrograms.find((p) => p.slug === slug) || null;
  const { data } = await supabase.from('programs').select('*').eq('slug', slug).maybeSingle();
  return (data as Program) || null;
}

export async function getUpcomingSessions(
  opts: { programId?: string; pillar?: Pillar; types?: ProgramType[]; limit?: number; days?: number } = {}
): Promise<Session[]> {
  const days = opts.days ?? 90;
  const until = new Date(Date.now() + days * 86400000).toISOString();
  const supabase = await createClient();
  if (!supabase) {
    return seedSessions(Math.ceil(days / 7))
      .filter(
        (s) =>
          (!opts.programId || s.program_id === opts.programId) &&
          (!opts.pillar || s.program?.pillar === opts.pillar) &&
          (!opts.types || (s.program && opts.types.includes(s.program.type)))
      )
      .slice(0, opts.limit ?? 500);
  }
  let q = supabase
    .from('sessions')
    .select('*, program:programs!inner(*)')
    .eq('is_cancelled', false)
    .eq('program.is_published', true)
    .gte('starts_at', new Date().toISOString())
    .lte('starts_at', until)
    .order('starts_at')
    .limit(opts.limit ?? 500);
  if (opts.programId) q = q.eq('program_id', opts.programId);
  if (opts.pillar) q = q.eq('program.pillar', opts.pillar);
  if (opts.types) q = q.in('program.type', opts.types);
  const { data } = await q;
  const sessions = (data as Session[]) || [];
  // Létszám a megtelt alkalmak jelzéséhez
  await Promise.all(
    sessions.map(async (s) => {
      if (!s.capacity && !s.program?.capacity) return;
      const { data: n } = await supabase.rpc('confirmed_count', { p_program: s.program_id, p_session: s.id });
      s.confirmed_count = Number(n || 0);
    })
  );
  return sessions;
}

export async function getSession(id: string): Promise<Session | null> {
  const supabase = await createClient();
  if (!supabase) return seedSessions(12).find((s) => s.id === id) || null;
  const { data } = await supabase.from('sessions').select('*, program:programs(*)').eq('id', id).maybeSingle();
  return (data as Session) || null;
}

export async function getPlans(): Promise<Plan[]> {
  const supabase = await createClient();
  if (!supabase) return seedPlans;
  const { data } = await supabase.from('plans').select('*').eq('is_active', true).order('sort');
  return (data as Plan[]) || [];
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const supabase = await createClient();
  if (!supabase) return seedTestimonials;
  const { data } = await supabase.from('testimonials').select('*').eq('is_published', true).order('sort');
  return (data as Testimonial[]) || [];
}

export async function getCoachingServices(): Promise<CoachingService[]> {
  const supabase = await createClient();
  if (!supabase) return seedCoachingServices;
  const { data } = await supabase.from('coaching_services').select('*').eq('is_active', true).order('sort');
  return (data as CoachingService[]) || [];
}

export async function getFreeCoachingSlots(): Promise<CoachingSlot[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from('coaching_slots')
    .select('*')
    .eq('is_booked', false)
    .gte('starts_at', new Date(Date.now() + 12 * 3600000).toISOString())
    .order('starts_at')
    .limit(60);
  return (data as CoachingSlot[]) || [];
}

export async function getVideoCategories(): Promise<VideoCategory[]> {
  const supabase = await createClient();
  if (!supabase) return seedCategories;
  const { data } = await supabase.from('video_categories').select('*').order('sort');
  return (data as VideoCategory[]) || [];
}

/** Videók: az RLS csak aktív előfizetőnek (és adminnak) adja vissza őket. */
export async function getVideos(): Promise<Video[]> {
  const supabase = await createClient();
  if (!supabase) return seedVideos.length ? seedVideos : demoVideos;
  const { data } = await supabase
    .from('videos')
    .select('*, category:video_categories(*)')
    .eq('is_published', true)
    .order('recorded_at', { ascending: false });
  return (data as Video[]) || [];
}

export async function getVideo(id: string): Promise<Video | null> {
  const supabase = await createClient();
  if (!supabase) return [...seedVideos, ...demoVideos].find((v) => v.id === id) || null;
  const { data } = await supabase.from('videos').select('*, category:video_categories(*)').eq('id', id).maybeSingle();
  return (data as Video) || null;
}

export async function getFavoriteIds(): Promise<string[]> {
  const supabase = await createClient();
  if (!supabase) return [];
  const { data } = await supabase.from('favorites').select('video_id');
  return (data || []).map((r: { video_id: string }) => r.video_id);
}

/** Megadott alkalmak (a kosárhoz), a programmal és az aktuális létszámmal. */
export async function getSessionsByIds(ids: string[]): Promise<Session[]> {
  if (!ids.length) return [];
  const supabase = await createClient();
  if (!supabase) return seedSessions(12).filter((s) => ids.includes(s.id));
  const { data } = await supabase
    .from('sessions')
    .select('*, program:programs(*)')
    .in('id', ids.slice(0, 40))
    .eq('is_cancelled', false)
    .gte('starts_at', new Date().toISOString())
    .order('starts_at');
  const sessions = (data as Session[]) || [];
  await Promise.all(
    sessions.map(async (s) => {
      const { data: n } = await supabase.rpc('confirmed_count', { p_program: s.program_id, p_session: s.id });
      s.confirmed_count = Number(n || 0);
    })
  );
  return sessions;
}
