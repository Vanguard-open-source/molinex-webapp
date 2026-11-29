import { Component, computed, inject, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { ReportingStore } from '../../../application/reporting.store';
import { isValidPeriod } from '../../../domain/model/report-period';

interface ReportTab {
  path: string;
  key: string;
}

const TABS: readonly ReportTab[] = [
  { path: '/reports/summary', key: 'reports.tabs.summary' },
  { path: '/reports/production', key: 'reports.tabs.production' },
  { path: '/reports/maintenance', key: 'reports.tabs.maintenance' },
  { path: '/reports/trends', key: 'reports.tabs.trends' },
];

/** Title, report navigation and the period shared by every report. */
@Component({
  selector: 'app-report-header',
  imports: [
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    RouterLink,
    RouterLinkActive,
    TranslatePipe,
  ],
  templateUrl: './report-header.html',
  styleUrl: './report-header.css',
})
export class ReportHeader {
  protected readonly store = inject(ReportingStore);
  readonly titleKey = input.required<string>();
  readonly descriptionKey = input.required<string>();
  readonly periodChange = output<void>();
  protected readonly tabs = TABS;
  protected readonly start = signal(this.store.period().start);
  protected readonly end = signal(this.store.period().end);
  protected readonly invalid = computed(
    () => !isValidPeriod({ start: this.start(), end: this.end() }),
  );

  protected apply(): void {
    if (this.invalid()) return;
    this.store.setPeriod({ start: this.start(), end: this.end() });
    this.periodChange.emit();
  }

  protected inputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
}
