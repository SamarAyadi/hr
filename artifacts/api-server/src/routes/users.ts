import { Router, type IRouter } from "express";
import { type Response } from "express";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { getUserProfile, updateUserProfile } from "../services/auth.service";
import { getSupabaseAdminClient } from "../lib/supabase";

const router: IRouter = Router();

router.get("/users/profile", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!req.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const profile = await getUserProfile(req.userId);
  if (!profile) {
    res.status(404).json({ error: "Profile not found" });
    return;
  }

  res.json({ profile });
});

router.patch("/users/profile", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!req.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const { full_name, company_name, avatar_url } = req.body as {
    full_name?: string;
    company_name?: string;
    avatar_url?: string;
  };

  const updated = await updateUserProfile(req.userId, {
    full_name,
    company_name,
    avatar_url,
  });

  if (!updated) {
    res.status(500).json({ error: "Failed to update profile" });
    return;
  }

  res.json({ profile: updated });
});

router.get("/users/:id/profile", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params as { id: string };

  const profile = await getUserProfile(id);
  if (!profile) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  const { email: _email, ...publicProfile } = profile;
  res.json({ profile: publicProfile });
});

router.delete("/users/account", requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!req.userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  try {
    const supabase = getSupabaseAdminClient();
    const { error } = await supabase.auth.admin.deleteUser(req.userId);
    if (error) {
      res.status(500).json({ error: "Failed to delete account" });
      return;
    }
    res.json({ message: "Account deleted successfully" });
  } catch (err) {
    req.log.error({ err }, "Delete account error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
