import { setupAssetForm } from '../testing/asset-form-test-bed';
import { CorrectiveMaintenanceForm } from './corrective-maintenance-form';

class TestForm extends CorrectiveMaintenanceForm {
  readonly fields = this.form;
  send() {
    this.submit();
  }
}
const input = {
  machineId: 7,
  performedAt: '2026-11-28T10:30',
  responsibleDisplayName: 'Technician',
  failure: 'Vibration',
  cause: '',
  actionTaken: 'Replace bearing',
  downtimeMinutes: null,
  anomalyId: null,
};

describe('Corrective maintenance real API form', () => {
  it('keeps optional values unknown and navigates only after confirmed registration', () => {
    const { form, store, navigate } = setupAssetForm(() => new TestForm());
    form.fields.setValue(input);
    form.send();
    const [record, success] = store.addMaintenanceRecord.mock.calls[0];
    expect(record.type).toBe('CORRECTIVE');
    expect(record.correctiveDetails?.cause).toBeNull();
    expect(record.correctiveDetails?.downtimeMinutes).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
    success?.();
    expect(navigate).toHaveBeenCalledWith(['/assets/maintenance'], {
      queryParams: { machineId: 7 },
    });
  });
  it('uses valid recommendation machine and anomaly query references', () => {
    const { form } = setupAssetForm(() => new TestForm(), { machineId: '7', anomalyId: '14' });
    expect(form.fields.controls.machineId.value).toBe(7);
    expect(form.fields.controls.anomalyId.value).toBe(14);
  });
  it.each(['0', '-1', '1.5', 'invalid'])('ignores invalid recommendation identifiers', (value) => {
    const { form } = setupAssetForm(() => new TestForm(), { machineId: value, anomalyId: value });
    expect(form.fields.controls.machineId.value).toBe(0);
    expect(form.fields.controls.anomalyId.value).toBeNull();
  });
  it.each([-1, 1.5])(
    'rejects unsupported downtime without throwing during submission',
    (downtimeMinutes) => {
      const { form, store } = setupAssetForm(() => new TestForm());
      form.fields.setValue({ ...input, downtimeMinutes });
      expect(() => form.send()).not.toThrow();
      expect(store.addMaintenanceRecord).not.toHaveBeenCalled();
    },
  );
  it('accepts 2000-character failure and action with optional cause', () => {
    const { form, store } = setupAssetForm(() => new TestForm());
    form.fields.setValue({ ...input, failure: 'F'.repeat(2000), actionTaken: 'A'.repeat(2000) });
    form.send();
    expect(store.addMaintenanceRecord).toHaveBeenCalledTimes(1);
  });
  it('rejects an absent machine while preserving the entered fields', () => {
    const { form, store } = setupAssetForm(() => new TestForm());
    form.fields.setValue({ ...input, machineId: 99 });
    form.send();
    expect(store.addMaintenanceRecord).not.toHaveBeenCalled();
    expect(form.fields.controls.machineId.hasError('unknownMachine')).toBe(true);
    expect(form.fields.controls.actionTaken.value).toBe(input.actionTaken);
  });
});
