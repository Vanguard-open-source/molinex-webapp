import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { apiUrl } from '../../shared/infrastructure/api-url';
import { PlanPurchase, PurchaseRecovery } from '../domain/model/plan-purchase';
@Injectable({ providedIn: 'root' })
export class PlanPurchaseApi {
  readonly #http = inject(HttpClient);
  private headers(key: PurchaseRecovery) {
    return { 'X-Purchase-Token': key.token };
  }
  start(key: PurchaseRecovery, email: string, planCode: string) {
    return this.#http.post<PlanPurchase>(
      apiUrl('/purchases'),
      { id: key.id, email, planCode },
      { headers: this.headers(key) },
    );
  }
  get(key: PurchaseRecovery) {
    return this.#http.get<PlanPurchase>(apiUrl(`/purchases/${key.id}`), {
      headers: this.headers(key),
    });
  }
  cancel(key: PurchaseRecovery) {
    return this.#http.post<PlanPurchase>(
      apiUrl(`/purchases/${key.id}/cancel`),
      {},
      { headers: this.headers(key) },
    );
  }
  checkout(key: PurchaseRecovery) {
    return this.#http.post<{ url: string }>(
      apiUrl(`/purchases/${key.id}/checkout`),
      {},
      { headers: this.headers(key) },
    );
  }
}
