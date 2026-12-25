export type TranslationValue = {
  language: string;
  defaultValue: string | null;
  overrideValue: string | null;
  effectiveValue: string | null;
  isOverridden: boolean;
  /** The default the override was written against. */
  overriddenDefault: string | null;
  /** Whether the default has changed since. */
  isOutdated: boolean;
  updatedAt: string;
  version: number | null;
};

export type TranslationKeyDetails = {
  key: string;
  sourceService: string;
  description: string | null;
  /** Nobody may reword it: it changes only with the code. */
  locked: boolean;
  values: TranslationValue[];
  missingLanguages: string[];
  createdAt: string;
  updatedAt: string;
};

export type ImportResult = {
  updated: number;
  unchanged: number;
};

/** What is wrong with a row of a spreadsheet, as a message of the catalogue. */
export type RejectedTranslation = {
  row: number;
  key: string;
  /** None when it concerns the whole row. */
  language: string | null;
  code: string;
  params: Record<string, unknown>;
};

/** What to look for in the catalogue; a key is found when any of its languages is so. */
export const TRANSLATION_STATUSES = ['MISSING', 'OUTDATED', 'OVERRIDDEN'] as const;
export type TranslationStatus = (typeof TRANSLATION_STATUSES)[number];

export type TranslationSearchParams = {
  searchTerm?: string;
  sourceService?: string;
  status?: TranslationStatus;
  page?: number;
  size?: number;
};
