import { WritableSignal } from '@angular/core';
import { isUiArrangeOrder, type UiArrangePlace } from '@vertyll/ui/arrange-list';
import { storedSignal } from '@vertyll/ui/utilities';

/** The order a person gave the filters or the columns of a list, kept in the browser; `undefined` until they do. */
export function customOrder(name: string): WritableSignal<readonly UiArrangePlace[] | undefined> {
  return storedSignal<readonly UiArrangePlace[] | undefined>(`order_${name}`, undefined, isUiArrangeOrder);
}
