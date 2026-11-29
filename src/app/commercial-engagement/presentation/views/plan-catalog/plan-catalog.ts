import { IamStore } from '../../../../identity-access-management/application/iam.store';
import { CurrencyPipe } from '@angular/common';
import { rxResource, toSignal } from '@angular/core/rxjs-interop';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { CommercialApi } from '../../../infrastructure/commercial-api';
import { CommercialStore } from '../../../application/commercial.store';
@Component({
  selector: 'app-plan-catalog',
  imports: [CurrencyPipe, RouterLink, MatButtonModule, MatCardModule, TranslatePipe],
  templateUrl: './plan-catalog.html',
  styleUrl: './plan-catalog.css',
})
export class PlanCatalog {
  protected readonly iam = inject(IamStore);
  protected readonly store = inject(CommercialStore);
  readonly #api = inject(CommercialApi);
  readonly #translate = inject(TranslateService);
  readonly #language = toSignal(this.#translate.onLangChange);
  protected readonly catalog = rxResource({
    params: () => this.#language()?.lang ?? this.#translate.getCurrentLang() ?? 'es',
    stream: ({ params }) => this.#api.getPlans(params),
  });
  protected readonly features = this.store.plans()[2].features;
}
