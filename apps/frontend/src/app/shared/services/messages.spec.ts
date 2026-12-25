import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { UiToasts } from '@vertyll/ui/toast';
import { Messages } from './messages';

describe('Messages', () => {
  const known: Record<string, string> = {
    'interface.errors.unexpected': 'Something went wrong',
    'task.gone': 'It is gone',
  };

  function setUp(): { messages: Messages; texts: () => string[] } {
    TestBed.configureTestingModule({
      providers: [{ provide: TranslateService, useValue: { instant: (key: string) => known[key] ?? key } }],
    });
    const toasts = TestBed.inject(UiToasts);
    return { messages: TestBed.inject(Messages), texts: () => toasts.shown().map(({ text }) => text) };
  }

  it('says the same failure once while it is shown', () => {
    const { messages, texts } = setUp();
    messages.error('interface.errors.unexpected');
    messages.error('interface.errors.unexpected');
    messages.error('task.gone');

    expect(texts()).toEqual(['Something went wrong', 'It is gone']);
  });

  it('gives a general message for a key it does not know', () => {
    const { messages, texts } = setUp();
    messages.error('task.newer');

    expect(texts()).toEqual(['Something went wrong']);
  });
});
