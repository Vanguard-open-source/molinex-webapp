import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { assetUrl, setupAssetHttpView } from '../testing/asset-http-view';
import { MachineForm } from './machine-form';

describe('Machine registration while requests are pending', () => {
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('sends one request for rapid submissions and permits a deliberate retry after rejection', () => {
    const { fixture, http, navigate } = setupAssetHttpView(MachineForm);
    navigate.mockReturnValue(new Promise<boolean>(() => undefined));
    const form = (fixture.componentInstance as unknown as { form: FormGroup }).form;
    form.setValue({
      code: 'NEW-7',
      name: 'Husker',
      model: 'HX',
      status: 'OPERATIONAL',
      statusChangedAt: '2026-11-28T10:00',
    });
    const submit = () =>
      fixture.nativeElement
        .querySelector('form')
        .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    submit();
    submit();
    const pending = http.match((r) => r.url === assetUrl('/machines') && r.method === 'POST');
    expect(pending).toHaveLength(1);
    expect(navigate).not.toHaveBeenCalled();
    pending[0].flush({ detail: 'Unavailable' }, { status: 503, statusText: 'Unavailable' });
    expect(form.value.code).toBe('NEW-7');
    submit();
    submit();
    const retry = http.match((r) => r.url === assetUrl('/machines') && r.method === 'POST');
    expect(retry).toHaveLength(1);
    retry[0].flush({ ...retry[0].request.body, id: 8 });
    expect(navigate).toHaveBeenCalledExactlyOnceWith(['/assets/machinery']);
    submit();
    http.expectNone((r) => r.url === assetUrl('/machines') && r.method === 'POST');
  });
});
