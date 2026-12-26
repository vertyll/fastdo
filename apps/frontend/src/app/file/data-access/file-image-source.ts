import { Injectable, inject } from '@angular/core';
import { catchError, map, Observable, shareReplay, throwError } from 'rxjs';
import { ImageSource } from '../../shared/services/image-source';
import { FileApi } from './file-api';

/** An address is dropped this long before it expires, so one just handed out still works. */
const MARGIN_MS = 30_000;

interface KnownAddress {
  readonly url$: Observable<string>;
  expiresAt: number;
}

/** Asks for the address of an image once and shares it until it expires, as one face shows in many places. */
@Injectable({
  providedIn: 'root',
})
export class FileImageSource extends ImageSource {
  private readonly fileApi = inject(FileApi);
  private readonly known = new Map<string, KnownAddress>();

  public urlOf(fileId: string): Observable<string> {
    const known = this.known.get(fileId);
    if (known && known.expiresAt > Date.now() + MARGIN_MS) {
      return known.url$;
    }
    const address: KnownAddress = {
      expiresAt: Infinity,
      url$: this.fileApi.requestDownload(fileId).pipe(
        map(ticket => {
          address.expiresAt = Date.parse(ticket.expires_at);
          return ticket.download_url;
        }),
        catchError((error: unknown) => {
          this.known.delete(fileId);
          return throwError(() => error);
        }),
        shareReplay(1),
      ),
    };
    this.known.set(fileId, address);
    return address.url$;
  }
}
