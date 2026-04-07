export { STORAGE_KEYS } from "@/constants/storage-keys";

export const ONBOARDING_STEPS = ["intro", "value", "concept", "language", "account"] as const;
export type OnboardingStep = (typeof ONBOARDING_STEPS)[number];
