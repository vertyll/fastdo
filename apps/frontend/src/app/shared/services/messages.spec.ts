import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { UiToasts } from '@vertyll/ui/toast';
import { Messages } from './messages';

describe('Messages', () => {
  const known: Record<string, string> = { 'Errors.unexpected': 'Something went wrong', 'Task.gone': 'It is gone' };

  function setUp(): { messages: Messages; texts: () => string[] } {
    TestBed.configureTestingModule({
      providers: [{ provide: TranslateService, useValue: { instant: (key: string) => known[key] ?? key } }],
    });
    const toasts = TestBed.inject(UiToasts);
    return { messages: TestBed.inject(Messages), texts: () => toasts.shown().map(({ text }) => text) };
  }

  it('says the same failure once while it is shown', () => {
    const { messages, texts } = setUp();
    messages.error('Errors.unexpected');
    messages.error('Errors.unexpected');
    messages.error('Task.gone');

    expect(texts()).toEqual(['Something went wrong', 'It is gone']);
  });

  it('gives a general message for a key it does not know', () => {
    const { messages, texts } = setUp();
    messages.error('Errors.newer');

    expect(texts()).toEqual(['Something went wrong']);
  });
});
