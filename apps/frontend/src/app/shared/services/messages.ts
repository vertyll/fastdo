import { Injectable, inject } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { UiToasts } from '@vertyll/ui/toast';

const ERROR_SHOWN_FOR = 8_000;
const FALLBACK = 'interface.errors.unexpected';

/** Short messages about what has just happened, by their translation keys. */
@Injectable({ providedIn: 'root' })
export class Messages {
  private readonly toasts = inject(UiToasts);
  private readonly translate = inject(TranslateService);

  public success(key: string, params?: Record<string, unknown>): void {
    this.toasts.show({ text: this.translate.instant(key, params), tone: 'success' });
  }

  /** Says what failed; a key without a translation, such as one from a newer back end, becomes a general message. */
  public error(key: string, params?: Record<string, unknown>): void {
    const translated: string = this.translate.instant(key, params);
    const text: string = translated === key ? this.translate.instant(FALLBACK) : translated;
    // A page loads several things at once, and when the back end is away each of them fails with the same words.
    if (!this.toasts.shown().some(toast => toast.text === text)) {
      this.toasts.show({ text, tone: 'danger', duration: ERROR_SHOWN_FOR });
    }
  }
}
