import { TranslateService } from '@ngx-translate/core';

export interface TranslatedOption<T extends string> {
  readonly value: T;
  readonly label: string;
}

/** The values of an enumeration to choose from, each named by its translation under the prefix. */
export function translatedOptions<T extends string>(
  translate: TranslateService,
  prefix: string,
  values: readonly T[],
): TranslatedOption<T>[] {
  return values.map(value => ({ value, label: translate.instant(`${prefix}.${value.toLowerCase()}`) }));
}
