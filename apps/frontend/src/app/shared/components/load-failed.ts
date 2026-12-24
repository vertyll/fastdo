import { Component, output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiEmptyState } from '@vertyll/ui/empty-state';

/** Stands where something could not be loaded, and offers to try again. */
@Component({
  selector: 'app-load-failed',
  imports: [TranslatePipe, UiButton, UiEmptyState],
  template: `
    <ui-empty-state role="alert" [heading]="'Errors.loadHeading' | translate">
      {{ 'Errors.loadText' | translate }}
      <button uiButton type="button" appearance="outlined" (click)="retry.emit()">
        {{ 'Errors.retry' | translate }}
      </button>
    </ui-empty-state>
  `,
})
export class LoadFailed {
  public readonly retry = output<void>();
}
