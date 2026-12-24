import { Component, inject } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroGlobeAlt } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { UiTooltip } from '@vertyll/ui/tooltip';
import { UiTopBarAction } from '@vertyll/ui/top-bar';
import { environment } from '../../environments/environment';
import { Language } from '../shared/services/language';

/** The language FastDo is shown in. */
@Component({
  selector: 'app-language-menu',
  imports: [NgIconComponent, TranslatePipe, UiMenu, UiMenuItem, UiMenuTrigger, UiTooltip, UiTopBarAction],
  viewProviders: [provideIcons({ heroGlobeAlt })],
  templateUrl: './language-menu.html',
})
export class LanguageMenu {
  protected readonly language = inject(Language);
  protected readonly codes = environment.availableLanguages;
}
