import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideRouter, Router } from '@angular/router';
import { provideTranslateService, TranslateService } from '@ngx-translate/core';
import { Subject } from 'rxjs';
import { IamStore } from '../../../application/iam.store';
import { AuthenticatedSession } from '../../../domain/model/authenticated-session';
import { SignIn } from './sign-in';

describe('Sign-in transition', () => {
  it('replaces the credentials form with progress feedback while the protected route activates', () => {
    const response = new Subject<AuthenticatedSession>();
    const store = {
      loading: signal(false),
      signIn: vi.fn(() => response),
      homeRoute: vi.fn(() => '/production'),
    };
    TestBed.configureTestingModule({
      imports: [SignIn],
      providers: [
        provideRouter([]),
        provideTranslateService({ lang: 'en' }),
        { provide: IamStore, useValue: store },
      ],
    });
    TestBed.inject(TranslateService).setTranslation('en', {
      iam: {
        eyebrow: 'Molinex account',
        'sign-in': 'Sign in',
        welcome: 'Welcome',
        email: 'Email address',
        password: 'Password',
        working: 'Please wait',
        'preparing-mill': 'Preparing your mill',
        'preparing-mill-description': 'Confirming access',
        errors: { email: 'Invalid email', required: 'Required' },
      },
      commercial: {
        navigation: 'Commercial navigation',
        'plans-title': 'Plans',
        'value-title': 'Why Molinex',
        request: 'Request information',
      },
    });
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockReturnValue(new Promise(() => undefined));
    const fixture = TestBed.createComponent(SignIn);
    const component = fixture.componentInstance as unknown as {
      form: FormGroup;
      submit: () => void;
    };
    component.form.setValue({ email: 'owner@molinex.test', password: 'demo-password' });
    component.submit();
    response.next({} as AuthenticatedSession);
    fixture.detectChanges();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/production');
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
    expect(fixture.nativeElement.querySelector('mat-progress-spinner')).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Preparing your mill');
  });
});
