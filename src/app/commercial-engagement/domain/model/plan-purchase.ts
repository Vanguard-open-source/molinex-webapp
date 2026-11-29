export interface PlanPurchase {
  readonly id: string;
  readonly email: string;
  readonly planCode: string;
  readonly state: 'PENDING_PAYMENT' | 'PAID' | 'REGISTERED' | 'EXPIRED';
}
export interface PurchaseRecovery {
  readonly id: string;
  readonly token: string;
}
