import { ProductionManagementStore } from '../../production-management/application/production-management.store';
import { TestBed } from '@angular/core/testing';
import { SessionCoordinator } from '../../shared/application/session-coordinator';
import { sessionScenario } from '../../../../tests/fixtures/session-scenario-setup';
import { iamUrl } from './iam-contracts';
describe('session cleanup', () => {
  it('hides tenant production immediately on logout and discards late queries', () => {
    const { store, http, login } = sessionScenario();
    login();
    const production = TestBed.inject(ProductionManagementStore);
    production.load();
    const receptions = http.expectOne(iamUrl('/raw-material-receptions'));
    http.expectOne(iamUrl('/production-batches')).flush([]);
    http.expectOne(iamUrl('/production-records')).flush([]);
    store.signOut();
    receptions.flush([
      {
        id: 1,
        receivedAt: '2026-11-01T10:00:00Z',
        supplierName: 'Demo',
        originDescription: 'Demo',
        quantityValue: 2,
        quantityUnit: 'KILOGRAM',
      },
    ]);
    expect(production.rawMaterialReceptions()).toEqual([]);
    http.verify();
  });
  it('clears persisted identity and rejects a login response arriving after logout', () => {
    const { store, http, login } = sessionScenario();
    login();
    store.signOut();
    expect(store.currentUser()).toBeNull();
    expect(store.millId()).toBeNull();
    expect(TestBed.inject(SessionCoordinator).principal()).toBeNull();
    store.signIn({ email: 'demo@example.test', password: 'demo' }).subscribe({ error: () => {} });
    const pending = http.expectOne(iamUrl('/tokens'));
    store.signOut();
    pending.flush(
      { id: 1, email: 'demo@example.test', token: 'late', role: 'ADMINISTRATOR', millId: 1 },
      { status: 201, statusText: 'Created' },
    );
    expect(store.isSignedIn()).toBe(false);
    expect(sessionStorage.length).toBe(0);
    http.verify();
  });
});
