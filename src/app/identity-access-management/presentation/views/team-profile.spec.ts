import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormGroup, FormGroupDirective } from '@angular/forms';
import { provideTranslateService } from '@ngx-translate/core';
import { IamStore } from '../../application/iam.store';
import { SessionStorage } from '../../infrastructure/session-storage';
import { User } from '../../domain/model/user.entity';
import { iamUrl } from '../../infrastructure/iam-contracts';
import { Profile } from './profile/profile';
import { UserList } from './user-list/user-list';

describe('Team and profile views', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en' }),
      ],
    });
    TestBed.inject(SessionStorage).write({
      token: 'scoped',
      user: new User(1, 'owner@example.test', '', ['administrator']),
      millId: 7,
    });
  });
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    sessionStorage.clear();
  });
  it('preserves a profile edit after rejection and publishes the confirmed name on success', () => {
    const fixture = TestBed.createComponent(Profile);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    const user = {
      id: 1,
      email: 'owner@example.test',
      fullName: 'Owner',
      role: 'ADMINISTRATOR',
      status: 'ACTIVE',
      millId: 7,
    };
    http.expectOne(iamUrl('/users/me')).flush(user);
    fixture.detectChanges();
    const component = fixture.componentInstance as unknown as { form: FormGroup; save(): void };
    component.form.setValue({ fullName: 'Antony' });
    component.save();
    http
      .expectOne(iamUrl('/users/me'))
      .flush({ detail: 'Rejected' }, { status: 409, statusText: 'Conflict' });
    fixture.detectChanges();
    expect(component.form.value.fullName).toBe('Antony');
    expect(fixture.nativeElement.querySelector('app-async-state [role="alert"]')).not.toBeNull();
    expect(TestBed.inject(IamStore).currentUser()?.displayName).toBe('Owner');
    component.save();
    http.expectOne(iamUrl('/users/me')).flush({ ...user, fullName: 'Antony' });
    expect(TestBed.inject(IamStore).currentUser()?.displayName).toBe('Antony');
  });
  it('registers staff with the administrator token and keeps the administrator signed in', () => {
    const fixture = TestBed.createComponent(UserList);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(iamUrl('/users')).flush([]);
    const component = fixture.componentInstance as unknown as {
      registerForm: FormGroup;
      register(view: FormGroupDirective): void;
    };
    component.registerForm.setValue({
      fullName: 'Staff',
      email: 'staff@example.test',
      password: 'example',
      role: 'operator',
    });
    component.register({ resetForm: () => undefined } as unknown as FormGroupDirective);
    const request = http.expectOne(iamUrl('/users'));
    expect(request.request.headers.get('Authorization')).toBe('Bearer scoped');
    expect(request.request.body.role).toBe('OPERATOR');
    request.flush({
      id: 2,
      email: 'staff@example.test',
      fullName: 'Staff',
      role: 'OPERATOR',
      status: 'ACTIVE',
      millId: 7,
    });
    http.expectOne(iamUrl('/users')).flush([]);
    expect(TestBed.inject(IamStore).currentUser()?.id).toBe(1);
    expect(TestBed.inject(IamStore).token()).toBe('scoped');
  });
});
