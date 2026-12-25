import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiLink } from '@vertyll/ui/typography';

@Component({
  selector: 'app-footer',
  imports: [RouterLink, TranslatePipe, UiLink],
  template: `
    <footer>
      <span>© {{ year }} {{ 'interface.basic.app_name' | translate }}</span>
      <a uiLink routerLink="/terms">{{ 'interface.footer.terms' | translate }}</a>
      <a uiLink routerLink="/privacy-policy">{{ 'interface.footer.privacy_policy' | translate }}</a>
    </footer>
  `,
  styleUrl: './footer.css',
})
export class Footer {
  protected readonly year = new Date().getFullYear();
}
