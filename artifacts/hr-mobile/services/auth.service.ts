/**
 * Auth service — currently backed by AsyncStorage (mock).
 * Replace the bodies with real Supabase calls when ready.
 */
import { StorageService } from "./storage.service";
import { STORAGE_KEYS } from "@/constants/storage-keys";
import type { UserProfile, UserRole } from "@/context/AuthContext";
import { AUTH_STORAGE_KEY, PROFILE_SETUP_KEY } from "@/context/AuthContext";

export interface SignInParams {
  email: string;
  password: string;
}

export interface SignUpParams {
  email: string;
  password: string;
  role: UserRole;
  fullName?: string;
  companyName?: string;
}

export interface AuthResult {
  user?: UserProfile;
  error?: string;
}

export const AuthService = {
  async signIn({ email }: SignInParams): Promise<AuthResult> {
    const storedRaw = await StorageService.getString(AUTH_STORAGE_KEY);
    if (storedRaw) {
      const user = JSON.parse(storedRaw) as UserProfile;
      if (user.email.toLowerCase() === email.toLowerCase()) {
        return { user };
      }
    }
    return { error: "No account found with that email." };
  },

  async signUp(params: SignUpParams): Promise<AuthResult> {
    if (!params.email || !params.password) {
      return { error: "Email and password are required." };
    }
    if (params.password.length < 6) {
      return { error: "Password must be at least 6 characters." };
    }

    const newUser: UserProfile = {
      id: `user_${Date.now()}`,
      email: params.email.toLowerCase(),
      role: params.role,
      fullName: params.fullName,
      companyName: params.companyName,
      createdAt: new Date().toISOString(),
    };

    await StorageService.multiSet([
      [AUTH_STORAGE_KEY, JSON.stringify(newUser)],
      [PROFILE_SETUP_KEY, "false"],
    ]);

    return { user: newUser };
  },

  async signOut(): Promise<void> {
    await StorageService.multiRemove([AUTH_STORAGE_KEY, PROFILE_SETUP_KEY]);
  },

  async getStoredUser(): Promise<UserProfile | null> {
    return StorageService.get<UserProfile>(AUTH_STORAGE_KEY);
  },

  async updateUser(updates: Partial<UserProfile>): Promise<UserProfile | null> {
    const current = await StorageService.get<UserProfile>(AUTH_STORAGE_KEY);
    if (!current) return null;
    const updated = { ...current, ...updates };
    await StorageService.set(AUTH_STORAGE_KEY, updated);
    return updated;
  },

  async isOnboardingDone(): Promise<boolean> {
    const val = await StorageService.getString(STORAGE_KEYS.ONBOARDING_DONE);
    return val === "true";
  },

  async isProfileSetupDone(): Promise<boolean> {
    const val = await StorageService.getString(PROFILE_SETUP_KEY);
    return val === "true";
  },

  async completeProfileSetup(): Promise<void> {
    await StorageService.setString(PROFILE_SETUP_KEY, "true");
  },
};
