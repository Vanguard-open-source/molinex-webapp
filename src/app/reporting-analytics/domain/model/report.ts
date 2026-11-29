import { Metric } from './metric';
import { ReportPeriod } from './report-period';

export interface ReportRow {
  /** Attributes that describe the source of the metrics, such as the batch or the machine. */
  dimensions: Record<string, string>;
  metrics: Metric[];
}

export interface Report extends ReportPeriod {
  rows: ReportRow[];
}

export type ReportCategory = 'production' | 'maintenance';
