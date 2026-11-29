import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { TeamMillsApi } from './team-mills-api';
import { iamUrl } from './iam-contracts';
import { SessionStorage } from './session-storage';

describe('Published team and mill contracts', () => {
  let api: TeamMillsApi;
  let http: HttpTestingController;
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    api = TestBed.inject(TeamMillsApi);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });
  it('reads bare mill arrays and maps the backend role into existing guards', () => {
    let role: unknown;
    api.getMills().subscribe((rows) => (role = rows[0].role));
    http
      .expectOne(iamUrl('/mills'))
      .flush([
        { id: 7, name: 'Norte', companyName: 'Molinex', role: 'TECHNICIAN', status: 'ACTIVE' },
      ]);
    expect(role).toBe('technician');
  });
  it('sends uppercase membership roles and never sends a user id in a grant', () => {
    api.grantMembership(' member@example.test ', 'operator').subscribe();
    const grant = http.expectOne(iamUrl('/memberships'));
    expect(grant.request.method).toBe('POST');
    expect(grant.request.body).toEqual({ email: 'member@example.test', role: 'OPERATOR' });
    grant.flush({});
    api.revokeMembership(9).subscribe();
    const revoke = http.expectOne(iamUrl('/memberships/9'));
    expect(revoke.request.method).toBe('DELETE');
    revoke.flush(null);
  });
  it('only updates fullName in the authenticated profile', () => {
    api.updateOwnProfile(' Antony ').subscribe((user) => expect(user.displayName).toBe('Antony'));
    const request = http.expectOne(iamUrl('/users/me'));
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ fullName: 'Antony' });
    request.flush({
      id: 1,
      email: 'a@example.test',
      fullName: 'Antony',
      role: 'ADMINISTRATOR',
      status: 'ACTIVE',
      millId: 7,
    });
  });
  it('persists a confirmed scoped session and rejects a token for a different mill', () => {
    const storage = TestBed.inject(SessionStorage);
    api.selectMill('a@example.test', 'example', 7).subscribe((value) => storage.write(value));
    const request = http.expectOne(iamUrl('/tokens'));
    expect(request.request.body).toEqual({
      email: 'a@example.test',
      password: 'example',
      millId: 7,
    });
    request.flush(
      { id: 1, email: 'a@example.test', role: 'TECHNICIAN', token: 'test-token', millId: 7 },
      { status: 201, statusText: 'Created' },
    );
    expect(storage.read()?.millId).toBe(7);
    expect(storage.read()?.user.roles).toEqual(['technician']);
    let failed = false;
    api.selectMill('a@example.test', 'example', 8).subscribe({ error: () => (failed = true) });
    http
      .expectOne(iamUrl('/tokens'))
      .flush(
        { id: 1, email: 'a@example.test', role: 'TECHNICIAN', token: 'wrong-token', millId: 7 },
        { status: 201, statusText: 'Created' },
      );
    expect(failed).toBe(true);
    expect(storage.read()?.token).toBe('test-token');
  });
});
