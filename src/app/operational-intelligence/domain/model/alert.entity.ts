import { BaseEntity } from '../../../shared/domain/model/base-entity';
import { AlertPriority } from './alert-priority';
import { AlertStatus } from './alert-status';

/** Notice raised for an anomaly. It is acknowledged before it is closed. */
export class Alert implements BaseEntity<number> {
  id: number;
  readonly anomalyId: number;
  readonly priority: AlertPriority;
  readonly status: AlertStatus;
  readonly generatedAt: Date;

  constructor(props: {
    id: number;
    anomalyId: number;
    priority: AlertPriority;
    status: AlertStatus;
    generatedAt: Date;
  }) {
    this.id = props.id;
    this.anomalyId = props.anomalyId;
    this.priority = props.priority;
    this.status = props.status;
    this.generatedAt = props.generatedAt;
  }

  get canAcknowledge(): boolean {
    return this.status === 'OPEN';
  }

  get canClose(): boolean {
    return this.status === 'ACKNOWLEDGED';
  }
}
