import { computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { defer, finalize, Observable, Subscription, take, tap, throwError } from 'rxjs';
import { ApiError, toApiError } from '../../shared/infrastructure/api-error';

/** Internal coordination for intelligence requests until the team consolidates Shared. */
export class IntelligenceRequestState<TOperation extends string> {
  readonly #destroyRef = inject(DestroyRef);
  readonly #pending = signal<ReadonlySet<TOperation>>(new Set());
  readonly #errors = signal<ReadonlyMap<TOperation, ApiError>>(new Map());
  readonly #queries = new Map<TOperation, Subscription>();
  readonly loading = computed(() => this.#pending().size > 0);
  failed(...operations: TOperation[]): ApiError | null {
    for (const operation of operations) {
      const error = this.#errors().get(operation);
      if (error) return error;
    }
    return null;
  }
  track<T>(
    operation: TOperation,
    source: Observable<T>,
    apply?: (value: T) => void,
  ): Observable<T> {
    return defer(() => {
      if (this.#pending().has(operation))
        return throwError(() => new ApiError('Operation already pending', 409));
      this.#pending.update((pending) => new Set(pending).add(operation));
      this.#errors.update((errors) => {
        const next = new Map(errors);
        next.delete(operation);
        return next;
      });
      return source.pipe(
        take(1),
        takeUntilDestroyed(this.#destroyRef),
        tap({
          next: (value) => apply?.(value),
          error: (error: unknown) =>
            this.#errors.update((errors) => new Map(errors).set(operation, toApiError(error))),
        }),
        finalize(() =>
          this.#pending.update((pending) => {
            const next = new Set(pending);
            next.delete(operation);
            return next;
          }),
        ),
      );
    });
  }
  run<T>(operation: TOperation, source: Observable<T>, apply: (value: T) => void): void {
    this.#queries.get(operation)?.unsubscribe();
    const subscription = this.track(operation, source, apply).subscribe({ error: () => undefined });
    if (subscription.closed) this.#queries.delete(operation);
    else this.#queries.set(operation, subscription);
  }
}
