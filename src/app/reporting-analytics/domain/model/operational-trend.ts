export interface TrendPoint {
  recordedAt: Date;
  value: number;
}

export interface OperationalTrend {
  indicator: string;
  unit: string | null;
  points: TrendPoint[];
}

export interface TrendQuery {
  indicator: string;
  unit: string | null;
}
