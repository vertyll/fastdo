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
    translated(translate => ({
      emptyText: translate('interface.basic.noResults'),
      removeLabel: translate('interface.basic.remove'),
    })),
  ),
  provideUiDatePanelTexts(
    translated(translate => ({
      previousLabel: translate('interface.calendar.previousMonth'),
      nextLabel: translate('interface.calendar.nextMonth'),
    })),
  ),
  provideUiDialogTexts(translated(translate => ({ closeLabel: translate('interface.basic.close') }))),
  provideUiExpandableTextTexts(
    translated(translate => ({
      moreLabel: translate('interface.basic.showMore'),
      lessLabel: translate('interface.basic.showLess'),
    })),
  ),
  provideUiFilterTexts(translated(translate => ({ emptyText: translate('interface.basic.noResults') }))),
  provideUiLoadMoreTexts(
    translated(translate => ({
      loadingLabel: translate('interface.basic.loading'),
      retryLabel: translate('interface.errors.retry'),
    })),
  ),
  provideUiLoadingTexts(translated(translate => ({ label: translate('interface.basic.loading') }))),
  provideUiPaginationTexts(
    translated(translate => ({
      previousLabel: translate('interface.paginator.previousPage'),
      nextLabel: translate('interface.paginator.nextPage'),
    })),
  ),
  provideUiPaginatorTexts(
    translated(translate => ({
      firstLabel: translate('interface.paginator.firstPage'),
      previousLabel: translate('interface.paginator.previousPage'),
      nextLabel: translate('interface.paginator.nextPage'),
      lastLabel: translate('interface.paginator.lastPage'),
      pageSizeLabel: translate('interface.paginator.itemsPerPage'),
      pageText: (page: number, pageCount: number) =>
        translate('interface.paginator.pageXOfY', { page, amountPages: pageCount }),
    })),
  ),
  provideUiPreviewTexts(
    translated(translate => ({
      previousLabel: translate('interface.image.previous'),
      nextLabel: translate('interface.image.next'),
      zoomInLabel: translate('interface.image.larger'),
      zoomOutLabel: translate('interface.image.smaller'),
      positionText: (place: number, count: number) => `${place}/${count}`,
      noPreviewText: translate('interface.image.unavailable'),
      spaceKeyLabel: translate('interface.image.space'),
      spaceKeyText: (held: boolean) => translate(held ? 'interface.image.drag' : 'interface.image.hold'),
    })),
  ),
];
