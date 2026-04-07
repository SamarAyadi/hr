import { getSupabaseAdminClient } from "../lib/supabase";

// ─── Employee Profile ─────────────────────────────────────────────────────────

export interface EmployeeProfile {
  id: string;
  headline?: string | null;
  bio?: string | null;
  skills?: string[];
  location?: string | null;
  experience_years?: number;
  is_open_to_work?: boolean;
  desired_role?: string | null;
  setup_complete?: boolean;
  created_at?: string;
  updated_at?: string;
}

export async function getEmployeeProfile(userId: string): Promise<EmployeeProfile | null> {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("employee_profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error || !data) return null;
  return data as EmployeeProfile;
}

export async function upsertEmployeeProfile(
  userId: string,
  updates: Partial<Omit<EmployeeProfile, "id" | "created_at">>
): Promise<EmployeeProfile | null> {
  const supabase = getSupabaseAdminClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("employee_profiles")
    .upsert({
      id: userId,
      ...updates,
      setup_complete: true,
      updated_at: now,
    })
    .select()
    .single();

  if (error || !data) return null;
  return data as EmployeeProfile;
}

// ─── Company Profile ──────────────────────────────────────────────────────────

export interface CompanyProfile {
  id: string;
  industry?: string | null;
  company_size?: string | null;
  description?: string | null;
  logo_url?: string | null;
  cover_url?: string | null;
  website?: string | null;
  location?: string | null;
  founded_year?: number | null;
  setup_complete?: boolean;
  created_at?: string;
  updated_at?: string;
}

export async function getCompanyProfile(userId: string): Promise<CompanyProfile | null> {
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from("company_profiles")
    .select("*")
    .eq("id", userId)
    .single();
  if (error || !data) return null;
  return data as CompanyProfile;
}

export async function upsertCompanyProfile(
  userId: string,
  updates: Partial<Omit<CompanyProfile, "id" | "created_at">>
): Promise<CompanyProfile | null> {
  const supabase = getSupabaseAdminClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("company_profiles")
    .upsert({
      id: userId,
      ...updates,
      setup_complete: true,
      updated_at: now,
    })
    .select()
    .single();

  if (error || !data) return null;
  return data as CompanyProfile;
}

// ─── Profile Completion Check ─────────────────────────────────────────────────

export async function checkProfileCompletion(
  userId: string,
  role: "employee" | "company"
): Promise<{ complete: boolean; missingFields: string[] }> {
  if (role === "employee") {
    const profile = await getEmployeeProfile(userId);
    if (!profile || !profile.setup_complete) {
      return { complete: false, missingFields: ["headline", "bio", "skills"] };
    }
    return { complete: true, missingFields: [] };
  }

  const profile = await getCompanyProfile(userId);
  if (!profile || !profile.setup_complete) {
    return { complete: false, missingFields: ["industry", "description"] };
  }
  return { complete: true, missingFields: [] };
}
