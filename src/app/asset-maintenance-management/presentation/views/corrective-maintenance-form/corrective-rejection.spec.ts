import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { AssetMaintenanceStore } from '../../../application/asset-maintenance.store';
import { assetUrl, setupAssetHttpView } from '../testing/asset-http-view';
import { CorrectiveMaintenanceForm } from './corrective-maintenance-form';

describe('Corrective maintenance API rejection', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('preserves the complete draft and anomaly reference without navigating or retrying', () => {
    const { fixture, http, navigate } = setupAssetHttpView(CorrectiveMaintenanceForm, {
      machineId: '7',
      anomalyId: '2',
    });
    const view = fixture.componentInstance as unknown as { form: FormGroup; submit(): void };
    view.form.patchValue({
      failure: 'High temperature',
      cause: '',
      actionTaken: 'Inspect cooling',
      performedAt: '2026-11-28T10:00',
      downtimeMinutes: null,
    });
    const draft = view.form.getRawValue();
    view.submit();
    const request = http.expectOne(assetUrl('/maintenance-records'));
    expect(request.request.body.machineId).toBe(7);
    expect(request.request.body.anomalyId).toBe(2);
    expect(request.request.body.cause).toBeNull();
    expect(request.request.body.downtimeMinutes).toBeNull();
    request.flush(
      { detail: 'Anomaly is not available in this mill' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect(view.form.getRawValue()).toEqual(draft);
    expect(navigate).not.toHaveBeenCalled();
    expect(TestBed.inject(AssetMaintenanceStore).failed('create-maintenance')?.status).toBe(409);
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
    http.expectNone(assetUrl('/maintenance-records'));
  });
});
