import { Injectable, signal } from '@angular/core';

export interface SessionPrincipal {
  readonly id: number;
  readonly displayName: string;
}

/** Technical session coordination; no IAM domain entity is shared with another context. */
@Injectable({ providedIn: 'root' })
export class SessionCoordinator {
  readonly #revision = signal(0);
  readonly revision = this.#revision.asReadonly();
  readonly #principal = signal<SessionPrincipal | null>(null);
  readonly principal = this.#principal.asReadonly();
  setPrincipal(principal: SessionPrincipal | null): void {
    if (this.#principal()?.id !== principal?.id) this.#revision.update((value) => value + 1);
    this.#principal.set(principal);
  }
}
