
export interface PushupEntry {
  date: string; // ISO format YYYY-MM-DD
  count: number;
}

export type TimeRange = '7D' | '1M';

export interface DailyStat {
  date: string;
  displayDate: string;
  count: number;
}
