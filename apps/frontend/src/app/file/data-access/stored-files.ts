import { inject, Injectable } from '@angular/core';
import { catchError, Observable, shareReplay, throwError } from 'rxjs';
import { StoredFile } from '../defs/file.defs';
import { FileApi } from './file-api';

/** What is known of the files that are stored. A file never changes, so each is asked about once. */
@Injectable({ providedIn: 'root' })
export class StoredFiles {
  private readonly api = inject(FileApi);
  private readonly known = new Map<string, Observable<StoredFile>>();

  public get(fileId: string): Observable<StoredFile> {
    let file$ = this.known.get(fileId);
    if (!file$) {
      file$ = this.api.getFile(fileId).pipe(
        catchError((error: unknown) => {
          this.known.delete(fileId);
          return throwError(() => error);
        }),
        shareReplay(1),
      );
      this.known.set(fileId, file$);
    }
    return file$;
  }

  /** Opens a file in a new tab, through an address that works for a short time. */
  public open(fileId: string): void {
    this.api.requestDownload(fileId).subscribe({
      next: ({ download_url }) => window.open(download_url, '_blank', 'noopener'),
      error: () => {},
    });
  }
}
