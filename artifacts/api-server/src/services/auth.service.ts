import { type SupabaseClient } from "@supabase/supabase-js";
import { getSupabaseAdminClient } from "../lib/supabase";

export type UserRole = "employee" | "company";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  full_name?: string | null;
  company_name?: string | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export interface SignUpParams {
  email: string;
  password: string;
  role: UserRole;
  full_name?: string;
  company_name?: string;
}

export interface AuthResult {
  user?: UserProfile;
  token?: string;
  error?: string;
}

export async function signUpUser(params: SignUpParams): Promise<AuthResult> {
  const supabase: SupabaseClient = getSupabaseAdminClient();

  const { data: authData, error: signUpError } = await supabase.auth.admin.createUser({
    email: params.email,
    password: params.password,
    email_confirm: true,
    user_metadata: {
      role: params.role,
      full_name: params.full_name,
      company_name: params.company_name,
    },
  });

  if (signUpError || !authData.user) {
    return { error: signUpError?.message ?? "Failed to create user" };
  }

  const now = new Date().toISOString();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .insert({
      id: authData.user.id,
      email: params.email,
      role: params.role,
      full_name: params.full_name ?? null,
      company_name: params.company_name ?? null,
      created_at: now,
      updated_at: now,
    })
    .select()
    .single();

  if (profileError) {
    await supabase.auth.admin.deleteUser(authData.user.id);
    return { error: "Failed to create user profile" };
  }

  return { user: profile as UserProfile };
}

export async function getUserProfile(userId: string): Promise<UserProfile | null> {
  const supabase = getSupabaseAdminClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .single();

  if (error || !data) return null;
  return data as UserProfile;
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Omit<UserProfile, "id" | "email" | "created_at">>
): Promise<UserProfile | null> {
  const supabase = getSupabaseAdminClient();

  const { data, error } = await supabase
    .from("profiles")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", userId)
    .select()
    .single();

  if (error || !data) return null;
  return data as UserProfile;
}
