import { computed, inject, type Provider, type Signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  provideUiComboboxTexts,
  provideUiDatePanelTexts,
  provideUiDialogTexts,
  provideUiExpandableTextTexts,
  provideUiFilterTexts,
  provideUiLoadMoreTexts,
  provideUiLoadingTexts,
  provideUiPaginationTexts,
  provideUiPaginatorTexts,
  provideUiPreviewTexts,
} from '@vertyll/ui/texts';

type Translate = (key: string, params?: Record<string, unknown>) => string;

/** Texts that follow the language: they are read anew once its translations change. */
function translated<T>(read: (translate: Translate) => T): () => Signal<T> {
  return () => {
    const service = inject(TranslateService);
    return computed(() => read((key, params) => service.instant(key, params)));
  };
}

/** The texts of the library's components that are the same wherever they stand. */
export const uiTexts: Provider[] = [
  provideUiComboboxTexts(
    translated(translate => ({ emptyText: translate('Basic.noResults'), removeLabel: translate('Basic.remove') })),
  ),
  provideUiDatePanelTexts(
    translated(translate => ({
      previousLabel: translate('Calendar.previousMonth'),
      nextLabel: translate('Calendar.nextMonth'),
    })),
  ),
  provideUiDialogTexts(translated(translate => ({ closeLabel: translate('Basic.close') }))),
  provideUiExpandableTextTexts(
    translated(translate => ({ moreLabel: translate('Basic.showMore'), lessLabel: translate('Basic.showLess') })),
  ),
  provideUiFilterTexts(translated(translate => ({ emptyText: translate('Basic.noResults') }))),
  provideUiLoadMoreTexts(
    translated(translate => ({ loadingLabel: translate('Basic.loading'), retryLabel: translate('Errors.retry') })),
  ),
  provideUiLoadingTexts(translated(translate => ({ label: translate('Basic.loading') }))),
  provideUiPaginationTexts(
    translated(translate => ({
      previousLabel: translate('Paginator.previousPage'),
      nextLabel: translate('Paginator.nextPage'),
    })),
  ),
  provideUiPaginatorTexts(
    translated(translate => ({
      firstLabel: translate('Paginator.firstPage'),
      previousLabel: translate('Paginator.previousPage'),
      nextLabel: translate('Paginator.nextPage'),
      lastLabel: translate('Paginator.lastPage'),
      pageSizeLabel: translate('Paginator.itemsPerPage'),
      pageText: (page: number, pageCount: number) => translate('Paginator.pageXOfY', { page, amountPages: pageCount }),
    })),
  ),
  provideUiPreviewTexts(
    translated(translate => ({
      previousLabel: translate('Image.previous'),
      nextLabel: translate('Image.next'),
      zoomInLabel: translate('Image.larger'),
      zoomOutLabel: translate('Image.smaller'),
      positionText: (place: number, count: number) => `${place}/${count}`,
      noPreviewText: translate('Image.unavailable'),
      spaceKeyLabel: translate('Image.space'),
      spaceKeyText: (held: boolean) => translate(held ? 'Image.drag' : 'Image.hold'),
    })),
  ),
];
