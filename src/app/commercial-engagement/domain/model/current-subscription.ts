import { PlanCode } from './plan-code';
import { PlanFeatureEntry } from './plan-feature-entry';

export interface CurrentSubscription {
  readonly planCode: PlanCode;
  readonly status: 'PENDING_PAYMENT' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'EXPIRED';
  readonly periodEnd: string | null;
  readonly features: readonly PlanFeatureEntry[];
}
