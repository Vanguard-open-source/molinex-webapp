import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { AlertPriority } from './alert-priority';
import { AnomalyStatus } from './anomaly-status';

/** A reading outside the limits the server evaluates. It is acknowledged before it is resolved. */
export class OperationalAnomaly implements BaseEntity<number> {
  id: number;
  readonly readingId: number;
  readonly variableName: string;
  readonly measuredValue: number;
  readonly unitSymbol: string;
  readonly minimumValue: number | null;
  readonly maximumValue: number | null;
  readonly detectedAt: Date;
  readonly status: AnomalyStatus;
  readonly priority: AlertPriority;
  readonly recommendation: string | null;

  constructor(props: {
    id: number;
    readingId: number;
    variableName: string;
    measuredValue: number;
    unitSymbol: string;
    minimumValue: number | null;
    maximumValue: number | null;
    detectedAt: Date;
    status: AnomalyStatus;
    priority: AlertPriority;
    recommendation: string | null;
  }) {
    this.id = props.id;
    this.readingId = props.readingId;
    this.variableName = props.variableName;
    this.measuredValue = props.measuredValue;
    this.unitSymbol = props.unitSymbol;
    this.minimumValue = props.minimumValue;
    this.maximumValue = props.maximumValue;
    this.detectedAt = props.detectedAt;
    this.status = props.status;
    this.priority = props.priority;
    this.recommendation = props.recommendation;
  }

  get canAcknowledge(): boolean {
    return this.status === 'DETECTED';
  }

  get canResolve(): boolean {
    return this.status === 'ACKNOWLEDGED';
  }
}
