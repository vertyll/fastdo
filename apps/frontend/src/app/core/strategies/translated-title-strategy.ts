import { computed, effect, inject, Injectable, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';

/** Names the page that is open, in the language of the person: in the tab of the browser and in the top bar. */
@Injectable({ providedIn: 'root' })
export class TranslatedTitleStrategy extends TitleStrategy {
  private readonly document = inject(Title);
  private readonly translate = inject(TranslateService);
  private readonly key = signal('');

  public readonly title = computed<string>(() => this.key() && this.translate.instant(this.key()));

  constructor() {
    super();
    effect(() => this.show(this.title()));
  }

  public override updateTitle(snapshot: RouterStateSnapshot): void {
    this.key.set(this.buildTitle(snapshot) ?? '');
  }

  private show(title: string): void {
    if (title) {
      this.document.setTitle(title);
    }
  }
}
