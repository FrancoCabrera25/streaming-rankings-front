// ─────────────────────────────────────────────
// Tipos del dominio — espejo del backend NestJS
// ─────────────────────────────────────────────

export type Period = "daily" | "weekly" | "monthly";

export interface ChannelSummary {
  id: string;
  name: string;
  handle: string | null;
  thumbnailUrl: string | null;
}

export interface RankingEntry {
  rank: number;
  channel: ChannelSummary;
  subscribers: string;        // BigInt serializado como string
  totalViews: string;
  videoCount: number;
  growth: {
    subscribers: string;
    views: string;
  };
  aiInsight: string | null;
}

export interface RankingsResponse {
  period: Period;
  date: string | null;        // ISO date string
  rankings: RankingEntry[];
}

export interface HistoryEntry {
  date: string;               // ISO date string
  subscribers: string;
  totalViews: string;
  videoCount: number;
}

export interface Channel {
  id: string;
  youtubeChannelId: string;
  name: string;
  handle: string | null;
  description: string | null;
  country: string | null;
  thumbnailUrl: string | null;
  publishedAt: string | null;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}
