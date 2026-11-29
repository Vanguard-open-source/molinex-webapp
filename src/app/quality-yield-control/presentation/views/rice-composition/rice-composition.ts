import { Component, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { rxResource } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { QualityControlStore } from '../../../application/quality-control.store';
import { QualityControlApi } from '../../../infrastructure/quality-control-api';
import { reasonKey } from '../../utils/indicator-labels';

@Component({
  imports: [DatePipe, DecimalPipe, MatButtonModule, MatFormFieldModule, MatSelectModule, RouterLink, TranslatePipe],
  selector: 'app-rice-composition',
  styleUrl: '../quality-insights.css',
  templateUrl: './rice-composition.html',
})
export class RiceCompositionView {
  readonly #api = inject(QualityControlApi);
  protected readonly store = inject(QualityControlStore);
  protected readonly batchId = signal<number | null>(null);
  protected readonly reasonKey = reasonKey;
  protected readonly batches = rxResource({
    stream: () => this.#api.getProductionBatchReferences(),
    defaultValue: [],
  });
  protected readonly composition = rxResource({
    params: () => this.batchId() ?? undefined,
    stream: ({ params }) => this.#api.getRiceComposition(params),
  });

  constructor() {
    this.store.loadProductionRecords();
  }

  protected retry(): void {
    if (this.batches.error()) this.batches.reload();
    if (this.composition.error()) this.composition.reload();
  }
}
