import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiChoice, UiSwitch } from '@vertyll/ui/choice';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiFormGrid, UiFormSection, UiFormWide } from '@vertyll/ui/form-layout';
import { UiSelect } from '@vertyll/ui/select';
import { ImageField } from '../../file/components/image-field';
import { FileScopeEnum } from '../../file/defs/file.defs';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { Language } from '../../shared/services/language';
import { ProjectTypeApi } from '../data-access/project-type-api';
import { EstimationUnitEnum } from '../defs/project.defs';
import { ProjectForm } from '../utils/project-form';
import { LabelList } from './label-list';
import { translatedOptions } from '../../shared/utils/translated-options';

/** The fields of a project, for a new one as for its settings. */
@Component({
  selector: 'app-project-fields',
  imports: [
    FieldErrorPipe,
    ImageField,
    LabelList,
    ReactiveFormsModule,
    TranslatePipe,
    UiChoice,
    UiField,
    UiFormGrid,
    UiFormSection,
    UiFormWide,
    UiInput,
    UiSelect,
    UiSwitch,
  ],
  templateUrl: './project-fields.html',
  styleUrl: './project-fields.css',
})
export class ProjectFields {
  private readonly typesApi = inject(ProjectTypeApi);
  private readonly language = inject(Language);
  private readonly translate = inject(TranslateService);

  public readonly form = input.required<ProjectForm>();
  public readonly projectId = input<string>();

  protected readonly scopes = FileScopeEnum;

  private readonly types = rxResource({
    params: () => this.language.current(),
    stream: () => this.typesApi.getAll(),
  });
  protected readonly units = computed(() =>
    translatedOptions(this.translate, 'interface.project.estimation_units', Object.values(EstimationUnitEnum)),
  );
  protected readonly typeOptions = computed(() =>
    (this.types.hasValue() ? this.types.value() : []).map(({ id, name, description }) => ({
      value: id,
      label: name,
      description: description ?? undefined,
    })),
  );
}
