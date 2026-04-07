import { type NextFunction, type Request, type Response } from "express";
import { isSupabaseConfigured, getSupabaseAdminClient } from "../lib/supabase";

export interface AuthenticatedRequest extends Request {
  userId?: string;
  userRole?: "employee" | "company";
  userEmail?: string;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  if (!isSupabaseConfigured()) {
    res.status(503).json({
      error: "Authentication service not configured",
      code: "AUTH_NOT_CONFIGURED",
    });
    return;
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing or invalid Authorization header", code: "UNAUTHORIZED" });
    return;
  }

  const token = authHeader.slice(7);

  try {
    const supabase = getSupabaseAdminClient();
    const { data: { user }, error } = await supabase.auth.getUser(token);

    if (error || !user) {
      res.status(401).json({ error: "Invalid or expired token", code: "TOKEN_INVALID" });
      return;
    }

    req.userId    = user.id;
    req.userEmail = user.email;

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    req.userRole = profile?.role as "employee" | "company" | undefined;

    next();
  } catch (err) {
    req.log.error({ err }, "Auth middleware error");
    res.status(500).json({ error: "Authentication failed", code: "AUTH_ERROR" });
  }
}

export function requireRole(role: "employee" | "company") {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.userRole) {
      res.status(401).json({ error: "Not authenticated", code: "UNAUTHORIZED" });
      return;
    }
    if (req.userRole !== role) {
      res.status(403).json({ error: `Access restricted to ${role} accounts`, code: "FORBIDDEN" });
      return;
    }
    next();
  };
}
