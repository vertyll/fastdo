import { Component, computed, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { heroArrowDownTray } from '@ng-icons/heroicons/outline';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { UiButton } from '@vertyll/ui/button';
import { UiFile } from '@vertyll/ui/file';
import { UiBytesPipe } from '@vertyll/ui/pipes';
import { catchError, map, of } from 'rxjs';
import { Language } from '../../shared/services/language';
import { ImageSource } from '../../shared/services/image-source';
import { latest } from '../../shared/utils/latest';
import { StoredFiles } from '../data-access/stored-files';
import { UiTooltip } from '@vertyll/ui/tooltip';

/** A stored file with its name, size and, for an image, a small picture; what else is done with it goes inside. */
@Component({
  selector: 'app-attachment',
  imports: [NgIconComponent, TranslatePipe, UiButton, UiBytesPipe, UiFile, UiTooltip],
  viewProviders: [provideIcons({ heroArrowDownTray })],
  templateUrl: './attachment.html',
})
export class Attachment {
  private readonly images = inject(ImageSource);
  private readonly translate = inject(TranslateService);

  protected readonly files = inject(StoredFiles);
  protected readonly language = inject(Language);

  public readonly fileId = input.required<string>();

  private readonly resource = rxResource({
    params: () => this.fileId(),
    stream: ({ params }) =>
      this.files.get(params).pipe(
        map(({ original_name, size_bytes, content_type }) => ({ name: original_name, size: size_bytes, content_type })),
        catchError(() => of(null)),
      ),
  });
  protected readonly file = latest(this.resource);
  protected readonly name = computed(() => this.file()?.name ?? this.translate.instant('interface.file.attachment'));

  protected readonly picture = rxResource({
    params: () => (this.file()?.content_type.startsWith('image/') ? this.fileId() : undefined),
    stream: ({ params }) => this.images.urlOf(params).pipe(catchError(() => of(null))),
  });
}
