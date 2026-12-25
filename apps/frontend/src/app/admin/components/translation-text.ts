import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
  viewChild,
  WritableSignal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors } from '@angular/forms';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiAlert } from '@vertyll/ui/alert';
import { UiButton } from '@vertyll/ui/button';
import { UiField, UiInput } from '@vertyll/ui/field';
import { finalize, Observable } from 'rxjs';
import { IcuPattern } from '../../core/i18n/icu-pattern';
import { FieldErrorPipe, OwnError } from '../../shared/pipes/field-error-pipe';
import { Messages } from '../../shared/services/messages';
import { showInvalid } from '../../shared/utils/form-errors';
import { TranslationAdminApi } from '../data-access/translation-admin-api';
import { TranslationValue } from '../defs/translation.defs';

/** What a key says in one language: worded, given back its default, or kept once that default has changed. */
@Component({
  selector: 'app-translation-text',
  imports: [FieldErrorPipe, ReactiveFormsModule, TranslatePipe, UiAlert, UiButton, UiField, UiInput],
  templateUrl: './translation-text.html',
  styleUrl: './translation-text.css',
})
export class TranslationText {
  private readonly api = inject(TranslationAdminApi);
  private readonly messages = inject(Messages);
  private readonly translate = inject(TranslateService);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;

  public readonly key = input.required<string>();
  public readonly language = input.required<string>();
  public readonly value = input<TranslationValue>();
  /** The arguments the code fills the text in with, such as `name` of `{name}`. */
  public readonly knownArguments = input.required<ReadonlySet<string>>();
  /** Whether the language has just been added, so what follows is typing its text. */
  public readonly begun = input(false);

  /** The value as the back end has it once a text was kept. */
  public readonly kept = output<TranslationValue>();

  private readonly field = viewChild.required<string, ElementRef<HTMLTextAreaElement>>('field', { read: ElementRef });
  protected readonly text = new FormControl('', {
    nonNullable: true,
    validators: control => this.mistakeIn(control),
  });
  protected readonly form = new FormGroup({ text: this.text });
  private readonly typed = toSignal(this.text.valueChanges, { initialValue: '' });

  protected readonly saving = signal(false);
  protected readonly confirming = signal(false);
  protected readonly restoring = signal(false);

  private readonly current = computed(() => this.value()?.effectiveValue ?? '');
  protected readonly default = computed(() => this.value()?.defaultValue ?? '');
  protected readonly changed = computed(() => this.typed() !== this.current());
  protected readonly hint = computed(() =>
    this.default()
      ? this.translate.instant('interface.admin.default_is', { text: this.default() })
      : this.translate.instant('interface.admin.no_default'),
  );

  constructor() {
    effect(() => this.show(this.current()));
    afterNextRender(() => {
      if (this.begun()) {
        this.field().nativeElement.focus();
      }
    });
  }

  protected save(): void {
    if (this.form.invalid) {
      showInvalid(this.form, this.host);
      return;
    }
    this.override(this.text.value, this.saving);
  }

  /** The text as it is, not as it is being typed, saved anew is one written against the new default. */
  protected confirm(): void {
    this.override(this.current(), this.confirming);
  }

  protected restore(): void {
    const done = this.default() ? 'interface.admin.default_restored' : 'interface.admin.translation_removed';
    this.keep(this.api.clearOverride(this.key(), this.language()), this.restoring, done);
  }

  private show(text: string): void {
    untracked(() => this.form.reset({ text }));
  }

  private override(text: string, busy: WritableSignal<boolean>): void {
    const change = this.api.override(this.key(), this.language(), text, this.value()?.version ?? null);
    this.keep(change, busy, 'interface.admin.translation_saved');
  }

  private keep(change: Observable<TranslationValue>, busy: WritableSignal<boolean>, done: string): void {
    busy.set(true);
    change.pipe(finalize(() => busy.set(false))).subscribe({
      next: value => {
        this.kept.emit(value);
        this.messages.success(done);
      },
      error: () => {},
    });
  }

  /** Checks what the back end does too, so a text it would refuse is not sent. */
  private mistakeIn({ value }: AbstractControl<string>): ValidationErrors | null {
    if (!value.trim()) {
      return { required: true };
    }
    const pattern = IcuPattern.parse(value, this.language());
    if (!pattern) {
      return { pattern: 'interface.admin.invalid_pattern' };
    }
    const forms = pattern.requiredPluralForms();
    if (forms) {
      return { forms: { key: 'interface.admin.plural_forms', params: { forms } } satisfies OwnError };
    }
    const names = [...pattern.arguments()]
      .filter(name => !this.knownArguments().has(name))
      .sort((a, b) => a.localeCompare(b))
      .map(name => `{${name}}`)
      .join(', ');
    return names
      ? { unknown: { key: 'interface.admin.unknown_placeholders', params: { names } } satisfies OwnError }
      : null;
  }
}
