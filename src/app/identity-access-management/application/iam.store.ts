import { RegisterMillOwnerCommand } from '../domain/model/register-mill-owner.command';
import { SessionCoordinator } from '../../shared/application/session-coordinator';
import { computed, inject, Injectable, signal } from '@angular/core';
import { defer, finalize, tap, throwError } from 'rxjs';
import { ApiError } from '../../shared/infrastructure/api-error';
import { User } from '../domain/model/user.entity';
import { TeamMillsApi } from '../infrastructure/team-mills-api';
import { MillSessionNavigation } from '../infrastructure/mill-session-navigation';
import { AuthenticatedSession } from '../domain/model/authenticated-session';
import { Role } from '../domain/model/role';
import { SignInCommand } from '../domain/model/sign-in.command';
import { SignUpCommand } from '../domain/model/sign-up.command';
import { IamApi } from '../infrastructure/iam-api';
import { SessionStorage } from '../infrastructure/session-storage';

@Injectable({ providedIn: 'root' })
export class IamStore {
  readonly #coordinator = inject(SessionCoordinator);
  readonly #api = inject(IamApi);
  readonly #teamApi = inject(TeamMillsApi);
  readonly #navigation = inject(MillSessionNavigation);
  readonly #profile = signal<User | null>(null);
  readonly profile = this.#profile.asReadonly();
  readonly millId = computed(() => this.session()?.millId ?? null);
  readonly hasMill = computed(
    () => this.millId() !== null && this.currentUser()?.roles.length === 1,
  );
  readonly #storage = inject(SessionStorage);
  readonly #session = signal<AuthenticatedSession | null>(this.#storage.read());
  readonly session = this.#session.asReadonly();
  readonly currentUser = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);
  readonly isSignedIn = computed(() => this.session() !== null);
  readonly loading = signal(false);
  readonly notice = signal<string | null>(null);

  constructor() {
    const user = this.currentUser();
    this.#coordinator.setPrincipal(user ? { id: user.id, displayName: user.displayName } : null);
  }

  hasRole(...roles: Role[]): boolean {
    return this.currentUser()?.roles.some((role) => roles.includes(role)) ?? false;
  }

  homeRoute(): string {
    return this.hasRole('technician') ? '/assets/machinery' : '/production';
  }

  #sessionAttempt = 0;

  signIn(command: SignInCommand) {
    this.signOut();
    const attempt = this.#sessionAttempt;
    this.loading.set(true);
    return this.#api.signIn(command).pipe(
      tap((session) => {
        if (attempt !== this.#sessionAttempt) throw new ApiError('Superseded sign-in attempt', 409);
        this.#session.set(session);
        this.#profile.set(null);
        this.#coordinator.setPrincipal({
          id: session.user.id,
          displayName: session.user.displayName,
        });
        this.#storage.write(session);
        this.notice.set(null);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  registerMillOwner(command: RegisterMillOwnerCommand) {
    return this.#api.registerMillOwner(command);
  }

  signUp(command: SignUpCommand) {
    this.loading.set(true);
    return this.#api.signUp(command).pipe(finalize(() => this.loading.set(false)));
  }

  loadProfile() {
    return this.#teamApi.getOwnProfile().pipe(tap((profile) => this.#applyProfile(profile)));
  }
  updateProfile(fullName: string) {
    return this.#teamApi
      .updateOwnProfile(fullName)
      .pipe(tap((profile) => this.#applyProfile(profile)));
  }
  #applyProfile(profile: User): void {
    if (profile.id !== this.currentUser()?.id) return;
    this.#profile.set(profile);
    const session = this.session();
    if (session)
      this.#session.set({
        ...session,
        user: new User(
          session.user.id,
          session.user.email,
          profile.fullName,
          session.user.roles,
          profile.status,
          profile.millId,
        ),
      });
    this.#coordinator.setPrincipal({ id: profile.id, displayName: profile.displayName });
  }
  /** Commit only a confirmed token to storage, then discard the old mill's in-memory state. */
  selectMill(millId: number, password: string) {
    return defer(() => {
      const email = this.currentUser()?.email;
      if (!email || !Number.isSafeInteger(millId) || millId <= 0 || !password)
        return throwError(() => new ApiError('Invalid mill selection', 400));
      return this.#teamApi.selectMill(email, password, millId).pipe(
        tap((session) => {
          this.#storage.write(session);
          const stored = this.#storage.read();
          if (stored?.token !== session.token || stored.millId !== session.millId)
            throw new ApiError('The scoped session could not be saved', 503);
          this.#navigation.restartAt(
            session.user.roles.includes('technician') ? '/assets/machinery' : '/production',
          );
        }),
      );
    });
  }

  expire(): void {
    this.signOut();
    this.notice.set('iam.session-expired');
  }

  signOut(): void {
    this.#sessionAttempt++;
    this.#session.set(null);
    this.#profile.set(null);
    this.#coordinator.setPrincipal(null);
    this.#storage.clear();
    this.notice.set(null);
  }
}
