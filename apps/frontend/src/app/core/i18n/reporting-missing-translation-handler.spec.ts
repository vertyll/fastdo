import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideMissingTranslationHandler, provideTranslateService, TranslateService } from '@ngx-translate/core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ReportingMissingTranslationHandler } from './reporting-missing-translation-handler';

describe('ReportingMissingTranslationHandler', () => {
  let translate: TranslateService;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideTranslateService(),
        provideMissingTranslationHandler(ReportingMissingTranslationHandler),
      ],
    });
    translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { Task: { title: 'Title' } });
    translate.setTranslation('pl', { Task: {} });
    warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  });

  afterEach(() => warn.mockRestore());

  it('shows a missing key as the key, not the text of another language', () => {
    translate.use('pl');
    expect(translate.instant('interface.task.title')).toBe('interface.task.title');
  });

  it('reports a missing key once per language', () => {
    translate.use('pl');
    translate.instant('interface.task.title');
    translate.instant('interface.task.title');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledWith('The pl catalogue has no translation for "interface.task.title"');
  });
});
