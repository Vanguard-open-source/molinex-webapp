/** Names the server sends that the interface translates. Unknown ones are shown as received. */
export const KNOWN_METRICS: readonly string[] = [
  'production-record-count',
  'processed-weight',
  'quality.whole-grain-percentage',
  'quality.broken-grain-percentage',
  'quality.yield-percentage',
  'quality-deviation-count',
  'waste-weight',
  'waste-base-weight',
  'waste-percentage',
  'maintenance-count',
  'downtime-minutes',
  'operational-reading-count',
  'anomaly-count',
  'unresolved-anomaly-count',
  'alert-count',
  'open-alert-count',
];

const KNOWN_DIMENSIONS = new Set([
  'machineId',
  'maintenanceType',
  'description',
  'priority',
  'status',
  'anomalyId',
  'readingId',
  'batchId',
  'processName',
  'productionRecordId',
]);

const TRANSLATED_VALUES: Record<string, string> = {
  PREVENTIVE: 'maintenance-types.PREVENTIVE',
  CORRECTIVE: 'maintenance-types.CORRECTIVE',
  REGISTERED: 'production-record.statuses.REGISTERED',
  IN_PROGRESS: 'production-record.statuses.IN_PROGRESS',
  COMPLETED: 'production-record.statuses.COMPLETED',
  LOW: 'alert-priority.LOW',
  MEDIUM: 'alert-priority.MEDIUM',
  HIGH: 'alert-priority.HIGH',
  CRITICAL: 'alert-priority.CRITICAL',
  DETECTED: 'anomaly-status.DETECTED',
  RESOLVED: 'anomaly-status.RESOLVED',
  OPEN: 'alert-status.OPEN',
  ACKNOWLEDGED: 'alert-status.ACKNOWLEDGED',
  CLOSED: 'alert-status.CLOSED',
};

export const metricKey = (name: string): string =>
  KNOWN_METRICS.includes(name) ? `metric-names.${name}` : name;

export interface DimensionLabel {
  label: string;
  value: string;
}

/** Source bookkeeping columns are left out; only descriptive attributes are listed. */
export const dimensionLabels = (dimensions: Record<string, string>): DimensionLabel[] =>
  Object.entries(dimensions)
    .filter(([key]) => KNOWN_DIMENSIONS.has(key))
    .map(([key, value]) => ({
      label: `report-dimensions.${key}`,
      value:
        key === 'status' || key === 'priority' || key === 'maintenanceType'
          ? (TRANSLATED_VALUES[value] ?? value)
          : value,
    }));

const UNIT_SYMBOLS: Record<string, string> = { C: '°C', count: '' };

export const unitSymbol = (unit: string | null): string =>
  unit ? (UNIT_SYMBOLS[unit] ?? unit) : '';
