/** An observed or calculated indicator. Unavailable ones carry the reason instead of a value. */
export interface YieldIndicator {
  indicator: string;
  value: number | null;
  unit: string | null;
  available: boolean;
  reason: string | null;
  source: string;
  productionRecordId: number | null;
  observedAt: Date | null;
}

export interface YieldIndicatorQuery {
  from: string | null;
  to: string | null;
  productionRecordId: number | null;
}
