import { DOCUMENT } from '@angular/common';
import { Injectable, inject, signal } from '@angular/core';
import { TranslateLoader, TranslateService } from '@ngx-translate/core';
import { map, Observable, Subject } from 'rxjs';
import { SELECTED_LANGUAGE_KEY } from '../../app.constants';
import { LocalStorage } from './local-storage';
import { Messages } from './messages';

/** The country whose dates, times and numbers go with each language; a language alone leaves it to the browser. */
const LOCALES: Readonly<Record<string, string>> = { pl: 'pl-PL', en: 'en-US' };

/** The language FastDo shows, and the one the reader picks, announced to whoever keeps it elsewhere. */
@Injectable({
  providedIn: 'root',
})
export class Language {
  private readonly document = inject(DOCUMENT);
  private readonly translateService = inject(TranslateService);
  private readonly loader = inject(TranslateLoader);
  private readonly localStorageService = inject(LocalStorage);
  private readonly messages = inject(Messages);
  private readonly language = signal<string | null>(null);
  private readonly chosenSubject = new Subject<string>();

  /** Each language the reader picks, and only those: not the one FastDo starts in. */
  public readonly chosen$: Observable<string> = this.chosenSubject.asObservable();

  /** Shows FastDo in the language it starts in, once its texts have come. */
  public start(language: string): Observable<void> {
    // Named already now, as the session is asked for alongside the texts and the request says the language.
    this.language.set(language);
    return this.show(language);
  }

  /** Shows FastDo in another language; it stays as it is when the texts of that one do not come. */
  public choose(language: string): void {
    this.show(language).subscribe({
      next: () => this.chosenSubject.next(language),
      error: () => this.messages.error('interface.errors.unexpected'),
    });
  }

  /** Loads the texts anew, after some of them were changed. */
  public reload(): void {
    const language = this.current();
    this.loader.getTranslation(language).subscribe({
      next: texts => {
        // Not `reloadLang`, which drops the texts first, so FastDo would show its keys until the new ones came.
        this.translateService.setTranslation(language, texts);
        const others = this.translateService.getLangs().filter(other => other !== language);
        others.forEach(other => this.translateService.resetLang(other));
      },
      error: () => this.messages.error('interface.errors.unexpected'),
    });
  }

  /** The language FastDo shows, which start-up sets before anything can ask for it. */
  public current(): string {
    const language = this.language();
    if (language === null) {
      throw new Error('FastDo starts in a language before anything reads it');
    }
    return language;
  }

  /** The language with its country, for dates, times, numbers and the first day of the week. */
  public locale(): string {
    const locale = LOCALES[this.current()];
    if (!locale) {
      throw new Error(`No country is set for the language ${this.current()}`);
    }
    return locale;
  }

  /** Names the language in the page's `lang` attribute too, and keeps it for the next visit. */
  private show(language: string): Observable<void> {
    return this.translateService.use(language).pipe(
      map(() => {
        this.language.set(language);
        this.document.documentElement.lang = language;
        this.localStorageService.set(SELECTED_LANGUAGE_KEY, language);
      }),
    );
  }
}
