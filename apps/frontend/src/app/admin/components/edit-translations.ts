import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiDialog } from '@vertyll/ui/dialog';
import { TranslationKeyDetails } from '../defs/translation.defs';
import { KeyTexts } from './key-texts';

/** The texts of one key, or of several chosen together; each text is saved on its own. */
@Component({
  selector: 'app-edit-translations',
  imports: [KeyTexts, TranslatePipe, UiButton, UiDialog],
  templateUrl: './edit-translations.html',
  styleUrl: './edit-translations.css',
})
export class EditTranslations {
  protected readonly dialog = inject(DialogRef);
  protected readonly entries = inject<readonly TranslationKeyDetails[]>(DIALOG_DATA);
  /** The key, when only the texts of one are changed. */
  protected readonly single = this.entries.length === 1 ? this.entries[0].key : null;
}
