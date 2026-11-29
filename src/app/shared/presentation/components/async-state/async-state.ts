import { Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { TranslatePipe } from '@ngx-translate/core';
import { apiErrorKey, toApiError } from '../../../infrastructure/api-error';

/** Loading, failure and empty feedback of a data section. */
@Component({
  selector: 'app-async-state',
  imports: [MatButtonModule, MatProgressSpinnerModule, TranslatePipe],
  templateUrl: './async-state.html',
  styleUrl: './async-state.css',
})
export class AsyncState {
  readonly loading = input(false);
  readonly error = input<Error | null | undefined>(null);
  readonly empty = input(false);
  readonly emptyKey = input('common.empty');
  readonly retryable = input(true);
  readonly retry = output<void>();
  protected readonly failure = computed(() => this.error() ? toApiError(this.error()) : null);
  protected readonly errorKey = apiErrorKey;
}
