export type TranslationValue = {
  language: string;
  defaultValue: string | null;
  overrideValue: string | null;
  effectiveValue: string | null;
  isOverridden: boolean;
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

export type TranslationSearchParams = {
  searchTerm?: string;
  sourceService?: string;
  onlyMissing?: boolean;
  page?: number;
  size?: number;
};
