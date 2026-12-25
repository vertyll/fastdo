import { TranslationKeyDetails } from '../defs/translation.defs';

/** The languages the back end serves, whether the key has a text in them or not. */
export function languagesOf({ values, missingLanguages }: TranslationKeyDetails): string[] {
  const languages = new Set([...values.map(({ language }) => language), ...missingLanguages]);
  return [...languages].sort((a, b) => a.localeCompare(b));
}
