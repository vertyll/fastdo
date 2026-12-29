import { FormArray, FormControl, FormGroup, FormRecord, Validators } from '@angular/forms';
import { environment } from '../../../environments/environment';
import { EstimationUnitEnum, ProjectDraft } from '../project';
import { StatusStageEnum } from '../project-status';
import { Translation } from '../project-translation';

const LEAST_NAME = 3;
const MOST_NAME = 255;
const MOST_DESCRIPTION = 5000;

export const NEW_CATEGORY_COLOR = '#3B82F6';
export const NEW_STATUS_COLOR = '#64748B';

/** A status or a category in the form; one that is not stored yet has no identifier. */
export type LabelForm = FormGroup<{
  id: FormControl<string | null>;
  /** The name in each language, by its code. */
  names: FormRecord<FormControl<string>>;
  color: FormControl<string>;
}>;
export type StatusForm = FormGroup<LabelForm['controls'] & { stage: FormControl<StatusStageEnum> }>;

export type ProjectForm = FormGroup<{
  name: FormControl<string>;
  description: FormControl<string>;
  typeId: FormControl<string>;
  estimation_unit: FormControl<EstimationUnitEnum>;
  hidden_work_log_enabled: FormControl<boolean>;
  work_log_description_required: FormControl<boolean>;
  iconFileId: FormControl<string | null>;
  statuses: FormArray<StatusForm>;
  categories: FormArray<LabelForm>;
}>;

export function projectForm(draft?: ProjectDraft): ProjectForm {
  const { project, statuses = [], categories = [] } = draft ?? {};
  return new FormGroup({
    name: text(project?.name ?? '', LEAST_NAME, MOST_NAME),
    description: new FormControl(project?.description ?? '', {
      nonNullable: true,
      validators: Validators.maxLength(MOST_DESCRIPTION),
    }),
    typeId: new FormControl(project?.type?.id ?? '', { nonNullable: true }),
    estimation_unit: new FormControl(project?.estimation_unit ?? EstimationUnitEnum.STORY_POINTS, {
      nonNullable: true,
    }),
    hidden_work_log_enabled: new FormControl(project?.hidden_work_log_enabled ?? false, { nonNullable: true }),
    work_log_description_required: new FormControl(project?.work_log_description_required ?? false, {
      nonNullable: true,
    }),
    iconFileId: new FormControl(project?.icon?.id ?? null),
    statuses: new FormArray(
      statuses.map(({ id, translations, color, stage }) =>
        statusForm({ id, names: namesOf(translations), color, stage }),
      ),
    ),
    categories: new FormArray(
      categories.map(({ id, translations, color }) => categoryForm({ id, names: namesOf(translations), color })),
    ),
  });
}

export function categoryForm({
  id = null,
  names = {},
  color = NEW_CATEGORY_COLOR,
}: Partial<LabelValue> = {}): LabelForm {
  return new FormGroup(labelControls({ id, names, color }));
}

export function statusForm({
  id = null,
  names = {},
  color = NEW_STATUS_COLOR,
  stage = StatusStageEnum.TODO,
}: Partial<StatusValue> = {}): StatusForm {
  return new FormGroup({
    ...labelControls({ id, names, color }),
    stage: new FormControl(stage, { nonNullable: true }),
  });
}

interface LabelValue {
  readonly id: string | null;
  readonly names: Readonly<Record<string, string>>;
  readonly color: string;
}

interface StatusValue extends LabelValue {
  readonly stage: StatusStageEnum;
}

function labelControls({ id, names, color }: LabelValue): LabelForm['controls'] {
  return {
    id: new FormControl(id),
    names: new FormRecord(
      Object.fromEntries(
        environment.availableLanguages.map(language => [language, text(names[language] ?? '', 1, MOST_NAME)]),
      ),
    ),
    color: new FormControl(color, { nonNullable: true, validators: Validators.required }),
  };
}

function text(value: string, least: number, most: number): FormControl<string> {
  return new FormControl(value, {
    nonNullable: true,
    validators: [Validators.required, Validators.minLength(least), Validators.maxLength(most)],
  });
}

/** The names in every language as the server takes them; what else was said of them, such as a description, stays. */
export function translationsOf(
  names: Readonly<Record<string, string>>,
  existing: readonly Translation[] = [],
): Translation[] {
  const others = existing.filter(({ language }) => !(language in names));
  const named = Object.entries(names).map(([language, name]) => ({
    ...existing.find(translation => translation.language === language),
    language,
    name: name.trim(),
  }));
  return [...others, ...named];
}

/** The name in each language, from what the server keeps; empty where there is none yet. */
export function namesOf(translations: readonly Translation[]): Record<string, string> {
  return Object.fromEntries(
    environment.availableLanguages.map(language => [
      language,
      translations.find(translation => translation.language === language)?.name ?? '',
    ]),
  );
}
