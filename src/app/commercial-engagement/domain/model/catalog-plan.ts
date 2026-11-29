import { PlanCode } from './plan-code';
import { PlanFeatureEntry } from './plan-feature-entry';
import { PlanPrice } from './plan-price';

/** Read model of a published plan. The catalog is owned by the backend. */
export interface CatalogPlan {
  readonly code: PlanCode;
  readonly name: string;
  readonly description: string;
  readonly price: PlanPrice | null;
  readonly quotationRequired: boolean;
  readonly quotationMessage: string | null;
  readonly features: readonly PlanFeatureEntry[];
}
