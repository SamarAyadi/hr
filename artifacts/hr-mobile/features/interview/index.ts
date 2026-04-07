export type InterviewStatus = "pending" | "accepted" | "rescheduled" | "cancelled" | "declined";

export interface Interview {
  id: string;
  companyName: string;
  companyInitials: string;
  role: string;
  date: string;
  time: string;
  format: "video" | "phone" | "in-person";
  status: InterviewStatus;
  notes?: string;
}
