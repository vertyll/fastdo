import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiLink } from '@vertyll/ui/typography';
import { COOKIE_ACCEPTED_VALUE, COOKIE_EXPIRATION_DAYS, COOKIE_NAME } from '../app.constants';
import { getCookie, setCookie } from '../shared/utils/cookies';

@Component({
  selector: 'app-cookie-banner',
  imports: [RouterLink, TranslatePipe, UiButton, UiLink],
  templateUrl: './cookie-banner.html',
  styleUrl: './cookie-banner.css',
})
export class CookieBanner {
  protected readonly shown = signal(getCookie(COOKIE_NAME) === null);

  protected accept(): void {
    setCookie(COOKIE_NAME, COOKIE_ACCEPTED_VALUE, COOKIE_EXPIRATION_DAYS);
    this.shown.set(false);
  }
}
