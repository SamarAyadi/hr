/**
 * Centralized AsyncStorage key registry for HireReel.
 * Always import from here instead of hard-coding key strings.
 */

export const STORAGE_KEYS = {
  /* Auth */
  AUTH_USER:         "@hirereel_auth_user",

  /* Onboarding */
  ONBOARDING_DONE:   "@hirereel_onboarding_done",

  /* Profile setup */
  PROFILE_SETUP_DONE: "@hirereel_profile_setup_done",

  /* Employee profile data */
  EMPLOYEE_PROFILE:  "@hirereel_employee_profile",

  /* Company profile data */
  COMPANY_PROFILE:   "@hirereel_company_profile",

  /* Experience & education (profile detail lists) */
  EXPERIENCE:        "@hirereel_experience",
  EDUCATION:         "@hirereel_education",

  /* Discover */
  RECENT_SEARCHES:   "@hirereel_recent_searches",

  /* i18n */
  LANGUAGE:          "@hirereel_language",
} as const;

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS];
