import { PlanFeature } from '../../../shared/domain/model/plan-feature';

/** A benefit with the label the backend localized and whether a plan includes it. */
export interface PlanFeatureEntry {
  readonly code: PlanFeature;
  readonly label: string;
  readonly included: boolean;
}

export const includedFeatures = (features: readonly PlanFeatureEntry[]): PlanFeature[] =>
  features.filter((feature) => feature.included).map((feature) => feature.code);
