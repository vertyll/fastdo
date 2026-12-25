import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { UiToaster } from '@vertyll/ui/toast';
import { Layout } from './layout/layout';

@Component({
  selector: 'app-root',
  imports: [Layout, TranslatePipe, UiToaster],
  template: `
    <app-layout />
    <ui-toaster [dismissLabel]="'interface.basic.close' | translate" />
  `,
})
export class App {}
