import { sessionScenario } from '../../../../tests/fixtures/session-scenario-setup';
import { iamUrl } from './iam-contracts';
describe('tenant session replacement', () => {
  afterEach(() => {
    sessionStorage.clear();
  });
  it('does not expire a new mill session when an old request returns 401', () => {
    const { store, http, client, login } = sessionScenario();
    login();
    client.get(iamUrl('/machines')).subscribe({ error: () => {} });
    const old = http.expectOne(iamUrl('/machines'));
    login('second-token', 2);
    old.flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(store.token()).toBe('second-token');
    expect(store.millId()).toBe(2);
    http.verify();
  });
});
