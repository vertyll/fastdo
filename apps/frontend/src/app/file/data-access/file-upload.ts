import { HttpClient, HttpEvent, HttpEventType } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { EMPTY, map, Observable, of, switchMap } from 'rxjs';
import { FileScopeEnum, UploadStep } from '../defs/file.defs';
import { FileApi } from './file-api';

@Injectable({
  providedIn: 'root',
})
export class FileUpload {
  private readonly fileApiService = inject(FileApi);
  private readonly http = inject(HttpClient);

  public upload(file: File, scope: FileScopeEnum, scopeId?: string): Observable<UploadStep> {
    return this.fileApiService
      .requestUpload({
        original_name: file.name,
        content_type: file.type,
        declared_size_bytes: file.size,
        scope: { type: scope, id: scopeId ?? null },
      })
      .pipe(
        switchMap(ticket =>
          this.http
            .put(ticket.upload_url, file, {
              headers: { 'Content-Type': file.type },
              withCredentials: false,
              observe: 'events',
              reportUploadProgress: true,
            })
            .pipe(switchMap(event => this.stepOf(event, ticket.file.id, file.size))),
        ),
      );
  }

  private stepOf(event: HttpEvent<unknown>, fileId: string, size: number): Observable<UploadStep> {
    if (event.type === HttpEventType.UploadProgress) {
      return of({ percent: Math.round((event.loaded / (event.total ?? size)) * 100) });
    }
    return event.type === HttpEventType.Response
      ? this.fileApiService.confirmUpload(fileId).pipe(map(stored => ({ stored })))
      : EMPTY;
  }
}
