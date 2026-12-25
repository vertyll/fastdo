import { Component, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALIDATORS, NG_VALUE_ACCESSOR, ValidationErrors, Validator } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { UiAvatarPicker } from '@vertyll/ui/avatar';
import { UiButton } from '@vertyll/ui/button';
import { UiDialogs } from '@vertyll/ui/dialog';
import { catchError, finalize, firstValueFrom, of } from 'rxjs';
import { ImageSource } from '../../shared/services/image-source';
import { Messages } from '../../shared/services/messages';
import { FileUpload } from '../data-access/file-upload';
import { FileScopeEnum } from '../defs/file.defs';
import { CropImage } from './crop-image';
import { Picture } from './picture';

/** A form control for the picture of a person or a project: it is cut to a circle and stored at once. */
@Component({
  selector: 'app-image-field',
  imports: [TranslatePipe, UiAvatarPicker, UiButton],
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: ImageField, multi: true },
    { provide: NG_VALIDATORS, useExisting: ImageField, multi: true },
  ],
  templateUrl: './image-field.html',
  styleUrl: './image-field.css',
})
export class ImageField implements ControlValueAccessor, Validator {
  private readonly dialogs = inject(UiDialogs);
  private readonly uploads = inject(FileUpload);
  private readonly messages = inject(Messages);
  private readonly images = inject(ImageSource);

  /** Whose picture it is; its first letters stand in until there is one. */
  public readonly name = input.required<string>();
  public readonly scope = input.required<FileScopeEnum>();
  public readonly scopeId = input<string>();

  protected readonly fileId = signal<string | null>(null);
  protected readonly uploading = signal(false);
  protected readonly disabled = signal(false);

  protected readonly url = rxResource({
    params: () => this.fileId() ?? undefined,
    stream: ({ params }) => this.images.urlOf(params).pipe(catchError(() => of(null))),
  });

  private changed: (fileId: string | null) => void = () => {};
  private touched: () => void = () => {};
  private validityChanged: () => void = () => {};

  public writeValue(fileId: string | null): void {
    this.fileId.set(fileId);
  }

  public registerOnChange(changed: (fileId: string | null) => void): void {
    this.changed = changed;
  }

  public registerOnTouched(touched: () => void): void {
    this.touched = touched;
  }

  public setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
  }

  public validate(): ValidationErrors | null {
    return this.uploading() ? { uploading: 'interface.file.still_uploading' } : null;
  }

  public registerOnValidatorChange(changed: () => void): void {
    this.validityChanged = changed;
  }

  protected show(url: string): void {
    this.dialogs.open(Picture, { data: { name: this.name(), url, ending: 'png' }, width: '40rem' });
  }

  protected async choose(file: File): Promise<void> {
    this.touched();
    const cropped = await firstValueFrom(this.dialogs.open<File>(CropImage, { data: file }).closed);
    if (cropped) {
      this.upload(cropped);
    }
  }

  protected remove(): void {
    this.touched();
    this.change(null);
  }

  private upload(file: File): void {
    this.setUploading(true);
    this.uploads
      .upload(file, this.scope(), this.scopeId())
      .pipe(finalize(() => this.setUploading(false)))
      .subscribe({
        next: step => {
          if ('stored' in step) {
            this.change(step.stored.id);
          }
        },
        error: () => this.messages.error('interface.file.upload_failed', { name: file.name }),
      });
  }

  private setUploading(uploading: boolean): void {
    this.uploading.set(uploading);
    this.validityChanged();
  }

  private change(fileId: string | null): void {
    this.fileId.set(fileId);
    this.changed(fileId);
  }
}
