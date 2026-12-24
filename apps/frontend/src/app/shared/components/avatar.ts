import { Component, inject, input } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { UiAvatar } from '@vertyll/ui/avatar';
import { catchError, of } from 'rxjs';
import { ImageSource } from '../services/image-source';

/** The picture of a person or a project, or the first letters of its name while there is none. */
@Component({
  selector: 'app-avatar',
  imports: [UiAvatar],
  template: `<ui-avatar [name]="name()" [src]="url.value() ?? undefined" />`,
})
export class Avatar {
  private readonly images = inject(ImageSource);

  public readonly name = input.required<string>();
  public readonly fileId = input<string | null>(null);

  protected readonly url = rxResource({
    params: () => this.fileId() ?? undefined,
    stream: ({ params }) => this.images.urlOf(params).pipe(catchError(() => of(null))),
  });
}
