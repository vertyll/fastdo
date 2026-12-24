import { Component, computed, inject, linkedSignal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import {
  heroArrowPath,
  heroClipboardDocumentList,
  heroCog6Tooth,
  heroLanguage,
  heroPlus,
  heroShieldCheck,
  heroSquares2x2,
  heroUsers,
} from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDivider } from '@vertyll/ui/divider';
import { UiNavBar, UiNavBarItem } from '@vertyll/ui/nav';
import { UiSideBar, UiSideBarHead, UiSideBarItem } from '@vertyll/ui/side-bar';
import { UiTabBar, UiTabBarItem, UiTabBarLevels } from '@vertyll/ui/tab-bar';
import { UiPullToRefresh } from '@vertyll/ui/pull-to-refresh';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiTopBar, UiTopBarAction } from '@vertyll/ui/top-bar';
import { storedSignal } from '@vertyll/ui/utilities';
import { Auth } from '../core/auth/auth';
import { KeycloakPages } from '../core/keycloak';
import { PageRefresh } from '../shared/services/page-refresh';
import { NotificationBell } from '../notification/components/notification-bell';
import { AccountMenu } from './account-menu';
import { CookieBanner } from './cookie-banner';
import { Footer } from './footer';
import { LogoSymbol } from './logo-symbol';
import { Logo } from './logo';
import { moduleAt, modulesFor, NavModule } from './navigation';
import { LanguageMenu } from './language-menu';
import { ThemeMenu } from './theme-menu';

@Component({
  selector: 'app-layout',
  imports: [
    AccountMenu,
    CookieBanner,
    Footer,
    Logo,
    LogoSymbol,
    NgIconComponent,
    NotificationBell,
    LanguageMenu,
    ThemeMenu,
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    TranslatePipe,
    UiButton,
    UiDivider,
    UiNavBar,
    UiNavBarItem,
    UiSideBar,
    UiSideBarHead,
    UiSideBarItem,
    UiTabBar,
    UiTabBarItem,
    UiTabBarLevels,
    UiTopBar,
    UiTopBarAction,
    UiTooltip,
    UiPullToRefresh,
  ],
  viewProviders: [
    provideIcons({
      heroArrowPath,
      heroClipboardDocumentList,
      heroCog6Tooth,
      heroLanguage,
      heroPlus,
      heroShieldCheck,
      heroSquares2x2,
      heroUsers,
    }),
  ],
  templateUrl: './layout.html',
  styleUrl: './layout.css',
})
export class Layout {
  private readonly auth = inject(Auth);
  private readonly router = inject(Router);
  private readonly keycloakPages = inject(KeycloakPages);

  protected readonly signedIn = this.auth.isLoggedIn;
  protected readonly collapsed = storedSignal(
    'side_bar_collapsed',
    false,
    (value): value is boolean => typeof value === 'boolean',
  );

  /** How wide the side bar was dragged; none until it was. */
  protected readonly width = storedSignal<number | undefined>(
    'side_bar_width',
    undefined,
    (value): value is number | undefined => value === undefined || typeof value === 'number',
  );

  /** What the open page can load anew; none on a form. */
  protected readonly refresh = inject(PageRefresh);

  protected readonly modules = computed(() => modulesFor(this.auth.userRoles()));

  /** The module of the page that is open; a page outside of all of them, such as the terms, leaves the last one. */
  protected readonly module = linkedSignal<NavModule | undefined, NavModule | undefined>({
    source: () => moduleAt(this.modules(), this.router.lastSuccessfulNavigation()?.finalUrl?.toString() ?? ''),
    computation: (found, before) => found ?? before?.value ?? this.modules()[0],
  });

  protected signIn(): void {
    this.keycloakPages.signIn('/dashboard');
  }
}
