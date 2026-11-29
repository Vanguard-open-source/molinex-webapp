import { sessionScenario } from '../../../../tests/fixtures/session-scenario-setup';
import { iamUrl } from './iam-contracts';
describe('failed reauthentication', () => {
  it('does not preserve the previous role or mill after rejected credentials', () => {
    const { store, http, login } = sessionScenario();
    login();
    store.signIn({ email: 'other@example.test', password: 'wrong' }).subscribe({ error: () => {} });
    http.expectOne(iamUrl('/tokens')).flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(store.isSignedIn()).toBe(false);
    expect(store.hasRole('administrator')).toBe(false);
    expect(store.millId()).toBeNull();
    http.verify();
  });
});
