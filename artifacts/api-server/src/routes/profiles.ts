import { Router, type IRouter } from "express";
import { type Response } from "express";
import { requireAuth, requireRole, type AuthenticatedRequest } from "../middlewares/auth";
import {
  getEmployeeProfile,
  upsertEmployeeProfile,
  getCompanyProfile,
  upsertCompanyProfile,
  checkProfileCompletion,
} from "../services/profile.service";
import { getUserProfile } from "../services/auth.service";

const router: IRouter = Router();

// ─── Profile Completion Check ─────────────────────────────────────────────────

router.get(
  "/profile/completion",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.userId) { res.status(401).json({ error: "Not authenticated" }); return; }

    const baseProfile = await getUserProfile(req.userId);
    if (!baseProfile) { res.status(404).json({ error: "User not found" }); return; }

    const result = await checkProfileCompletion(req.userId, baseProfile.role);
    res.json(result);
  }
);

// ─── Employee Profile ─────────────────────────────────────────────────────────

router.get(
  "/profile/employee",
  requireAuth,
  requireRole("employee"),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.userId) { res.status(401).json({ error: "Not authenticated" }); return; }
    const profile = await getEmployeeProfile(req.userId);
    if (!profile) { res.status(404).json({ error: "Employee profile not found" }); return; }
    res.json({ profile });
  }
);

router.put(
  "/profile/employee",
  requireAuth,
  requireRole("employee"),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.userId) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { headline, bio, skills, location, experience_years, is_open_to_work, desired_role } =
      req.body as {
        headline?: string;
        bio?: string;
        skills?: string[];
        location?: string;
        experience_years?: number;
        is_open_to_work?: boolean;
        desired_role?: string;
      };

    if (!headline) {
      res.status(400).json({ error: "Headline is required" });
      return;
    }

    const profile = await upsertEmployeeProfile(req.userId, {
      headline,
      bio,
      skills: skills ?? [],
      location,
      experience_years,
      is_open_to_work: is_open_to_work ?? true,
      desired_role,
    });

    if (!profile) {
      res.status(500).json({ error: "Failed to save employee profile" });
      return;
    }

    res.json({ profile });
  }
);

router.patch(
  "/profile/employee",
  requireAuth,
  requireRole("employee"),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.userId) { res.status(401).json({ error: "Not authenticated" }); return; }

    const profile = await upsertEmployeeProfile(req.userId, req.body as Record<string, unknown>);
    if (!profile) {
      res.status(500).json({ error: "Failed to update employee profile" });
      return;
    }
    res.json({ profile });
  }
);

// ─── Company Profile ──────────────────────────────────────────────────────────

router.get(
  "/profile/company",
  requireAuth,
  requireRole("company"),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.userId) { res.status(401).json({ error: "Not authenticated" }); return; }
    const profile = await getCompanyProfile(req.userId);
    if (!profile) { res.status(404).json({ error: "Company profile not found" }); return; }
    res.json({ profile });
  }
);

router.put(
  "/profile/company",
  requireAuth,
  requireRole("company"),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.userId) { res.status(401).json({ error: "Not authenticated" }); return; }

    const { industry, description, website, location, company_size, founded_year } =
      req.body as {
        industry?: string;
        description?: string;
        website?: string;
        location?: string;
        company_size?: string;
        founded_year?: number;
      };

    if (!industry) {
      res.status(400).json({ error: "Industry is required" });
      return;
    }

    const profile = await upsertCompanyProfile(req.userId, {
      industry,
      description,
      website,
      location,
      company_size,
      founded_year,
    });

    if (!profile) {
      res.status(500).json({ error: "Failed to save company profile" });
      return;
    }

    res.json({ profile });
  }
);

router.patch(
  "/profile/company",
  requireAuth,
  requireRole("company"),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.userId) { res.status(401).json({ error: "Not authenticated" }); return; }

    const profile = await upsertCompanyProfile(req.userId, req.body as Record<string, unknown>);
    if (!profile) {
      res.status(500).json({ error: "Failed to update company profile" });
      return;
    }
    res.json({ profile });
  }
);

// ─── Public Profile View ──────────────────────────────────────────────────────

router.get(
  "/profile/employee/:id",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const profile = await getEmployeeProfile(id);
    if (!profile) { res.status(404).json({ error: "Employee profile not found" }); return; }
    res.json({ profile });
  }
);

router.get(
  "/profile/company/:id",
  requireAuth,
  async (req: AuthenticatedRequest, res: Response) => {
    const { id } = req.params as { id: string };
    const profile = await getCompanyProfile(id);
    if (!profile) { res.status(404).json({ error: "Company profile not found" }); return; }
    res.json({ profile });
  }
);

export default router;
