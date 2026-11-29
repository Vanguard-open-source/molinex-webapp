import { SessionStorage } from './session-storage';
import { User } from '../domain/model/user.entity';
describe('Scoped session persistence', () => {
  afterEach(() => sessionStorage.clear());
  it('persists the confirmed membership without storing a password', () => {
    const storage = new SessionStorage();
    storage.write({
      user: new User(3, 'demo@test.local', '', ['operator']),
      token: 'demo',
      millId: 7,
    });
    expect(storage.read()?.millId).toBe(7);
    expect(sessionStorage.getItem('molinex.session')).not.toContain('password');
  });
  it('accepts an unselected account without granting membership permissions', () => {
    const storage = new SessionStorage();
    storage.write({ user: new User(3, 'demo@test.local', '', []), token: 'demo', millId: null });
    expect(storage.read()?.user.roles).toEqual([]);
  });
});
