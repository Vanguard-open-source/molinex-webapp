export const ANOMALY_STATUSES = ['DETECTED', 'ACKNOWLEDGED', 'RESOLVED'] as const;
export type AnomalyStatus = (typeof ANOMALY_STATUSES)[number];
