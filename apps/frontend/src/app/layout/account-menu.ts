import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  heroArrowRightOnRectangle,
  heroBell,
  heroDocumentText,
  heroInformationCircle,
  heroLockClosed,
  heroUserCircle,
} from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiDialogs } from '@vertyll/ui/dialog';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiTopBarAction } from '@vertyll/ui/top-bar';
import { Auth } from '../core/auth/auth';
import { Avatar } from '../shared/components/avatar';
import { CurrentUser } from '../user/data-access/current-user';
import { SessionInfo } from './session-info';

@Component({
  selector: 'app-account-menu',
  imports: [Avatar, NgIconComponent, RouterLink, TranslatePipe, UiMenu, UiMenuItem, UiMenuTrigger, UiTopBarAction],
  viewProviders: [
    provideIcons({
      heroArrowRightOnRectangle,
      heroBell,
      heroDocumentText,
      heroInformationCircle,
      heroLockClosed,
      heroUserCircle,
    }),
  ],
  templateUrl: './account-menu.html',
  styleUrl: './account-menu.css',
})
export class AccountMenu {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly dialogs = inject(UiDialogs);
  private readonly users = inject(CurrentUser);

  protected readonly user = this.users.user;
  protected readonly name = computed(() => {
    const user = this.user();
    const name = user ? `${user.first_name} ${user.last_name}`.trim() : '';
    return name || (this.auth.session()?.user.email ?? '');
  });

  protected showSession(): void {
    this.dialogs.open(SessionInfo);
  }

  protected signOut(): void {
    this.auth.logout().subscribe(() => void this.router.navigate(['/']));
  }
}
