import { computed, inject, type Provider, type Signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import {
  provideUiArrangeTexts,
  provideUiComboboxTexts,
  provideUiDatePanelTexts,
  provideUiDialogTexts,
  provideUiExpandableTextTexts,
  provideUiFilterBarTexts,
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
  provideUiArrangeTexts(
    translated(translate => ({
      resetLabel: translate('interface.arrange.restoreDefault'),
      doneLabel: translate('interface.arrange.done'),
      moveText: (name: string) => translate('interface.arrange.move', { name }),
      showText: (name: string) => translate('interface.arrange.show', { name }),
      hideText: (name: string) => translate('interface.arrange.hide', { name }),
      positionText: (position: number, count: number) => translate('interface.arrange.position', { position, count }),
    })),
  ),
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
  provideUiFilterBarTexts(
    translated(translate => ({
      filtersLabel: translate('interface.filters.label'),
      clearAllLabel: translate('interface.filters.clearFilters'),
      doneLabel: translate('interface.filters.showResults'),
      removeText: (filter: string) => translate('interface.filters.remove', { filter }),
      customizeLabel: translate('interface.filters.customize'),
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
