import { Component, inject } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroChartBar, heroClock, heroRectangleStack, heroViewColumns } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiCard } from '@vertyll/ui/card';
import { UiGrid } from '@vertyll/ui/grid';
import { UiHeading, UiText } from '@vertyll/ui/typography';
import { KeycloakPages } from '../core/keycloak';

/** What FastDo is for, to whoever is not signed in. */
@Component({
  selector: 'app-home-page',
  imports: [NgIconComponent, TranslatePipe, UiButton, UiCard, UiGrid, UiHeading, UiText],
  viewProviders: [provideIcons({ heroChartBar, heroClock, heroRectangleStack, heroViewColumns })],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly keycloakPages = inject(KeycloakPages);

  protected readonly features = [
    { key: 'board', icon: 'heroViewColumns' },
    { key: 'backlog', icon: 'heroRectangleStack' },
    { key: 'time', icon: 'heroClock' },
    { key: 'reports', icon: 'heroChartBar' },
  ];

  protected signIn(): void {
    this.keycloakPages.signIn('/dashboard');
  }
}
