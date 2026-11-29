export interface OperationalTrendResource {
  indicator: string;
  unit: string | null;
  points: { recordedAt: string; value: number }[];
}
