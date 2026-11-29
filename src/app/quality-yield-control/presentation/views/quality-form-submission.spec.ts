import '@angular/compiler';
import { HttpErrorResponse } from '@angular/common/http';
import { Injector, runInInjectionContext } from '@angular/core';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, convertToParamMap, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { vi } from 'vitest';
import { QualityControlStore } from '../../application/quality-control.store';
import { ProductionRecordReference } from '../../domain/model/production-record-reference';
import { QualityAssessment } from '../../domain/model/quality-assessment.entity';
import { WasteRecord } from '../../domain/model/waste-record.entity';
import { QualityControlApi } from '../../infrastructure/quality-control-api';
import { QualityAssessmentForm } from './quality-assessment-form/quality-assessment-form';

import { WasteRecordForm } from './waste-record-form/waste-record-form';

class TestWasteForm extends WasteRecordForm {
  readonly fields = this.form;

  send(): void {
    this.submit();
  }
}

class TestAssessmentForm extends QualityAssessmentForm {
  readonly fields = this.form;

  send(): void {
    this.submit();
  }
}

const productionRecord: ProductionRecordReference = {
  id: 8,
  batchId: 7,
  processName: 'Milling',
  processedWeightValue: 100,
  processedWeightUnit: 'KILOGRAM',
  startedAt: new Date('2026-11-20T09:00:00Z'),
};

function setup<T>(createForm: () => T, api: Partial<QualityControlApi>) {
  const navigate = vi.fn().mockResolvedValue(true);
  const injector = Injector.create({
    providers: [
      {
        provide: QualityControlApi,
        useValue: { getProductionRecordReferences: () => of([productionRecord]), ...api },
      },
      { provide: QualityControlStore, useFactory: () => new QualityControlStore() },
      { provide: FormBuilder, useValue: new FormBuilder() },
      { provide: ActivatedRoute, useValue: { snapshot: { queryParamMap: convertToParamMap({}) } } },
      { provide: Router, useValue: { navigate } },
    ],
  });
  return {
    form: runInInjectionContext(injector, createForm),
    store: injector.get(QualityControlStore),
    navigate,
  };
}

describe('quality assessment submission', () => {
  it('keeps the edited fields and stays on the form after a validation rejection', () => {
    const response = new Subject<QualityAssessment>();
    const createQualityAssessment = vi.fn(() => response);
    const { form, store, navigate } = setup(() => new TestAssessmentForm(), {
      createQualityAssessment,
    });
    const input = {
      productionRecordId: 8,
      wholeGrainPercentage: 72.5,
      brokenGrainPercentage: 14.25,
      yieldPercentage: 66.75,
      assessedAt: '2026-11-20T10:30',
    };
    form.fields.setValue(input);

    form.send();
    response.error(new HttpErrorResponse({ status: 422, statusText: 'Unprocessable Content' }));

    expect(createQualityAssessment).toHaveBeenCalledTimes(1);
    expect(store.failed('create-assessment')).toBe(true);
    expect(store.loading()).toBe(false);
    expect(store.assessments()).toEqual([]);
    expect(form.fields.getRawValue()).toEqual(input);
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe('waste registration', () => {
  it('posts once during a rapid resubmission and while navigation completes', () => {
    const response = new Subject<WasteRecord>();
    const createWasteRecord = vi.fn((_record: WasteRecord) => response);
    const { form, store, navigate } = setup(() => new TestWasteForm(), { createWasteRecord });
    form.fields.setValue({
      productionRecordId: 8,
      quantityValue: 4.5,
      quantityUnit: 'KILOGRAM',
      recordedAt: '2026-11-20T10:30',
    });

    form.send();
    form.send();
    expect(createWasteRecord).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();

    const [created] = createWasteRecord.mock.calls[0];
    created.id = 77;
    response.next(created);
    response.complete();
    form.send();

    expect(createWasteRecord).toHaveBeenCalledTimes(1);
    expect(store.wasteRecords().map((record) => record.id)).toEqual([77]);
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/quality/waste']);
  });
});
