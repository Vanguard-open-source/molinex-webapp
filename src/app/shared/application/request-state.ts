import { computed, signal } from '@angular/core';
import { defer, finalize, Observable, tap } from 'rxjs';
import { ApiError, toApiError } from '../infrastructure/api-error';

/** Loading and failure state shared by the application stores. */
export class RequestState<TOperation extends string> {
  readonly #pending = signal(0);
  readonly #failure = signal<{ operation: TOperation; error: ApiError } | null>(null);
  readonly loading = computed(() => this.#pending() > 0);
  readonly failure = this.#failure.asReadonly();

  start(): void {
    this.#pending.update((count) => count + 1);
    this.#failure.set(null);
  }

  succeed(): void {
    this.#pending.update((count) => Math.max(0, count - 1));
  }

  fail(operation: TOperation, error: unknown): void {
    this.#failure.set({ operation, error: toApiError(error) });
    this.succeed();
  }

  clearFailure(): void {
    this.#failure.set(null);
  }

  failed(...operations: TOperation[]): ApiError | null {
    const failure = this.#failure();
    return failure && operations.includes(failure.operation) ? failure.error : null;
  }

  /**
   * Wraps a command so the caller can react to its result. It is sent once per subscription and is
   * never retried, because the API does not treat writes as idempotent.
   */
  track<T>(
    operation: TOperation,
    source: Observable<T>,
    apply?: (value: T) => void,
  ): Observable<T> {
    return defer(() => {
      this.start();
      return source.pipe(
        tap({
          next: (value) => {
            apply?.(value);
          },
          error: (error: unknown) => this.#failure.set({ operation, error: toApiError(error) }),
        }),
        finalize(() => this.succeed()),
      );
    });
  }

  /** Runs a query whose failure is only reported through this state. */
  run<T>(operation: TOperation, source: Observable<T>, apply: (value: T) => void): void {
    this.track(operation, source, apply).subscribe({ error: () => undefined });
  }
}
