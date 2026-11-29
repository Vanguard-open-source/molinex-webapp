import { SignInAssembler } from './sign-in-assembler';
describe('Spring Boot token contract', () => {
  const assembler = new SignInAssembler();
  it('maps uppercase wire roles while keeping the selected mill', () => {
    const session = assembler.toSession({
      id: 4,
      email: 'demo@test.local',
      role: 'OPERATOR',
      token: 'demo',
      millId: 7,
    });
    expect(session.user.role).toBe('operator');
    expect(session.millId).toBe(7);
    expect(
      assembler.toRequest({ email: ' demo@test.local ', password: 'demo', millId: 7 }),
    ).toEqual({ email: 'demo@test.local', password: 'demo', millId: 7 });
  });
  it('rejects invalid credentials responses and invalid mill identifiers', () => {
    expect(() =>
      assembler.toSession({ id: 4, email: 'demo@test.local', role: 'UNKNOWN', token: 'demo' }),
    ).toThrow();
    expect(() =>
      assembler.toSession({
        id: 4,
        email: 'demo@test.local',
        role: 'OPERATOR',
        token: '',
        millId: 7,
      }),
    ).toThrow();
    expect(() =>
      assembler.toRequest({ email: 'demo@test.local', password: 'demo', millId: 0 }),
    ).toThrow();
  });
  it('supports an account without a selected membership without granting a role', () => {
    const session = assembler.toSession({
      id: 4,
      email: 'demo@test.local',
      role: null,
      token: 'demo',
      millId: null,
    });
    expect(session.user.roles).toEqual([]);
    expect(session.millId).toBeNull();
  });
});
