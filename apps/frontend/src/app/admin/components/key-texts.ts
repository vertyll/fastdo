import { Component, computed, input, linkedSignal, signal } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroPlus } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiMenu, UiMenuItem, UiMenuTrigger } from '@vertyll/ui/menu';
import { IcuPattern } from '../../core/i18n/icu-pattern';
import { TranslationKeyDetails, TranslationValue } from '../defs/translation.defs';
import { TranslationText } from './translation-text';

/** What a key says, a language after another; one that has no text yet is added from those the back end serves. */
@Component({
  selector: 'app-key-texts',
  imports: [NgIconComponent, TranslatePipe, TranslationText, UiButton, UiMenu, UiMenuItem, UiMenuTrigger],
  viewProviders: [provideIcons({ heroPlus })],
  templateUrl: './key-texts.html',
  styleUrl: './key-texts.css',
})
export class KeyTexts {
  public readonly entry = input.required<TranslationKeyDetails>();

  protected readonly key = computed(() => this.entry().key);
  private readonly values = linkedSignal(() => this.entry().translations);
  private readonly begun = signal<readonly string[]>([]);

  protected readonly shown = computed(() => this.values().filter(value => this.isShown(value)));
  protected readonly missing = computed(() => this.values().filter(value => !this.isShown(value)));

  /** The code fills in the same arguments whatever the language, so those of every default are known in each. */
  protected readonly knownArguments = computed(
    () =>
      new Set(
        this.values().flatMap(({ default_text, language }) => [
          ...(IcuPattern.parse(default_text, language)?.arguments() ?? []),
        ]),
      ),
  );

  protected isBegun(language: string): boolean {
    return this.begun().includes(language);
  }

  protected begin(language: string): void {
    this.begun.update(begun => [...begun, language]);
  }

  protected keep(kept: TranslationValue): void {
    this.begun.update(begun => begun.filter(language => language !== kept.language));
    this.values.update(values => values.map(value => (value.language === kept.language ? kept : value)));
  }

  private isShown({ language, text }: TranslationValue): boolean {
    return text !== '' || this.isBegun(language);
  }
}
