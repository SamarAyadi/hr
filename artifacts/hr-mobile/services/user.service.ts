/**
 * User service — profile CRUD against the HireReel API.
 * Pass the Supabase JWT as `token` once real auth is wired up.
 */
import { apiGet, apiPatch } from "./api";

export interface ApiUserProfile {
  id: string;
  email?: string;
  role: "employee" | "company";
  full_name?: string | null;
  company_name?: string | null;
  avatar_url?: string | null;
  created_at: string;
  updated_at: string;
}

export const UserService = {
  async getMyProfile(token: string): Promise<ApiUserProfile> {
    const res = await apiGet<{ profile: ApiUserProfile }>("/api/users/profile", token);
    return res.profile;
  },

  async getProfileById(id: string, token: string): Promise<Omit<ApiUserProfile, "email">> {
    const res = await apiGet<{ profile: Omit<ApiUserProfile, "email"> }>(`/api/users/${id}/profile`, token);
    return res.profile;
  },

  async updateMyProfile(
    updates: Partial<Pick<ApiUserProfile, "full_name" | "company_name" | "avatar_url">>,
    token: string
  ): Promise<ApiUserProfile> {
    const res = await apiPatch<{ profile: ApiUserProfile }>("/api/users/profile", updates, token);
    return res.profile;
  },
};
