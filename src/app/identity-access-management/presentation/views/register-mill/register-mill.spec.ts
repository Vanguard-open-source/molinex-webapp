import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { of, Subject } from 'rxjs';
import { IamStore } from '../../../application/iam.store';
import { PlanPurchaseStore } from '../../../../commercial-engagement/application/plan-purchase.store';
import { RegisterMill } from './register-mill';
describe('recoverable paid registration', () => {
  it('uses the restored purchase and sends one account request while registration is pending', () => {
    const response = new Subject<{ userId: number; millId: number }>();
    const register = vi.fn(() => response);
    const recovery = { id: 'demo-purchase', token: 'demo-capability' };
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: IamStore, useValue: { registerMillOwner: register } },
        {
          provide: PlanPurchaseStore,
          useValue: {
            recovery: () => recovery,
            refresh: () => of({ state: 'PAID', email: 'demo@example.test' }),
          },
        },
      ],
    });
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const component = TestBed.runInInjectionContext(() => new RegisterMill()) as unknown as {
      form: FormGroup;
      submit: () => void;
    };
    component.form.patchValue({
      fullName: 'Demo Owner',
      password: 'demo-only',
      millName: 'Demo Mill',
      companyName: 'Demo Company',
    });
    component.submit();
    component.submit();
    expect(register).toHaveBeenCalledTimes(1);
    expect(register.mock.calls[0]).toEqual([
      {
        purchaseId: recovery.id,
        purchaseToken: recovery.token,
        email: 'demo@example.test',
        fullName: 'Demo Owner',
        password: 'demo-only',
        millName: 'Demo Mill',
        companyName: 'Demo Company',
      },
    ]);
    expect(router.navigate).not.toHaveBeenCalled();
    response.next({ userId: 1, millId: 2 });
    expect(router.navigate).toHaveBeenCalledWith(['/iam/sign-in'], {
      queryParams: { registered: true },
    });
  });
});
