import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { TranslationKeyDetails, TranslationValue } from '../defs/translation.defs';
import { KeyTexts } from './key-texts';

const OUTDATED: TranslationValue = {
  language: 'pl',
  text: 'Skasuj konto',
  default_text: 'Dezaktywuj konto',
  customized: true,
  overridden_default: 'Usuń konto',
  updated_at: '2026-01-01T00:00:00Z',
  version: 4,
};
const MISSING: TranslationValue = {
  language: 'en',
  text: '',
  default_text: '',
  customized: false,
  overridden_default: null,
  updated_at: null,
  version: null,
};
const ENTRY: TranslationKeyDetails = {
  key: 'interface.account.delete',
  source_service: 'translation-service',
  description: null,
  locked: false,
  translations: [MISSING, OUTDATED],
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
};

describe('KeyTexts', () => {
  let fixture: ComponentFixture<KeyTexts>;
  let requests: HttpTestingController;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideTranslateService(), provideHttpClient(), provideHttpClientTesting()],
    });
    requests = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(KeyTexts);
    fixture.componentRef.setInput('entry', ENTRY);
    await fixture.whenStable();
  });

  const element = (): HTMLElement => fixture.nativeElement as HTMLElement;
  const press = (label: string, root: ParentNode = element()): void =>
    [...root.querySelectorAll('button')].find(button => button.textContent.includes(label))?.click();
  const sent = (language: string): TestRequest =>
    requests.expectOne(({ url }) => url.endsWith(`/keys/interface.account.delete/languages/${language}`));

  it('keeps an outdated text by saving it as it is against the new default', async () => {
    press('interface.admin.keepMine');

    const request = sent('pl');
    expect(request.request.method).toBe('PUT');
    expect(request.request.body).toEqual({ text: 'Skasuj konto' });
    request.flush({ ...OUTDATED, overridden_default: null, version: 5 });
    await fixture.whenStable();

    expect(element().textContent).not.toContain('interface.admin.outdatedHeading');
  });

  it('gives an outdated text up for the new default', () => {
    press('interface.admin.takeNewDefault');

    expect(sent('pl').request.method).toBe('DELETE');
  });

  it('adds only a language that has no text yet', async () => {
    press('interface.admin.addLanguage');
    await fixture.whenStable();
    const offered = [...document.querySelectorAll('[role=menuitem]')].map(item => item.textContent.trim());
    expect(offered).toEqual(['interface.preferences.languages.en']);

    press('interface.preferences.languages.en', document);
    await fixture.whenStable();

    expect(element().querySelectorAll('textarea')).toHaveLength(2);
    expect(element().textContent).not.toContain('interface.admin.addLanguage');
  });
});
