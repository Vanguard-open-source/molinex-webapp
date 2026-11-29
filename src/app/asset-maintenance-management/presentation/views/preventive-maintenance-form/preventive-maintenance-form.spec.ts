import { setupAssetForm } from '../testing/asset-form-test-bed';
import { PreventiveMaintenanceForm } from './preventive-maintenance-form';

class TestForm extends PreventiveMaintenanceForm {
  readonly fields = this.form;
  send() {
    this.submit();
  }
}
const input = {
  machineId: 7,
  performedAt: '2026-11-28T10:30',
  responsibleDisplayName: 'T'.repeat(150),
  description: 'D'.repeat(2000),
};

describe('Preventive maintenance backend constraints', () => {
  it('submits the backend limits with the signed-in principal and waits for confirmation', () => {
    const { form, store, navigate } = setupAssetForm(() => new TestForm());
    form.fields.setValue(input);
    form.send();
    const [record, success] = store.addMaintenanceRecord.mock.calls[0];
    expect(record.type).toBe('PREVENTIVE');
    expect(record.description.value).toHaveLength(2000);
    expect(record.responsible.principalId).toBe(4);
    expect(record.correctiveDetails).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
    success?.();
    expect(navigate).toHaveBeenCalledWith(['/assets/maintenance']);
  });
  it('rejects a machine that is absent from the available machinery', () => {
    const { form, store } = setupAssetForm(() => new TestForm());
    form.fields.setValue({ ...input, machineId: 99 });
    form.send();
    expect(form.fields.controls.machineId.hasError('unknownMachine')).toBe(true);
    expect(store.addMaintenanceRecord).not.toHaveBeenCalled();
  });
  it.each(['description', 'responsibleDisplayName'] as const)('rejects blank %s', (field) => {
    const { form, store } = setupAssetForm(() => new TestForm());
    form.fields.setValue({ ...input, [field]: '   ' });
    form.send();
    expect(store.addMaintenanceRecord).not.toHaveBeenCalled();
  });
  it('rejects oversized input and an invalid date', () => {
    const { form, store } = setupAssetForm(() => new TestForm());
    form.fields.setValue({
      ...input,
      description: 'D'.repeat(2001),
      responsibleDisplayName: 'T'.repeat(151),
      performedAt: 'invalid',
    });
    form.send();
    expect(form.fields.invalid).toBe(true);
    expect(store.addMaintenanceRecord).not.toHaveBeenCalled();
  });
  it('redirects an expired session without inventing a responsible principal', () => {
    const { form, store, principal, navigate } = setupAssetForm(() => new TestForm());
    principal.set(null);
    form.fields.setValue(input);
    form.send();
    expect(store.addMaintenanceRecord).not.toHaveBeenCalled();
    expect(navigate).toHaveBeenCalledWith(['/iam/sign-in']);
  });
});
