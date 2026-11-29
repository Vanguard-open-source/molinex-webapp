import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SessionStorage } from '../infrastructure/session-storage';
import { MillSessionNavigation } from '../infrastructure/mill-session-navigation';
import { iamUrl } from '../infrastructure/iam-contracts';
import { User } from '../domain/model/user.entity';
import { IamStore } from './iam.store';
import { TeamStore } from './team.store';
import { MillsStore } from './mills.store';

describe('Team and mill state', () => {
  let http: HttpTestingController;
  let iam: IamStore;
  const restartAt = vi.fn();
  beforeEach(() => {
    sessionStorage.clear();
    restartAt.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: MillSessionNavigation, useValue: { restartAt } },
      ],
    });
    TestBed.inject(SessionStorage).write({
      token: 'old',
      user: new User(1, 'owner@example.test', '', ['administrator']),
      millId: 7,
    });
    iam = TestBed.inject(IamStore);
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => {
    http.verify();
    sessionStorage.clear();
  });
  it('keeps the current context when switching is rejected', () => {
    iam.selectMill(8, 'wrong').subscribe({ error: () => undefined });
    http
      .expectOne(iamUrl('/tokens'))
      .flush({ detail: 'Rejected' }, { status: 401, statusText: 'Unauthorized' });
    expect(iam.millId()).toBe(7);
    expect(TestBed.inject(SessionStorage).read()?.token).toBe('old');
    expect(restartAt).not.toHaveBeenCalled();
  });
  it('restarts only after the server confirms a token for the selected mill', () => {
    iam.selectMill(8, 'example').subscribe();
    expect(restartAt).not.toHaveBeenCalled();
    http
      .expectOne(iamUrl('/tokens'))
      .flush(
        { id: 1, email: 'owner@example.test', role: 'TECHNICIAN', token: 'scoped-new', millId: 8 },
        { status: 201, statusText: 'Created' },
      );
    expect(TestBed.inject(SessionStorage).read()?.millId).toBe(8);
    expect(restartAt).toHaveBeenCalledWith('/assets/machinery');
    expect(iam.millId()).toBe(7); // In-memory data is discarded by the restart, never retagged.
  });
  it('keeps existing mills on failure and records the failed operation', () => {
    const mills = TestBed.inject(MillsStore);
    mills.load();
    http
      .expectOne(iamUrl('/mills'))
      .flush([
        { id: 7, name: 'North', companyName: 'Molinex', role: 'ADMINISTRATOR', status: 'ACTIVE' },
      ]);
    mills.create({ name: 'South', companyName: 'Molinex' }).subscribe({ error: () => undefined });
    http
      .expectOne(iamUrl('/mills'))
      .flush({ detail: 'Conflict' }, { status: 409, statusText: 'Conflict' });
    expect(mills.mills().map((m) => m.id)).toEqual([7]);
    expect(mills.state.failed('create')?.status).toBe(409);
    expect(mills.state.loading()).toBe(false);
  });
  it('deduplicates membership writes until the pending request completes', () => {
    const team = TestBed.inject(TeamStore);
    team.grant('staff@example.test', 'operator').subscribe();
    team.grant('staff@example.test', 'operator').subscribe({ error: () => undefined });
    const requests = http.match(iamUrl('/memberships'));
    expect(requests).toHaveLength(1);
    requests[0].flush({});
    http.expectOne(iamUrl('/users')).flush([]);
    expect(team.state.loading()).toBe(false);
  });
});
