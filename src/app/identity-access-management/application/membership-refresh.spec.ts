import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { User } from '../domain/model/user.entity';
import { iamUrl } from '../infrastructure/iam-contracts';
import { SessionStorage } from '../infrastructure/session-storage';
import { TeamStore } from './team.store';

describe('Membership list refresh', () => {
  afterEach(() => {
    TestBed.inject(HttpTestingController).verify();
    sessionStorage.clear();
  });
  it('loads the authoritative list after both a grant and a revoke', () => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    TestBed.inject(SessionStorage).write({
      token: 'owner',
      user: new User(1, 'owner@example.test', '', ['administrator']),
      millId: 7,
    });
    const team = TestBed.inject(TeamStore),
      http = TestBed.inject(HttpTestingController);
    const owner = {
      id: 1,
      email: 'owner@example.test',
      fullName: 'Owner',
      role: 'ADMINISTRATOR',
      status: 'ACTIVE',
      millId: 7,
    };
    const member = {
      id: 2,
      email: 'staff@example.test',
      fullName: 'Staff',
      role: 'TECHNICIAN',
      status: 'ACTIVE',
      millId: 7,
    };
    team.load();
    http.expectOne(iamUrl('/users')).flush([owner]);
    team.grant(member.email, 'technician').subscribe();
    expect(team.users().map((u) => u.id)).toEqual([1]);
    http.expectOne(iamUrl('/memberships')).flush({});
    expect(team.state.loading()).toBe(true);
    http.expectOne(iamUrl('/users')).flush([owner, member]);
    expect(team.users().map((u) => u.id)).toEqual([1, 2]);
    team.revoke(2).subscribe();
    expect(team.users().map((u) => u.id)).toEqual([1, 2]);
    const revoke = http.expectOne(iamUrl('/memberships/2'));
    expect(revoke.request.method).toBe('DELETE');
    revoke.flush(null);
    http.expectOne(iamUrl('/users')).flush([owner]);
    expect(team.users().map((u) => u.id)).toEqual([1]);
    expect(team.state.loading()).toBe(false);
    expect(team.count()).toBe(1);
  });
});
