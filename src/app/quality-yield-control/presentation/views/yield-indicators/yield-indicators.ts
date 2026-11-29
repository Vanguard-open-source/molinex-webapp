import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { QualityControlStore } from '../../../application/quality-control.store';
import { QualityControlApi } from '../../../infrastructure/quality-control-api';
import { MatInputModule } from '@angular/material/input';
import { YieldIndicatorQuery } from '../../../domain/model/yield-indicator';
import { reasonKey } from '../../utils/indicator-labels';

@Component({
  imports: [DatePipe, DecimalPipe, MatButtonModule, MatFormFieldModule, MatInputModule, MatSelectModule, RouterLink, TranslatePipe],
  selector: 'app-yield-indicators',
  styleUrl: '../quality-insights.css',
  templateUrl: './yield-indicators.html',
})
export class YieldIndicators {
  readonly #api = inject(QualityControlApi);
  readonly #query = signal<YieldIndicatorQuery>({ from: null, to: null, productionRecordId: null });
  protected readonly store = inject(QualityControlStore);
  protected readonly productionRecordId = signal<number | null>(null);
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly invalidPeriod = computed(() => !!this.from() && !!this.to() && this.from() > this.to());
  protected readonly reasonKey = reasonKey;
  protected readonly indicators = rxResource({
    params: () => this.#query(),
    stream: ({ params }) => this.#api.getYieldIndicators(params),
  });

  constructor() {
    this.store.loadProductionRecords();
  }

  protected apply(): void {
    if (this.invalidPeriod()) return;
    const from = this.from();
    const to = this.to();
    this.#query.set({
      from: from ? new Date(from + 'T00:00:00').toISOString() : null,
      to: to ? new Date(to + 'T23:59:59.999').toISOString() : null,
      productionRecordId: this.productionRecordId(),
    });
  }
}
