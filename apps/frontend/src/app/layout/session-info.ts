import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiDialog } from '@vertyll/ui/dialog';
import { UiExpandableText } from '@vertyll/ui/expandable-text';
import { UiDetails } from '@vertyll/ui/list';
import { UiListPipe } from '@vertyll/ui/pipes';
import { Auth } from '../core/auth/auth';
import { Language } from '../shared/services/language';

/** What to give with a report of a problem: who is signed in, with which roles, and in which browser. */
@Component({
  selector: 'app-session-info',
  imports: [TranslatePipe, UiDetails, UiDialog, UiExpandableText, UiListPipe],
  templateUrl: './session-info.html',
})
export class SessionInfo {
  protected readonly auth = inject(Auth);
  protected readonly language = inject(Language);
  protected readonly browser = navigator.userAgent;
  protected readonly browserLanguage = navigator.language;
}
