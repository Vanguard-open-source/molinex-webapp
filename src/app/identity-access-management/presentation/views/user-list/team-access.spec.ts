import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, RouterStateSnapshot } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { TeamStore } from '../../../application/team.store';
import { User } from '../../../domain/model/user.entity';
import { SessionStorage } from '../../../infrastructure/session-storage';
import { roleGuard } from '../../../infrastructure/role.guard';
import { identityAccessManagementRoutes } from '../../identity-access-management.routes';
import { UserList } from './user-list';

describe('Staff access to team administration', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    sessionStorage.clear();
  });
  it('denies the team route and renders no administration actions for an operator', () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        provideTranslateService({ lang: 'en' }),
      ],
    });
    TestBed.inject(SessionStorage).write({
      token: 'staff',
      user: new User(3, 'staff@example.test', '', ['operator']),
      millId: 7,
    });
    const route = identityAccessManagementRoutes.find((r) => r.path === 'team')!;
    expect(route.canActivate).toContain(roleGuard);
    const result = TestBed.runInInjectionContext(() =>
      roleGuard({ data: route.data } as ActivatedRouteSnapshot, {} as RouterStateSnapshot),
    );
    expect(String(result)).toBe('/production');
    const fixture = TestBed.createComponent(UserList);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
    let status: unknown;
    TestBed.inject(TeamStore)
      .grant('other@example.test', 'administrator')
      .subscribe({ error: (error) => (status = error.status) });
    expect(status).toBe(403);
    TestBed.inject(HttpTestingController).expectNone(() => true);
  });
});
