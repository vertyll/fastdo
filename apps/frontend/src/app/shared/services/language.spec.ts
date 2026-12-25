import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { TranslateLoader, TranslateService } from '@ngx-translate/core';
import { UiToasts } from '@vertyll/ui/toast';
import { firstValueFrom, of, Subject, throwError } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { SELECTED_LANGUAGE_KEY } from '../../app.constants';
import { environment } from '../../../environments/environment';
import { Language } from './language';
import { LocalStorage } from './local-storage';

describe('Language', () => {
  let service: Language;
  let document: Document;
  const use = vi.fn();
  const instant = (key: string): string => key;
  const set = vi.fn();
  const getTranslation = vi.fn();
  const setTranslation = vi.fn();
  const resetLang = vi.fn();
  const getLangs = (): string[] => ['pl', 'en'];

  beforeEach(() => {
    use.mockReset().mockReturnValue(of({}));
    set.mockClear();
    TestBed.configureTestingModule({
      providers: [
        { provide: TranslateService, useValue: { use, instant, setTranslation, resetLang, getLangs } },
        { provide: TranslateLoader, useValue: { getTranslation } },
        { provide: LocalStorage, useValue: { set } },
      ],
    });
    service = TestBed.inject(Language);
    document = TestBed.inject(DOCUMENT);
  });

  it('keeps the texts on screen until the changed ones have come, and forgets those of the other language', () => {
    const texts = new Subject<Record<string, string>>();
    getTranslation.mockReturnValue(texts);
    service.start('pl').subscribe();

    service.reload();
    expect([setTranslation, resetLang].map(({ mock }) => mock.calls.length)).toEqual([0, 0]);

    texts.next({ 'task.title': 'Tytuł' });
    expect(setTranslation).toHaveBeenCalledWith('pl', { 'task.title': 'Tytuł' });
    expect(resetLang.mock.calls).toEqual([['en']]);
  });

  it('names the language it starts in on the page', () => {
    service.start('en').subscribe();

    expect(document.documentElement.lang).toBe('en');
    expect(use).toHaveBeenCalledWith('en');
    expect(set).toHaveBeenCalledWith(SELECTED_LANGUAGE_KEY, 'en');
    expect(service.current()).toBe('en');
  });

  it('writes dates as they are written in Poland and in the United States', () => {
    const locales = environment.availableLanguages.map(language => {
      service.start(language).subscribe();
      return service.locale();
    });

    expect(locales).toEqual(['pl-PL', 'en-US']);
  });

  it('follows the language the reader chooses, and announces it', async () => {
    service.start('pl').subscribe();
    const chosen = firstValueFrom(service.chosen$);

    service.choose('en');

    expect(document.documentElement.lang).toBe('en');
    expect(await chosen).toBe('en');
  });

  it('stays in its language and says so when the texts of the chosen one do not come', () => {
    service.start('pl').subscribe();
    use.mockReturnValue(throwError(() => new Error('unreachable')));

    service.choose('en');

    expect(service.current()).toBe('pl');
    expect(document.documentElement.lang).toBe('pl');
    expect(TestBed.inject(UiToasts).shown()).toHaveLength(1);
  });
});
