import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { provideTranslateCompiler, provideTranslateService, TranslateService } from '@ngx-translate/core';
import { IcuMessageCompiler } from '../core/i18n/icu-message-compiler';
import { describe, expect, it, beforeEach } from 'vitest';
import { LegalDocument } from './legal-document';

describe('LegalDocument', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideTranslateCompiler(IcuMessageCompiler),
      ],
    });
    TestBed.inject(TranslateService).setTranslation('pl', {
      'interface.legal.title': 'Regulamin',
      'interface.legal.sections.contact.title': 'Kontakt',
      'interface.legal.sections.contact.content': 'Napisz na kontakt@fastdo.dev.',
      'interface.legal.sections.rights.title': 'Prawa',
      'interface.legal.sections.rights.content': 'Dostęp i usunięcie.',
    });
    TestBed.inject(TranslateService).use('pl');
  });

  it('renders each section with its title and its content', async () => {
    const fixture = TestBed.createComponent(LegalDocument);
    fixture.componentRef.setInput('titleKey', 'interface.legal.title');
    fixture.componentRef.setInput('sectionsKey', 'interface.legal.sections');
    fixture.componentRef.setInput('sections', ['contact', 'rights']);
    await fixture.whenStable();

    const element: HTMLElement = fixture.nativeElement;
    const texts = (selector: string): string[] =>
      [...element.querySelectorAll(selector)].map(({ textContent }) => (textContent ?? '').trim());
    expect(texts('h2')).toEqual(['Kontakt', 'Prawa']);
    expect(texts('p')).toEqual(['Napisz na kontakt@fastdo.dev.', 'Dostęp i usunięcie.']);
    expect(element.querySelector('a')?.getAttribute('href')).toBe('mailto:kontakt@fastdo.dev');
  });
});
