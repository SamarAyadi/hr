import { Router, type IRouter } from "express";
import {
  registerHandler,
  loginHandler,
  logoutHandler,
  getMeHandler,
  refreshTokenHandler,
} from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth";

const router: IRouter = Router();

router.post("/auth/register", registerHandler);

router.post("/auth/login", loginHandler);

router.post("/auth/logout", logoutHandler);

router.post("/auth/refresh", refreshTokenHandler);

router.get("/auth/me", requireAuth, getMeHandler);

export default router;
