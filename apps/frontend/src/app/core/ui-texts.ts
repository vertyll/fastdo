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
      emptyText: translate('interface.basic.no_results'),
      removeLabel: translate('interface.basic.remove'),
    })),
  ),
  provideUiDatePanelTexts(
    translated(translate => ({
      previousLabel: translate('interface.calendar.previous_month'),
      nextLabel: translate('interface.calendar.next_month'),
    })),
  ),
  provideUiDialogTexts(translated(translate => ({ closeLabel: translate('interface.basic.close') }))),
  provideUiExpandableTextTexts(
    translated(translate => ({
      moreLabel: translate('interface.basic.show_more'),
      lessLabel: translate('interface.basic.show_less'),
    })),
  ),
  provideUiFilterTexts(translated(translate => ({ emptyText: translate('interface.basic.no_results') }))),
  provideUiLoadMoreTexts(
    translated(translate => ({
      loadingLabel: translate('interface.basic.loading'),
      retryLabel: translate('interface.errors.retry'),
    })),
  ),
  provideUiLoadingTexts(translated(translate => ({ label: translate('interface.basic.loading') }))),
  provideUiPaginationTexts(
    translated(translate => ({
      previousLabel: translate('interface.paginator.previous_page'),
      nextLabel: translate('interface.paginator.next_page'),
    })),
  ),
  provideUiPaginatorTexts(
    translated(translate => ({
      firstLabel: translate('interface.paginator.first_page'),
      previousLabel: translate('interface.paginator.previous_page'),
      nextLabel: translate('interface.paginator.next_page'),
      lastLabel: translate('interface.paginator.last_page'),
      pageSizeLabel: translate('interface.paginator.items_per_page'),
      pageText: (page: number, pageCount: number) =>
        translate('interface.paginator.page_x_of_y', { page, amountPages: pageCount }),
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
