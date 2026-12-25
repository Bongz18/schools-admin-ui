import { publicSupabase } from "@/lib/supabaseServer";
import { PUBLIC_STATUSES, SCHOOL_COLUMNS, type School, forPublic } from "@/lib/schools";

// Every school parents can see. A failed read throws, so Google gets a "try again" error and the
// last good page stays up, rather than a page with no schools on it.
export async function getPublicSchools(): Promise<School[]> {
  const { data, error } = await publicSupabase().from("schools").select(SCHOOL_COLUMNS).in("status", PUBLIC_STATUSES).limit(1000);
  if (error) throw new Error(`Could not load schools: ${error.message}`);
  return ((data ?? []) as unknown as School[]).map(forPublic);
}
