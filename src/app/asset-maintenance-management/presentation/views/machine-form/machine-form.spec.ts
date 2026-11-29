import { setupAssetForm } from '../testing/asset-form-test-bed';
import { MachineForm } from './machine-form';

class TestForm extends MachineForm {
  readonly fields = this.form;
  send() {
    this.submit();
  }
}

const input = {
  code: 'M'.repeat(50),
  name: 'N'.repeat(120),
  model: 'X'.repeat(120),
  status: 'OPERATIONAL' as const,
  statusChangedAt: '2026-11-28T10:30',
};

describe('Machine registration backend constraints', () => {
  it('accepts the backend maximum lengths and waits for confirmed creation before navigating', () => {
    const { form, store, navigate } = setupAssetForm(() => new TestForm());
    form.fields.setValue(input);
    form.send();
    expect(store.addMachine).toHaveBeenCalledTimes(1);
    expect(store.addMachine.mock.calls[0][0].code.value).toHaveLength(50);
    expect(navigate).not.toHaveBeenCalled();
    store.addMachine.mock.calls[0][1]?.();
    expect(navigate).toHaveBeenCalledWith(['/assets/machinery']);
  });
  it.each(['code', 'name', 'model'] as const)(
    'rejects blank %s without sending a request',
    (field) => {
      const { form, store } = setupAssetForm(() => new TestForm());
      form.fields.setValue({ ...input, [field]: '   ' });
      form.send();
      expect(store.addMachine).not.toHaveBeenCalled();
      expect(form.fields.controls[field].invalid).toBe(true);
    },
  );
  it('rejects oversized names and invalid dates', () => {
    const { form, store } = setupAssetForm(() => new TestForm());
    form.fields.setValue({ ...input, name: 'N'.repeat(121), statusChangedAt: 'invalid' });
    form.send();
    expect(store.addMachine).not.toHaveBeenCalled();
    expect(form.fields.controls.name.invalid).toBe(true);
    expect(form.fields.controls.statusChangedAt.invalid).toBe(true);
  });
  it('rejects an already registered machine code', () => {
    const { form, store } = setupAssetForm(() => new TestForm());
    store.codeExists.mockReturnValue(true);
    form.fields.setValue(input);
    form.send();
    expect(form.fields.controls.code.hasError('duplicate')).toBe(true);
    expect(store.addMachine).not.toHaveBeenCalled();
  });
});
