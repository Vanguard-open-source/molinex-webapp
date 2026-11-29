import { Metric } from './metric';
import { ReportPeriod } from './report-period';

export interface OperationalSummary extends ReportPeriod {
  metrics: Metric[];
}
