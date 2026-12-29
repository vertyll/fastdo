import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiHeading } from '@vertyll/ui/typography';
import { KeycloakPages } from '../core/keycloak';

/** The way in, for whoever is not signed in. */
@Component({
  selector: 'app-home-page',
  imports: [TranslatePipe, UiButton, UiHeading],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage {
  private readonly keycloakPages = inject(KeycloakPages);

  protected signIn(): void {
    this.keycloakPages.signIn('/dashboard');
  }

  protected signUp(): void {
    this.keycloakPages.signUp('/dashboard');
  }
}
