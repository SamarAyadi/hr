import { type Request, type Response } from "express";
import { getSupabaseClient, isSupabaseConfigured, getSupabaseAdminClient } from "../lib/supabase";
import { signUpUser, getUserProfile } from "../services/auth.service";
import type { AuthenticatedRequest } from "../middlewares/auth";

export async function registerHandler(req: Request, res: Response): Promise<void> {
  if (!isSupabaseConfigured()) {
    res.status(503).json({ error: "Auth service not configured", code: "AUTH_NOT_CONFIGURED" });
    return;
  }

  const { email, password, role, full_name, company_name } = req.body as {
    email?: string;
    password?: string;
    role?: string;
    full_name?: string;
    company_name?: string;
  };

  if (!email || !password || !role) {
    res.status(400).json({ error: "email, password, and role are required", code: "VALIDATION_ERROR" });
    return;
  }

  if (!["employee", "company"].includes(role)) {
    res.status(400).json({ error: "role must be 'employee' or 'company'", code: "VALIDATION_ERROR" });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ error: "password must be at least 6 characters", code: "VALIDATION_ERROR" });
    return;
  }

  try {
    const result = await signUpUser({
      email,
      password,
      role: role as "employee" | "company",
      full_name,
      company_name,
    });

    if (result.error) {
      res.status(400).json({ error: result.error, code: "REGISTRATION_FAILED" });
      return;
    }

    res.status(201).json({
      message: "Account created successfully",
      user: result.user,
    });
  } catch (err) {
    req.log.error({ err }, "Registration error");
    res.status(500).json({ error: "Internal server error", code: "INTERNAL_ERROR" });
  }
}

export async function loginHandler(req: Request, res: Response): Promise<void> {
  if (!isSupabaseConfigured()) {
    res.status(503).json({ error: "Auth service not configured", code: "AUTH_NOT_CONFIGURED" });
    return;
  }

  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required", code: "VALIDATION_ERROR" });
    return;
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      res.status(401).json({ error: error?.message ?? "Invalid credentials", code: "LOGIN_FAILED" });
      return;
    }

    const profile = await getUserProfile(data.user.id);

    res.json({
      token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
      user: profile ?? {
        id: data.user.id,
        email: data.user.email,
        role: data.user.user_metadata?.["role"] ?? "employee",
      },
    });
  } catch (err) {
    req.log.error({ err }, "Login error");
    res.status(500).json({ error: "Internal server error", code: "INTERNAL_ERROR" });
  }
}

export async function logoutHandler(req: Request, res: Response): Promise<void> {
  if (!isSupabaseConfigured()) {
    res.status(200).json({ message: "Signed out" });
    return;
  }

  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    const token = authHeader.slice(7);
    try {
      const supabase = getSupabaseAdminClient();
      await supabase.auth.admin.signOut(token);
    } catch {
      // best-effort
    }
  }

  res.json({ message: "Signed out successfully" });
}

export async function getMeHandler(
  req: AuthenticatedRequest,
  res: Response
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({ error: "Not authenticated", code: "UNAUTHORIZED" });
    return;
  }

  try {
    const profile = await getUserProfile(req.userId);
    if (!profile) {
      res.status(404).json({ error: "Profile not found", code: "NOT_FOUND" });
      return;
    }
    res.json({ user: profile });
  } catch (err) {
    req.log.error({ err }, "Get me error");
    res.status(500).json({ error: "Internal server error", code: "INTERNAL_ERROR" });
  }
}

export async function refreshTokenHandler(req: Request, res: Response): Promise<void> {
  if (!isSupabaseConfigured()) {
    res.status(503).json({ error: "Auth service not configured", code: "AUTH_NOT_CONFIGURED" });
    return;
  }

  const { refresh_token } = req.body as { refresh_token?: string };
  if (!refresh_token) {
    res.status(400).json({ error: "refresh_token is required", code: "VALIDATION_ERROR" });
    return;
  }

  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.auth.refreshSession({ refresh_token });

    if (error || !data.session) {
      res.status(401).json({ error: "Invalid or expired refresh token", code: "TOKEN_INVALID" });
      return;
    }

    res.json({
      token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      expires_in: data.session.expires_in,
    });
  } catch (err) {
    req.log.error({ err }, "Refresh token error");
    res.status(500).json({ error: "Internal server error", code: "INTERNAL_ERROR" });
  }
}
