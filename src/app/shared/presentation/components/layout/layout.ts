import { navigationFor } from './navigation';
import { NavigationAccess } from './navigation-access';
import { FooterContent } from '../footer-content/footer-content';
import { IamStore } from '../../../../identity-access-management/application/iam.store';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { NavigationGroup, SideNavigation } from '../side-navigation/side-navigation';
import { TopBar } from '../top-bar/top-bar';

@Component({
  imports: [FooterContent, RouterOutlet, SideNavigation, TopBar, TranslatePipe],
  selector: 'app-layout',
  styleUrl: './layout.css',
  templateUrl: './layout.html',
})
export class Layout {
  protected readonly iam = inject(IamStore);
  protected readonly navigationOpen = signal(false);

  readonly #access = inject(NavigationAccess);
  protected readonly options = computed(() =>
    navigationFor(this.iam.currentUser()?.role ?? null, this.#access.features()),
  );

  protected closeNavigation(): void {
    this.navigationOpen.set(false);
  }

  protected toggleNavigation(): void {
    this.navigationOpen.update((isOpen) => !isOpen);
  }
}
