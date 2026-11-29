import { inject, Injectable, signal } from '@angular/core';
import { tap } from 'rxjs';
import { PlanPurchaseApi } from '../infrastructure/plan-purchase-api';
import { PlanPurchase, PurchaseRecovery } from '../domain/model/plan-purchase';
const STORAGE = 'molinex-private-purchase-v1';
@Injectable({ providedIn: 'root' })
export class PlanPurchaseStore {
  readonly #api = inject(PlanPurchaseApi);
  readonly purchase = signal<PlanPurchase | null>(null);
  readonly recovery = signal<PurchaseRecovery | null>(this.read());
  private read(): PurchaseRecovery | null {
    try {
      return this.validate(JSON.parse(localStorage.getItem(STORAGE) ?? 'null'));
    } catch {
      return null;
    }
  }
  private validate(value: unknown): PurchaseRecovery | null {
    if (!value || typeof value !== 'object') return null;
    const v = value as Record<string, unknown>;
    return typeof v['id'] === 'string' &&
      /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(v['id']) &&
      typeof v['token'] === 'string' &&
      /^[A-Za-z0-9_-]{43,128}$/.test(v['token'])
      ? { id: v['id'], token: v['token'] }
      : null;
  }
  restore(text: string): boolean {
    try {
      const key = this.validate(JSON.parse(text));
      if (!key) return false;
      localStorage.setItem(STORAGE, JSON.stringify(key));
      this.recovery.set(key);
      this.purchase.set(null);
      return true;
    } catch {
      return false;
    }
  }
  private key(): PurchaseRecovery {
    const existing = this.recovery();
    if (existing) return existing;
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    const token = btoa(String.fromCharCode(...bytes))
      .replaceAll('+', '-')
      .replaceAll('/', '_')
      .replaceAll('=', '');
    const key = { id: crypto.randomUUID(), token };
    localStorage.setItem(STORAGE, JSON.stringify(key));
    this.recovery.set(key);
    return key;
  }
  start(email: string, plan: string) {
    return this.#api.start(this.key(), email, plan).pipe(tap((p) => this.purchase.set(p)));
  }
  refresh() {
    const key = this.recovery();
    if (!key) throw new Error('Missing purchase');
    return this.#api.get(key).pipe(tap((p) => this.purchase.set(p)));
  }
  cancel() {
    const key = this.recovery();
    if (!key) throw new Error('Missing purchase');
    return this.#api.cancel(key).pipe(tap((p) => this.purchase.set(p)));
  }
  checkout() {
    const key = this.recovery();
    if (!key) throw new Error('Missing purchase');
    return this.#api.checkout(key);
  }
  forgetCompleted() {
    if (this.purchase()?.state !== 'REGISTERED' && this.purchase()?.state !== 'EXPIRED') return;
    localStorage.removeItem(STORAGE);
    this.recovery.set(null);
    this.purchase.set(null);
  }
}
