import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { assetUrl, setupAssetHttpView } from '../testing/asset-http-view';
import { PreventiveMaintenanceForm } from './preventive-maintenance-form';

describe('Authenticated preventive maintenance submission', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('sends the current principal through the form, store and assembler and waits for confirmation', () => {
    const { fixture, http, principal, navigate } = setupAssetHttpView(PreventiveMaintenanceForm);
    const view = fixture.componentInstance as unknown as { form: FormGroup; submit(): void };
    view.form.patchValue({
      machineId: 7,
      performedAt: '2026-11-28T10:00',
      description: 'Inspect belts',
      responsibleDisplayName: 'Shift technician',
    });
    principal.setPrincipal({ id: 9, displayName: 'Signed-in technician' });
    view.submit();
    const request = http.expectOne(assetUrl('/maintenance-records'));
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toMatchObject({
      type: 'PREVENTIVE',
      machineId: 7,
      responsiblePrincipalId: 9,
      responsibleDisplayName: 'Shift technician',
      description: 'Inspect belts',
      anomalyId: null,
      failure: null,
      cause: null,
      actionTaken: null,
      downtimeMinutes: null,
    });
    expect(navigate).not.toHaveBeenCalled();
    request.flush({ ...request.request.body, id: 12 });
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/assets/maintenance']);
  });
});
