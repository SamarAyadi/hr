/**
 * Video / WorkShot service.
 * Currently returns mock data; replace with real API calls when ready.
 */
import { StorageService } from "./storage.service";
import { STORAGE_KEYS } from "@/constants/storage-keys";

export interface WorkshotRecord {
  id: string;
  userId: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl?: string;
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  duration: number;
  createdAt: string;
}

export const VideoService = {
  async saveLocalVideo(uri: string): Promise<void> {
    const existing = await StorageService.get<string[]>("@hirereel_local_videos") ?? [];
    await StorageService.set("@hirereel_local_videos", [...existing, uri]);
  },

  async getLocalVideos(): Promise<string[]> {
    return (await StorageService.get<string[]>("@hirereel_local_videos")) ?? [];
  },

  async saveUserVideoUri(uri: string): Promise<void> {
    await StorageService.setString(STORAGE_KEYS.AUTH_USER, uri);
  },

  formatDuration(seconds: number): string {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  },
};
