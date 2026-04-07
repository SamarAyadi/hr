import type { Request } from "express";

export type UserRole = "employee" | "company";

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: UserRole;
  userEmail?: string;
}

export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
}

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

export interface EmployeeProfile {
  id: string;
  user_id: string;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  skills: string[];
  video_reel_url?: string | null;
  available: boolean;
  created_at: string;
  updated_at: string;
}

export interface CompanyProfile {
  id: string;
  user_id: string;
  name: string;
  industry?: string | null;
  size?: string | null;
  description?: string | null;
  website?: string | null;
  logo_url?: string | null;
  created_at: string;
  updated_at: string;
}
