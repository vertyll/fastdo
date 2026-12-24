import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, InjectionToken, Signal, effect, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Language } from '../../shared/services/language';
import { UiTheme } from '@vertyll/ui/utilities';
import { KeycloakAccountApi } from './keycloak-account-api';
import { SHARED_LANGUAGE_COOKIE, SHARED_THEME_COOKIE, readShared, sharedTheme, writeShared } from './shared-cookies';

/** Whether a reader is signed in, as the application knows it; given by `provideKeycloak`. */
export const KEYCLOAK_SIGNED_IN = new InjectionToken<Signal<boolean>>('KEYCLOAK_SIGNED_IN');

/**
 * What FastDo shares with Keycloak's pages: the reader's theme and language, both ways. It watches the theme and the
 * language the reader chooses, so the rest of FastDo knows nothing of Keycloak.
 */
@Injectable({
  providedIn: 'root',
})
export class KeycloakPreferences {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly signedIn = inject(KEYCLOAK_SIGNED_IN);
  private readonly accountApi = inject(KeycloakAccountApi);
  private readonly theme = inject(UiTheme);
  private readonly started = signal(false);
  private readonly languageService = inject(Language);

  constructor() {
    effect(() => this.shareChosenTheme());
  }

  /**
   * Shows the theme last chosen on Keycloak's pages, and from then on shares each language the reader picks. Only the
   * first call does anything, so a choice is never shared twice.
   */
  public start(): void {
    if (this.started()) {
      return;
    }
    const theme = sharedTheme(readShared(SHARED_THEME_COOKIE));
    if (theme !== null) {
      this.theme.scheme.set(theme);
    }
    this.started.set(true);
    this.languageService.chosen$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(language => this.languageChosen(language));
  }

  /** The language last chosen here or on Keycloak's pages, when one was. */
  public chosenLanguage(): string | null {
    return readShared(SHARED_LANGUAGE_COOKIE);
  }

  // Until the choice made on Keycloak's pages was taken over, nothing is written over it.
  private shareChosenTheme(): void {
    const scheme = this.theme.scheme();
    if (this.started()) {
      writeShared(this.document, SHARED_THEME_COOKIE, scheme);
    }
  }

  // Keycloak shows a signed-in reader their account's language, so the choice goes there too.
  private languageChosen(language: string): void {
    writeShared(this.document, SHARED_LANGUAGE_COOKIE, language);
    if (this.signedIn()) {
      this.accountApi.keepLanguage(language).subscribe();
    }
  }
}
