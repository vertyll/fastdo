export type TranslationValue = {
  language: string;
  /** Empty where there is none yet. */
  text: string;
  defaultText: string;
  /** Whether an administrator has worded it differently from the default. */
  customized: boolean;
  /** The default it was written against, once there is another; it may have been empty. */
  overriddenDefault: string | null;
  updatedAt: string | null;
  version: number | null;
};

export type TranslationKeyDetails = {
  key: string;
  sourceService: string;
  description: string | null;
  /** Nobody may reword it: it changes only with the code. */
  locked: boolean;
  /** One for every language the back end serves. */
  translations: TranslationValue[];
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
