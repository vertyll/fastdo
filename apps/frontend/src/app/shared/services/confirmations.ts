import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UiConfirmOptions, UiDialogs } from '@vertyll/ui/dialog';

/** The questions asked before something that matters is done. */
@Injectable({ providedIn: 'root' })
export class Confirmations {
  private readonly dialogs = inject(UiDialogs);
  private readonly translate = inject(TranslateService);

  /** Asks whether to go on with an action that can be undone, but changes more than it seems to. */
  public ask(
    headingKey: string,
    textKey: string,
    params: Record<string, unknown>,
    confirmKey: string,
  ): Promise<boolean> {
    return this.dialogs.confirm(this.question(headingKey, textKey, params, confirmKey));
  }

  /**
   * Asks whether to go on with an action that cannot be undone.
   *
   * @param headingKey - the question's heading
   * @param textKey - what will be lost
   * @param params - what the texts are filled in with
   * @param confirmKey - the button that goes on, named after the action
   */
  public destructive(
    headingKey: string,
    textKey: string,
    params: Record<string, unknown> = {},
    confirmKey: string = 'interface.basic.delete',
  ): Promise<boolean> {
    return this.dialogs.confirm({ ...this.question(headingKey, textKey, params, confirmKey), tone: 'danger' });
  }

  private question(
    headingKey: string,
    textKey: string,
    params: Record<string, unknown>,
    confirmKey: string,
  ): UiConfirmOptions {
    return {
      heading: this.translate.instant(headingKey, params),
      text: this.translate.instant(textKey, params),
      confirmLabel: this.translate.instant(confirmKey),
      cancelLabel: this.translate.instant('interface.basic.cancel'),
    };
  }
}
