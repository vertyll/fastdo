import { Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroXMark } from '@ng-icons/heroicons/outline';
import { TranslatePipe } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiFile } from '@vertyll/ui/file';
import { UiFileDrop } from '@vertyll/ui/file-drop';
import { UiBytesPipe } from '@vertyll/ui/pipes';
import { noop, Subscription } from 'rxjs';
import { Language } from '../../shared/services/language';
import { Messages } from '../../shared/services/messages';
import { FileUpload } from '../data-access/file-upload';
import { FileScopeEnum } from '../file';
import { Attachment } from './attachment';
import { UiTooltip } from '@vertyll/ui/tooltip';

const BYTES_PER_MEGABYTE = 1024 * 1024;

interface Upload {
  readonly file: File;
  readonly percent: number;
}

/** A form control for the files attached to a task or a comment: the identifiers of those stored. */
@Component({
  selector: 'app-attachments-field',
  imports: [Attachment, NgIconComponent, TranslatePipe, UiButton, UiBytesPipe, UiFile, UiFileDrop, UiTooltip],
  viewProviders: [provideIcons({ heroXMark })],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: AttachmentsField, multi: true },
    { provide: NG_VALIDATORS, useExisting: AttachmentsField, multi: true },
  ],
  templateUrl: './attachments-field.html',
  styleUrl: './attachments-field.css',
})
export class AttachmentsField implements ControlValueAccessor, Validator {
  private readonly uploads = inject(FileUpload);
  private readonly messages = inject(Messages);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly language = inject(Language);

  /** What the files are attached to, once it exists. */
  public readonly taskId = input<string>();
  public readonly most = input(4);
  public readonly mostMegabytes = input(10);
  public readonly accept = input('.pdf,.doc,.docx,.txt,.jpg,.jpeg,.png,.gif');

  protected readonly ids = signal<readonly string[]>([]);
  protected readonly uploading = signal<readonly Upload[]>([]);
  protected readonly disabled = signal(false);

  private readonly sending = new Map<File, Subscription>();

  private changed: (ids: readonly string[]) => void = noop;
  private touched: () => void = noop;
  private validityChanged: () => void = noop;

  public writeValue(ids: readonly string[] | null): void {
    this.ids.set(ids ?? []);
  }

  public registerOnChange(changed: (ids: readonly string[]) => void): void {
    this.changed = changed;
  }

  public registerOnTouched(touched: () => void): void {
    this.touched = touched;
  }

  public setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  /** A form is not saved while a file is on its way, as it would be left out. */
  public validate(): ValidationErrors | null {
    return this.uploading().length ? { uploading: 'interface.file.stillUploading' } : null;
  }

  public registerOnValidatorChange(changed: () => void): void {
    this.validityChanged = changed;
  }

  protected add(files: readonly File[]): void {
    this.touched();
    const free = this.most() - this.ids().length - this.uploading().length;
    if (files.length > free) {
      this.messages.error('interface.file.tooMany', { most: this.most() });
    }
    for (const file of files.slice(0, Math.max(free, 0))) {
      if (file.size > this.mostMegabytes() * BYTES_PER_MEGABYTE) {
        this.messages.error('interface.file.tooLarge', { name: file.name, most: this.mostMegabytes() });
      } else {
        this.upload(file);
      }
    }
  }

  protected remove(fileId: string): void {
    this.change(this.ids().filter(id => id !== fileId));
  }

  protected cancel(file: File): void {
    this.sending.get(file)?.unsubscribe();
    this.finish(file);
  }

  private upload(file: File): void {
    this.uploading.update(uploads => [...uploads, { file, percent: 0 }]);
    this.validityChanged();
    const sending = this.uploads
      .upload(file, FileScopeEnum.TASK_ATTACHMENT, this.taskId())
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: step => {
          if ('stored' in step) {
            this.finish(file);
            this.change([...this.ids(), step.stored.id]);
          } else {
            this.uploading.update(uploads =>
              uploads.map(upload => (upload.file === file ? { file, percent: step.percent } : upload)),
            );
          }
        },
        error: () => {
          this.finish(file);
          this.messages.error('interface.file.uploadFailed', { name: file.name });
        },
      });
    this.sending.set(file, sending);
  }

  private finish(file: File): void {
    this.sending.delete(file);
    this.uploading.update(uploads => uploads.filter(upload => upload.file !== file));
    this.validityChanged();
  }

  private change(ids: readonly string[]): void {
    this.ids.set(ids);
    this.changed(ids);
  }
}
