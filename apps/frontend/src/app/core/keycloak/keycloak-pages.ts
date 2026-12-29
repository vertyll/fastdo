import { Injectable, inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Language } from '../../shared/services/language';
import { UiTheme } from '@vertyll/ui/utilities';

/**
 * Keycloak's sign-in, reached through the back-end, in FastDo's language and the theme the reader chose, which
 * Keycloak's pages take from the `ui_locales` and `theme` parameters on their first page.
 */
@Injectable({
  providedIn: 'root',
})
export class KeycloakPages {
  private readonly theme = inject(UiTheme);
  private readonly languageService = inject(Language);

  /** Signs the reader in, and brings them back to `returnTo`, the page of FastDo they were on. */
  public signIn(returnTo: string): void {
    this.open(returnTo, {});
  }

  /** Opens Keycloak on its page for a new account, and brings its owner to `returnTo`. */
  public signUp(returnTo: string): void {
    this.open(returnTo, { register: '' });
  }

  /** The sign-in, back to `returnTo`, with Keycloak's parameters for one page of a signed-in reader's account. */
  public open(returnTo: string, parameters: Record<string, string>): void {
    // A theme FastDo only follows from the system is not passed on, so Keycloak's pages follow the system too.
    const scheme = this.theme.scheme();
    const query = new URLSearchParams({
      ...parameters,
      ...(scheme === 'system' ? {} : { theme: scheme }),
      ui_locales: this.languageService.current(),
      return_to: returnTo,
    });
    window.location.href = `${environment.apiUrl}/auth/authorize?${query}`;
  }
}
