import { HttpClient } from '@angular/common/http';
import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { IamStore } from '../../../../identity-access-management/application/iam.store';
import { environment } from '../../../../../environments/environment';
/** Navigation ACL while the team integrates the shared subscription coordinator. */
@Injectable({ providedIn: 'root' })
export class NavigationAccess {
  readonly #iam = inject(IamStore);
  readonly #http = inject(HttpClient);
  readonly #context = computed(() =>
    this.#iam.token() ? this.#iam.token() + ':' + (this.#iam.millId() ?? 'unselected') : null,
  );
  readonly #loaded = signal<{ context: string | null; features: ReadonlySet<string> } | null>(null);
  readonly features = computed(() =>
    this.#loaded()?.context === this.#context() ? (this.#loaded()?.features ?? null) : null,
  );
  constructor() {
    effect((onCleanup) => {
      const context = this.#context();
      this.#loaded.set(null);
      if (!context) return;
      const request = this.#http
        .get<{ active: boolean; features: { code: string; included: boolean }[] }>(
          environment.apiBaseUrl.replace(/\/$/, '') + '/subscription-access',
        )
        .subscribe({
          next: (access) => {
            if (context === this.#context())
              this.#loaded.set({
                context,
                features: new Set(
                  access.active === true
                    ? access.features.filter((f) => f.included === true).map((f) => f.code)
                    : [],
                ),
              });
          },
          error: () => {
            if (context === this.#context())
              this.#loaded.set({ context, features: new Set<string>() });
          },
        });
      onCleanup(() => request.unsubscribe());
    });
  }
}
