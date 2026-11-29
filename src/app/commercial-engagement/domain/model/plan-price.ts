export interface PlanPrice {
  readonly amount: number;
  readonly currency: string;
  readonly billingPeriod: 'MONTHLY' | 'YEARLY';
}
