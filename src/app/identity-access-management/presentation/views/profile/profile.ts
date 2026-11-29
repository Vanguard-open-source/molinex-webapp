import { Component, effect, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslatePipe } from '@ngx-translate/core';
import { IdentityRequestState } from '../../../application/identity-request-state';
import { AsyncState } from '../../../../shared/presentation/components/async-state/async-state';
import { IamStore } from '../../../application/iam.store';

@Component({
  selector: 'app-profile',
  imports: [
    AsyncState,
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    TranslatePipe,
  ],
  templateUrl: './profile.html',
  styleUrl: '../team-view.css',
})
export class Profile implements OnInit {
  protected readonly iam = inject(IamStore);
  protected readonly state = new IdentityRequestState<'load' | 'save'>();
  protected readonly saved = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    fullName: ['', [Validators.required, Validators.pattern(/\S/), Validators.maxLength(150)]],
  });

  constructor() {
    effect(() => {
      const profile = this.iam.profile();
      if (profile) this.form.controls.fullName.setValue(profile.fullName);
    });
  }

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.state.run('load', this.iam.loadProfile(), () => undefined);
  }

  protected save(): void {
    if (this.form.invalid || this.state.loading()) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.set(false);
    this.state
      .track('save', this.iam.updateProfile(this.form.getRawValue().fullName), () =>
        this.saved.set(true),
      )
      .subscribe({ error: () => undefined });
  }
}
