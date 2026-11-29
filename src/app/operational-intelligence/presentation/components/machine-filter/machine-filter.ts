import { Component, inject, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe } from '@ngx-translate/core';
import { OperationalIntelligenceStore } from '../../../application/operational-intelligence.store';

@Component({
  selector: 'app-machine-filter',
  imports: [MatFormFieldModule, MatSelectModule, TranslatePipe],
  template: `
    @if (store.machines().length) {
      <mat-form-field appearance="outline" subscriptSizing="dynamic">
        <mat-label>{{ 'intelligence.machine' | translate }}</mat-label>
        <mat-select [value]="selected()" (valueChange)="selectedChange.emit($event)">
          <mat-option [value]="null">{{ 'intelligence.all-machines' | translate }}</mat-option>
          @for (machine of store.machines(); track machine.id) {
            <mat-option [value]="machine.id">{{ machine.code }} · {{ machine.name }}</mat-option>
          }
        </mat-select>
      </mat-form-field>
    }
  `,
})
export class MachineFilter {
  protected readonly store = inject(OperationalIntelligenceStore);
  readonly selected = input<number | null>(null);
  readonly selectedChange = output<number | null>();
}
