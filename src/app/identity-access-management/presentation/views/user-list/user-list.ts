import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroupDirective,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { IamStore } from '../../../application/iam.store';
import { TeamStore } from '../../../application/team.store';
const passwordFits = (value: string) => new TextEncoder().encode(value).length <= 72;
import { Role, ROLES } from '../../../domain/model/role';
import { User } from '../../../domain/model/user.entity';

const passwordLength = (control: AbstractControl<string>) =>
  passwordFits(control.value) ? null : { tooLong: true };

@Component({
  selector: 'app-user-list',
  imports: [
    AsyncState,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    TranslatePipe,
  ],
  templateUrl: './user-list.html',
  styleUrl: '../team-view.css',
})
export class UserList implements OnInit {
  protected readonly iam = inject(IamStore);
  protected readonly store = inject(TeamStore);
  readonly #translate = inject(TranslateService);
  readonly #builder = inject(FormBuilder);
  protected readonly roles = ROLES;
  protected readonly message = signal<{ key: string; name: string } | null>(null);
  protected readonly registerForm = this.#builder.nonNullable.group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
    password: ['', [Validators.required, passwordLength]],
    role: ['operator' as Role, Validators.required],
  });
  protected readonly grantForm = this.#builder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    role: ['operator' as Role, Validators.required],
  });

  ngOnInit(): void {
    if (this.iam.hasRole('administrator')) this.store.load();
  }

  protected register(view: FormGroupDirective): void {
    if (this.registerForm.invalid || this.store.state.loading()) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.message.set(null);
    this.store.register(this.registerForm.getRawValue()).subscribe({
      next: (user) => {
        this.message.set({ key: 'iam.account-created', name: user.displayName });
        // Also clears the submitted state, so the empty form shows no errors.
        view.resetForm();
      },
      error: () => undefined,
    });
  }

  protected grant(view: FormGroupDirective): void {
    if (this.grantForm.invalid || this.store.state.loading()) {
      this.grantForm.markAllAsTouched();
      return;
    }
    const { email, role } = this.grantForm.getRawValue();
    this.message.set(null);
    this.store.grant(email, role).subscribe({
      next: () => {
        this.message.set({ key: 'iam.access-granted', name: email });
        view.resetForm();
      },
      error: () => undefined,
    });
  }

  protected changeRole(user: User, role: Role): void {
    if (role === user.role) return;
    this.message.set(null);
    this.store.changeRole(user.id, role).subscribe({
      next: (updated) => this.message.set({ key: 'iam.role-changed', name: updated.displayName }),
      error: () => this.store.load(),
    });
  }

  protected revoke(user: User): void {
    const question = this.#translate.instant('iam.confirm-revoke', { name: user.displayName });
    if (!globalThis.confirm(question)) return;
    this.message.set(null);
    this.store.revoke(user.id).subscribe({
      next: () => this.message.set({ key: 'iam.access-revoked', name: user.displayName }),
      error: () => undefined,
    });
  }
}
