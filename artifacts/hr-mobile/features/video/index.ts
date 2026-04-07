export type { WorkshotItem } from "@/components/VideoCard";

export interface VideoFilter {
  roles: string[];
  locations: string[];
  experienceMin: number;
  experienceMax: number;
  availableOnly: boolean;
  educationLevel: string;
}

export const DEFAULT_VIDEO_FILTER: VideoFilter = {
  roles: [],
  locations: [],
  experienceMin: 0,
  experienceMax: 20,
  availableOnly: false,
  educationLevel: "",
};
