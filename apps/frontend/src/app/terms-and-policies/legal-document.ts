import { Component, computed, inject, input } from '@angular/core';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { UiPageHeader } from '@vertyll/ui/layout';
import { UiHeading } from '@vertyll/ui/typography';
import { LegalSection } from './defs/terms-and-policies.defs';
import { LinkedText } from '../shared/components/linked-text';

@Component({
  selector: 'app-legal-document',
  imports: [TranslatePipe, LinkedText, UiHeading, UiPageHeader],
  templateUrl: './legal-document.html',
  styleUrl: './legal-document.css',
})
export class LegalDocument {
  private readonly translate = inject(TranslateService);

  public readonly titleKey = input.required<string>();
  public readonly sectionsKey = input.required<string>();

  private readonly currentLang = toSignal(this.translate.onLangChange, { initialValue: null });

  public readonly sections = computed<LegalSection[]>(() => {
    this.currentLang();
    const sections = this.listed<Omit<LegalSection, 'items'> & { items?: unknown }>(
      this.translate.instant(this.sectionsKey()),
    );
    return sections.map(section => ({ ...section, items: this.listed<string>(section.items) }));
  });

  /** The message compiler turns the lists of the catalogue into objects with numbers for keys. */
  private listed<T>(list: unknown): T[] {
    return list !== null && typeof list === 'object' ? Object.values(list) : [];
  }
}
