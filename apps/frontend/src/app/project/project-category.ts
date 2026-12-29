import { ObjectReference } from '../shared/utils/object-reference';
import { Translation } from './project-translation';

export interface ProjectCategory {
  id: string;
  project: ObjectReference;
  name: string;
  language: string;
  color: string;
  is_active: boolean;
  version: number | null;
}

/** A category as a form gets it: its texts in every language, beside those the reader reads. */
export type ProjectCategoryDraft = ProjectCategory & { translations: Translation[] };
