import { Component, inject } from '@angular/core';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { LocalDatePipe } from '../../../../shared/presentation/pipes/local-date.pipe';
import { CommercialApi } from '../../../infrastructure/commercial-api';

@Component({
  imports: [AsyncState, LocalDatePipe, TranslatePipe],
  templateUrl: './subscription-overview.html',
})
export class SubscriptionOverview {
  readonly #api = inject(CommercialApi);
  readonly #translate = inject(TranslateService);
  readonly #language = toSignal(this.#translate.onLangChange);
  protected readonly subscription = rxResource({
    params: () => this.#language()?.lang ?? this.#translate.getCurrentLang() ?? 'es',
    stream: ({ params }) => this.#api.getCurrentSubscription(params),
  });
}
