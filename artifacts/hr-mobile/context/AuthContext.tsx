import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export const ONBOARDING_ACCOUNT_TYPE_KEY = "@hirereel_account_type";

export type UserRole = "employee" | "company";

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  // Shared
  avatarUrl?: string;
  location?: string;
  createdAt: string;
  // Employee fields
  fullName?: string;
  headline?: string;
  bio?: string;
  skills?: string[];
  videoUri?: string;         // local URI of the employee's intro/workshot video
  videoUpdatedAt?: string;   // ISO timestamp, ready for backend sync
  // Company fields
  companyName?: string;
  industry?: string;
  description?: string;
  website?: string;
}

interface AuthState {
  user: UserProfile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  profileSetupComplete: boolean;
}

interface AuthContextType extends AuthState {
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signUp: (params: {
    email: string;
    password: string;
    role: UserRole;
    fullName?: string;
    companyName?: string;
  }) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<UserProfile>) => Promise<void>;
  completeProfileSetup: () => Promise<void>;
  /** DEV ONLY — directly set auth state without going through sign-in flow */
  devSetUser: (user: UserProfile | null, profileComplete: boolean) => Promise<void>;
}

export const AUTH_STORAGE_KEY = "@hirereel_auth_user";
export const PROFILE_SETUP_KEY = "@hirereel_profile_setup_done";

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    profileSetupComplete: false,
  });

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const [storedUser, profileDone] = await AsyncStorage.multiGet([
        AUTH_STORAGE_KEY,
        PROFILE_SETUP_KEY,
      ]);

      const user = storedUser[1] ? (JSON.parse(storedUser[1]) as UserProfile) : null;
      const profileSetupComplete = profileDone[1] === "true";

      if (user) {
        setState({ user, isLoading: false, isAuthenticated: true, profileSetupComplete });
      } else {
        setState((prev) => ({ ...prev, isLoading: false }));
      }
    } catch {
      setState((prev) => ({ ...prev, isLoading: false }));
    }
  };

  const signIn = useCallback(
    async (email: string, password: string): Promise<{ error?: string }> => {
      try {
        const [storedUser, profileDone, storedAccountType] =
          await AsyncStorage.multiGet([
            AUTH_STORAGE_KEY,
            PROFILE_SETUP_KEY,
            ONBOARDING_ACCOUNT_TYPE_KEY,
          ]);

        // If a stored user exists with matching email, use it (role is already correct)
        if (storedUser[1]) {
          const user = JSON.parse(storedUser[1]) as UserProfile;
          if (user.email.toLowerCase() === email.toLowerCase()) {
            setState({
              user,
              isLoading: false,
              isAuthenticated: true,
              profileSetupComplete: profileDone[1] === "true",
            });
            return {};
          }
        }

        // No matching stored user — create a session using the onboarding account type
        const role: UserRole =
          storedAccountType[1] === "company" ? "company" : "employee";

        const mockUser: UserProfile = {
          id: `user_${Date.now()}`,
          email: email.toLowerCase(),
          role,
          fullName: role === "employee" ? email.split("@")[0] : undefined,
          createdAt: new Date().toISOString(),
        };

        await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
        setState({
          user: mockUser,
          isLoading: false,
          isAuthenticated: true,
          profileSetupComplete: profileDone[1] === "true",
        });
        return {};
      } catch {
        return { error: "Sign in failed. Please try again." };
      }
    },
    []
  );

  const signUp = useCallback(
    async (params: {
      email: string;
      password: string;
      role: UserRole;
      fullName?: string;
      companyName?: string;
    }): Promise<{ error?: string }> => {
      try {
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

        await AsyncStorage.multiSet([
          [AUTH_STORAGE_KEY, JSON.stringify(newUser)],
          [PROFILE_SETUP_KEY, "false"],
        ]);
        setState({
          user: newUser,
          isLoading: false,
          isAuthenticated: true,
          profileSetupComplete: false,
        });
        return {};
      } catch {
        return { error: "Sign up failed. Please try again." };
      }
    },
    []
  );

  const signOut = useCallback(async () => {
    // Reset in-memory state immediately — the session is gone from this point
    // regardless of whether storage cleanup succeeds.
    setState({ user: null, isLoading: false, isAuthenticated: false, profileSetupComplete: false });
    try {
      // Remove auth + profile-setup keys; keep onboarding/language/account-type
      // so the user lands on /login (not /onboarding) with preferences preserved.
      await AsyncStorage.multiRemove([AUTH_STORAGE_KEY, PROFILE_SETUP_KEY]);
    } catch {
      // Storage cleanup failed — in-memory state is already cleared so the
      // session is effectively ended. Do NOT re-throw; navigation should proceed.
    }
  }, []);

  const updateProfile = useCallback(
    async (updates: Partial<UserProfile>) => {
      if (!state.user) return;
      const updatedUser = { ...state.user, ...updates };
      await AsyncStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updatedUser));
      setState((prev) => ({ ...prev, user: updatedUser }));
    },
    [state.user]
  );

  const completeProfileSetup = useCallback(async () => {
    await AsyncStorage.setItem(PROFILE_SETUP_KEY, "true");
    setState((prev) => ({ ...prev, profileSetupComplete: true }));
  }, []);

  const devSetUser = useCallback(async (user: UserProfile | null, profileComplete: boolean) => {
    if (user) {
      await AsyncStorage.multiSet([
        [AUTH_STORAGE_KEY, JSON.stringify(user)],
        [PROFILE_SETUP_KEY, profileComplete ? "true" : "false"],
      ]);
      setState({ user, isLoading: false, isAuthenticated: true, profileSetupComplete: profileComplete });
    } else {
      await AsyncStorage.multiRemove([AUTH_STORAGE_KEY, PROFILE_SETUP_KEY]);
      setState({ user: null, isLoading: false, isAuthenticated: false, profileSetupComplete: false });
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        ...state,
        signIn,
        signUp,
        signOut,
        updateProfile,
        completeProfileSetup,
        devSetUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
