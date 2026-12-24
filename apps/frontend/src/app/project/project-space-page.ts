import { Component, effect, inject, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { UiLoading } from '@vertyll/ui/loading';
import { LoadFailed } from '../shared/components/load-failed';
import { ProjectSpace } from './project-space';

/** Everything of one project: it loads the project and gives it to the pages inside. */
@Component({
  selector: 'app-project-space',
  imports: [LoadFailed, RouterOutlet, TranslatePipe, UiLoading],
  providers: [ProjectSpace],
  template: `
    @if (space.details()?.project?.id === projectId()) {
      <router-outlet />
    } @else if (space.failed()) {
      <app-load-failed (retry)="space.reload()" />
    } @else {
      <ui-loading active [label]="'Basic.loading' | translate" />
    }
  `,
})
export class ProjectSpacePage {
  protected readonly space = inject(ProjectSpace);

  public readonly projectId = input.required<string>();

  constructor() {
    effect(() => this.space.projectId.set(this.projectId()));
  }
}
