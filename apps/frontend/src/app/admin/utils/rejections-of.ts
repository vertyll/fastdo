import { errorParamsOf } from '../../shared/utils/api-error.utils';
import { RejectedTranslation } from '../defs/translation.defs';

/** What is wrong with each row of a spreadsheet; empty when the back end refused it for another reason. */
export function rejectionsOf(error: unknown): RejectedTranslation[] {
  const { rejections } = errorParamsOf(error);
  return Array.isArray(rejections) ? (rejections as RejectedTranslation[]) : [];
}
