import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormGroup } from '@angular/forms';
import { provideTranslateService } from '@ngx-translate/core';
import { IamStore } from '../../../application/iam.store';
import { Mill } from '../../../domain/model/mill.entity';
import { User } from '../../../domain/model/user.entity';
import { iamUrl } from '../../../infrastructure/iam-contracts';
import { MillSessionNavigation } from '../../../infrastructure/mill-session-navigation';
import { SessionStorage } from '../../../infrastructure/session-storage';
import { MillList } from './mill-list';

describe('Canceled mill selection', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    sessionStorage.clear();
  });
  it('cancels an in-flight token request and retains the active context and saved token', () => {
    sessionStorage.clear();
    const restartAt = vi.fn();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideTranslateService({ lang: 'en' }),
        { provide: MillSessionNavigation, useValue: { restartAt } },
      ],
    });
    const storage = TestBed.inject(SessionStorage);
    storage.write({
      token: 'old-context',
      user: new User(1, 'owner@example.test', '', ['administrator']),
      millId: 7,
    });
    const fixture = TestBed.createComponent(MillList);
    fixture.detectChanges();
    const http = TestBed.inject(HttpTestingController);
    http.expectOne(iamUrl('/mills')).flush([]);
    const view = fixture.componentInstance as unknown as {
      choose(mill: Mill): void;
      switchMill(): void;
      cancelSelection(): void;
      passwordForm: FormGroup;
      selected(): Mill | null;
      switching(): boolean;
    };
    view.choose(new Mill(8, 'South', 'Molinex', 'technician', 'ACTIVE'));
    view.passwordForm.setValue({ password: 'example' });
    view.switchMill();
    const pending = http.expectOne(iamUrl('/tokens'));
    expect(pending.request.body.millId).toBe(8);
    view.cancelSelection();
    expect(pending.cancelled).toBe(true);
    expect(view.selected()).toBeNull();
    expect(view.switching()).toBe(false);
    expect(view.passwordForm.value.password).toBe('');
    expect(storage.read()?.token).toBe('old-context');
    expect(storage.read()?.millId).toBe(7);
    expect(TestBed.inject(IamStore).millId()).toBe(7);
    expect(restartAt).not.toHaveBeenCalled();
    view.switchMill();
    http.expectNone(iamUrl('/tokens'));
  });
});
