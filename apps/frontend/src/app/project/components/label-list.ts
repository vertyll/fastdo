import { afterNextRender, Component, computed, ElementRef, inject, Injector, input } from '@angular/core';
import { FormArray, ReactiveFormsModule } from '@angular/forms';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroPlus, heroTrash } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiColorPicker } from '@vertyll/ui/color-picker';
import { UiField, UiInput } from '@vertyll/ui/field';
import { UiList, UiListItem } from '@vertyll/ui/list';
import { UiScrollArea } from '@vertyll/ui/scroll-area';
import { UiSelect } from '@vertyll/ui/select';
import { UiSortable, UiSortableHandle, UiSortableItem, UiSortMove, UiSortPlace } from '@vertyll/ui/sortable';
import { LABEL_COLORS } from '../../shared/components/label-colors';
import { environment } from '../../../environments/environment';
import { FieldErrorPipe } from '../../shared/pipes/field-error-pipe';
import { Language } from '../../shared/services/language';
import { StatusStageEnum } from '../project-status';
import { categoryForm, LabelForm, StatusForm, statusForm } from '../utils/project-form';
import { translatedOptions } from '../../shared/utils/translated-options';
import { UiTooltip } from '@vertyll/ui/tooltip';

/** The statuses or the categories of a project in its form. Statuses have a stage and an order, that of the board. */
@Component({
  selector: 'app-label-list',
  imports: [
    FieldErrorPipe,
    NgIconComponent,
    ReactiveFormsModule,
    TranslatePipe,
    UiButton,
    UiColorPicker,
    UiField,
    UiInput,
    UiList,
    UiListItem,
    UiScrollArea,
    UiSelect,
    UiSortable,
    UiSortableHandle,
    UiSortableItem,
    UiTooltip,
  ],
  viewProviders: [provideIcons({ heroPlus, heroTrash })],
  templateUrl: './label-list.html',
  styleUrl: './label-list.css',
})
export class LabelList {
  private readonly translate = inject(TranslateService);
  private readonly language = inject(Language);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  public readonly statuses = input<FormArray<StatusForm>>();
  public readonly categories = input<FormArray<LabelForm>>();

  protected readonly kind = computed(() => (this.statuses() ? 'status' : 'category'));
  protected readonly colors = computed(() =>
    LABEL_COLORS.map(({ value, label }) => ({ value, label: this.translate.instant(label) })),
  );
  protected readonly stages = computed(() =>
    translatedOptions(this.translate, 'interface.project.stages', Object.values(StatusStageEnum)),
  );
  protected readonly positionText = ({ index }: UiSortPlace, count: number): string =>
    this.translate.instant('interface.project.placed', { place: index + 1, count });

  protected readonly languages = environment.availableLanguages;

  /** What a row is called to a screen reader. */
  protected nameOf(row: LabelForm | StatusForm): string {
    return row.controls.names.controls[this.language.current()].value;
  }

  protected rows(): readonly (LabelForm | StatusForm)[] {
    return this.statuses()?.controls ?? this.categories()?.controls ?? [];
  }

  protected add(): void {
    this.statuses()?.push(statusForm());
    this.categories()?.push(categoryForm());
    // The new row is at the end of a list that may scroll.
    afterNextRender(() => this.focusLast(), { injector: this.injector });
  }

  protected remove(index: number): void {
    (this.statuses() ?? this.categories())?.removeAt(index);
  }

  protected move({ from, to }: UiSortMove): void {
    const statuses = this.statuses();
    if (statuses) {
      const moved = statuses.at(from.index);
      statuses.removeAt(from.index);
      statuses.insert(to.index, moved);
    }
  }

  private focusLast(): void {
    this.host.querySelector<HTMLElement>('ui-list-item:last-child input')?.focus();
  }
}
