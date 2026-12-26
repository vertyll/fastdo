import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpApi } from '../../shared/services/http-api';
import { DownloadTicket, RequestUploadPayload, StoredFile, UploadTicket } from '../defs/file.defs';

const FILES = '/files';

@Injectable({
  providedIn: 'root',
})
export class FileApi extends HttpApi {
  public requestUpload(payload: RequestUploadPayload): Observable<UploadTicket> {
    return this.http.post<UploadTicket>(`${this.baseUrl}${FILES}/upload-tickets`, payload);
  }

  public confirmUpload(fileId: string): Observable<StoredFile> {
    return this.http.put<StoredFile>(`${this.baseUrl}${FILES}/${fileId}/confirmation`, {});
  }

  public getFile(fileId: string): Observable<StoredFile> {
    return this.http.get<StoredFile>(`${this.baseUrl}${FILES}/${fileId}`);
  }

  public requestDownload(fileId: string): Observable<DownloadTicket> {
    return this.http.get<DownloadTicket>(`${this.baseUrl}${FILES}/${fileId}/download-ticket`);
  }
}
